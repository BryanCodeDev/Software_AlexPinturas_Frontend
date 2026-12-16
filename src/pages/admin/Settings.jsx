import { useState, useEffect } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import {
  Save, Upload, Loader2, Image as ImageIcon, DollarSign, MessageSquare, Globe, Bell,
  Shield, AlertTriangle, RotateCcw, ExternalLink, RefreshCw, Info,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { adminSettingsService } from '../../services/admin'
import { formatPrice } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const MAX_LOGO_MB = 5

/* OJO: antes decía '&amp;' dentro de un string de JS, y eso se guardaba literal en la base de datos */
const defaultSettings = {
  site_name: COMPANY,
  site_url: 'https://alexpinturas.com',
  whatsapp_number: import.meta.env.VITE_WHATSAPP_NUMBER || '',
  free_shipping_threshold: 100000,
  default_currency: 'COP',
  tax_rate: 0.19,
  mercadopago_enabled: true,
  maintenance_mode: false,
}

const upcomingNotifications = ['Nuevos pedidos', 'Pedidos pagados', 'Stock bajo', 'Usuarios registrados', 'Errores del sistema']

function Switch({ checked, onChange, label, danger = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors duration-200 ${
        checked ? (danger ? 'bg-red-500' : 'bg-accent-500') : 'bg-neutral-300'
      }`}
    >
      <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-5' : ''}`} />
    </button>
  )
}

function Section({ icon: Icon, title, delay = 0, children }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="surface p-5 sm:p-6 lg:p-8"
    >
      <h2 className="mb-6 flex items-center gap-3 font-display text-lg font-semibold text-primary-900 sm:text-xl">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-900 text-accent-500" aria-hidden="true">
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h2>
      {children}
    </motion.section>
  )
}

export default function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings)
  const [initialJson, setInitialJson] = useState(JSON.stringify(defaultSettings))
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [logo, setLogo] = useState(null)
  const [logoPreview, setLogoPreview] = useState('')

  const dirty = JSON.stringify(settings) !== initialJson || Boolean(logo)

  const fetchSettings = async () => {
    setLoading(true)
    setLoadError(false)
    try {
      const data = await adminSettingsService.getSettings()
      const merged = { ...defaultSettings, ...(data.settings || {}) }
      setSettings(merged)
      setInitialJson(JSON.stringify(merged))
    } catch (error) {
      console.error('Fetch settings error:', error)
      setLoadError(true)
      toast.error('No pudimos cargar la configuración')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSettings() }, [])

  /* Avisa si intentas cerrar la pestaña con cambios sin guardar */
  useEffect(() => {
    if (!dirty) return undefined
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  useEffect(() => () => { if (logoPreview) URL.revokeObjectURL(logoPreview) }, [logoPreview])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const toggle = (name) => setSettings((prev) => ({ ...prev, [name]: !prev[name] }))

  const handleNumberChange = (e) => {
    const { name, value } = e.target
    setSettings((prev) => ({ ...prev, [name]: value === '' ? '' : Number(value) }))
  }

  const handleWhatsAppChange = (e) => {
    setSettings((prev) => ({ ...prev, whatsapp_number: e.target.value.replace(/\D/g, '') }))
  }

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('El logo debe ser una imagen (PNG, JPG o SVG)')
      return
    }
    if (file.size > MAX_LOGO_MB * 1024 * 1024) {
      toast.error(`El logo no puede pesar más de ${MAX_LOGO_MB} MB`)
      return
    }
    if (logoPreview) URL.revokeObjectURL(logoPreview)
    setLogo(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const handleDiscard = () => {
    setSettings(JSON.parse(initialJson))
    setLogo(null)
    setLogoPreview('')
  }

  const whatsappLength = String(settings.whatsapp_number || '').length
  const whatsappError = whatsappLength > 0 && (whatsappLength < 11 || whatsappLength > 15)
    ? 'Incluye el indicativo del país: 57 + 10 dígitos (ej. 573001234567)'
    : ''

  const handleSave = async (e) => {
    e.preventDefault()
    if (saving || whatsappError) {
      if (whatsappError) document.getElementById('whatsapp_number')?.focus()
      return
    }
    setSaving(true)
    try {
      if (logo) await adminSettingsService.uploadLogo(logo)
      await adminSettingsService.updateSettings({ settings })
      toast.success('Configuración guardada')
      setLogo(null)
      setLogoPreview('')
      await fetchSettings()
    } catch (error) {
      console.error('Save settings error:', error)
      toast.error(error.response?.data?.error || 'No pudimos guardar la configuración')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Cargando configuración">
        <div className="skeleton h-10 w-64 rounded-lg" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-56 rounded-2xl" />)}
          </div>
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="py-20 text-center">
        <div className="icon-tile mx-auto mb-4 h-14 w-14" aria-hidden="true"><AlertTriangle className="h-6 w-6" /></div>
        <p className="mb-4 text-neutral-700">No pudimos cargar la configuración.</p>
        <button type="button" onClick={fetchSettings} className="btn-outline">
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Reintentar
        </button>
      </div>
    )
  }

  const taxPercent = Math.round((Number(settings.tax_rate) || 0) * 1000) / 10
  const currentLogo = logoPreview || settings.logo_url || ''

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`Configuración | ${COMPANY} Admin`}
        description={`Configura los parámetros principales de ${COMPANY}.`}
        noindex
      />

      <div className="min-w-0 space-y-8">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <span className="eyebrow mb-2">Panel administrativo</span>
          <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Configuración</h1>
          <p className="mt-1 text-neutral-600">Ajustes generales de la tienda.</p>
        </motion.div>

        <form onSubmit={handleSave} className="space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            <div className="space-y-6 lg:col-span-2 lg:space-y-8">
              <Section icon={Globe} title="Información general">
                <div className="space-y-5">
                  <div>
                    <label htmlFor="site_name" className="label">Nombre del sitio</label>
                    <input id="site_name" name="site_name" type="text" value={settings.site_name} onChange={handleChange} className="input" />
                  </div>
                  <div>
                    <label htmlFor="site_url" className="label">URL del sitio</label>
                    <input id="site_url" name="site_url" type="url" value={settings.site_url} onChange={handleChange} className="input" placeholder="https://" />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="default_currency" className="label">Moneda</label>
                      <select id="default_currency" name="default_currency" value={settings.default_currency} onChange={handleChange} className="input disabled:bg-neutral-100" disabled>
                        <option value="COP">COP · Peso colombiano</option>
                      </select>
                      <p className="mt-1 text-xs text-neutral-500">Estandarizada a COP en toda la tienda.</p>
                    </div>
                    <div>
                      <label htmlFor="tax_rate" className="label">Tasa de impuesto (IVA)</label>
                      <input id="tax_rate" name="tax_rate" type="number" min="0" max="1" step="0.01" value={settings.tax_rate} onChange={handleNumberChange} className="input" />
                      <p className="mt-1 text-xs text-neutral-500">
                        Como decimal: 0.19 = <strong className="text-primary-900">{taxPercent}%</strong>
                      </p>
                    </div>
                  </div>
                </div>
              </Section>

              <Section icon={MessageSquare} title="WhatsApp y atención" delay={0.05}>
                <label htmlFor="whatsapp_number" className="label">Número de WhatsApp</label>
                <input
                  id="whatsapp_number"
                  name="whatsapp_number"
                  type="text"
                  inputMode="numeric"
                  value={settings.whatsapp_number}
                  onChange={handleWhatsAppChange}
                  className={`input ${whatsappError ? 'border-red-500 focus:ring-red-500/30' : ''}`}
                  placeholder="573001234567"
                  aria-invalid={Boolean(whatsappError)}
                  aria-describedby="whatsapp-help"
                />
                <p id="whatsapp-help" className={`mt-1.5 text-xs ${whatsappError ? 'text-red-600' : 'text-neutral-500'}`}>
                  {whatsappError || 'Con indicativo del país y sin el símbolo +.'}
                </p>
                {whatsappLength >= 11 && !whatsappError && (
                  <a
                    href={`https://wa.me/${settings.whatsapp_number}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-primary-900 underline decoration-accent-500 decoration-2 underline-offset-4"
                  >
                    Probar enlace de WhatsApp <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </Section>

              <Section icon={DollarSign} title="Envíos y pagos" delay={0.1}>
                <div className="space-y-6">
                  <div>
                    <label htmlFor="free_shipping_threshold" className="label">Monto mínimo para envío gratis</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true">$</span>
                      <input id="free_shipping_threshold" name="free_shipping_threshold" type="number" min="0" value={settings.free_shipping_threshold} onChange={handleNumberChange} className="input pl-8" />
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      Se mostrará como <strong className="text-primary-900">{formatPrice(Number(settings.free_shipping_threshold) || 0)}</strong>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-xl border border-dark-border bg-white-soft p-4">
                    <div>
                      <p className="font-medium text-primary-900">Pagos con Mercado Pago</p>
                      <p className="text-sm text-neutral-600">Permite pagar con tarjeta y otros medios en línea.</p>
                    </div>
                    <Switch checked={Boolean(settings.mercadopago_enabled)} onChange={() => toggle('mercadopago_enabled')} label="Habilitar Mercado Pago" />
                  </div>
                </div>
              </Section>

              <Section icon={Shield} title="Mantenimiento" delay={0.15}>
                <div className="flex items-center justify-between gap-4 rounded-xl border border-dark-border bg-white-soft p-4">
                  <div>
                    <p className="font-medium text-primary-900">Modo mantenimiento</p>
                    <p className="text-sm text-neutral-600">Los visitantes verán un aviso. El panel administrativo sigue disponible.</p>
                  </div>
                  <Switch checked={Boolean(settings.maintenance_mode)} onChange={() => toggle('maintenance_mode')} label="Modo mantenimiento" danger />
                </div>
                {settings.maintenance_mode && (
                  <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    La tienda quedará cerrada al público en cuanto guardes los cambios.
                  </p>
                )}
              </Section>
            </div>

            <div className="space-y-6 lg:space-y-8">
              <Section icon={ImageIcon} title="Branding" delay={0.1}>
                <div className="flex items-center gap-4">
                  <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dark-border bg-neutral-100">
                    {currentLogo ? (
                      <img src={currentLogo} alt="Logo actual" className="h-full w-full object-contain p-1" />
                    ) : (
                      <ImageIcon className="h-9 w-9 text-neutral-400" aria-hidden="true" />
                    )}
                  </div>
                  <label className="flex-1 cursor-pointer rounded-xl border-2 border-dashed border-dark-border p-4 text-center transition-colors hover:border-accent-500 hover:bg-accent-50 focus-within:border-accent-500">
                    <Upload className="mx-auto mb-1.5 h-6 w-6 text-neutral-600" aria-hidden="true" />
                    <p className="text-sm font-medium text-primary-900">{logo ? 'Cambiar logo' : 'Subir logo'}</p>
                    <p className="text-xs text-neutral-500">PNG, JPG, SVG · máx. {MAX_LOGO_MB} MB</p>
                    <input type="file" accept="image/*" onChange={handleLogoChange} className="sr-only" />
                  </label>
                </div>
                <p className="mt-4 text-sm text-neutral-600">El logo se muestra en el navbar, el footer y los correos transaccionales.</p>
                {logo && <p className="mt-2 text-xs font-medium text-accent-700">Logo nuevo listo: se sube al guardar.</p>}
              </Section>

              <Section icon={Bell} title="Notificaciones" delay={0.15}>
                <p className="mb-4 flex items-start gap-2 rounded-xl bg-neutral-100 p-3 text-sm text-neutral-700">
                  <Info className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  Las notificaciones por correo aún no se pueden configurar desde aquí.
                </p>
                <ul className="space-y-2">
                  {upcomingNotifications.map((item) => (
                    <li key={item} className="flex items-center justify-between rounded-xl border border-dark-border bg-white-soft px-3 py-2.5 text-sm text-neutral-500">
                      {item}
                      <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600">Próximamente</span>
                    </li>
                  ))}
                </ul>
              </Section>
            </div>
          </div>

          {/* Barra de guardado: aparece cuando hay cambios */}
          <div className="sticky bottom-4 z-20">
            <div className="surface flex flex-col gap-3 p-3 shadow-card-hover sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className={`text-sm ${dirty ? 'font-medium text-primary-900' : 'text-neutral-500'}`} aria-live="polite">
                {dirty ? 'Tienes cambios sin guardar' : 'No hay cambios pendientes'}
              </p>
              <div className="flex gap-3">
                <button type="button" onClick={handleDiscard} disabled={!dirty || saving} className="btn-secondary flex-1 sm:flex-none">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Descartar
                </button>
                <button type="submit" disabled={!dirty || saving} className="btn-primary flex-1 sm:flex-none">
                  {saving ? (
                    <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Guardando…</>
                  ) : (
                    <><Save className="h-5 w-5" aria-hidden="true" /> Guardar configuración</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </MotionConfig>
  )
}