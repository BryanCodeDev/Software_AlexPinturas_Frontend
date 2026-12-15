import { useState, useEffect, useMemo } from 'react'
import { motion, MotionConfig, AnimatePresence } from 'framer-motion'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  User, Package, LogOut, ShieldCheck, MapPin, Bell, ChevronRight,
  Eye, EyeOff, Loader2, Check, Pencil,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { orderService } from '../../services/products'
import SEO from '../../components/seo/SEO'
import { formatPrice, formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'

const tabs = [
  { id: 'profile', label: 'Mi perfil', icon: User },
  { id: 'orders', label: 'Mis pedidos', icon: Package },
  { id: 'addresses', label: 'Direcciones', icon: MapPin },
  { id: 'security', label: 'Seguridad', icon: ShieldCheck },
  { id: 'notifications', label: 'Notificaciones', icon: Bell },
]
const TAB_IDS = tabs.map((t) => t.id)

const profileFields = [
  { name: 'firstName', label: 'Nombre', type: 'text', required: true, autoComplete: 'given-name' },
  { name: 'lastName', label: 'Apellido', type: 'text', required: true, autoComplete: 'family-name' },
  { name: 'email', label: 'Correo electrónico', type: 'email', required: true, autoComplete: 'email', full: true },
  { name: 'phone', label: 'Teléfono', type: 'tel', autoComplete: 'tel', placeholder: '300 123 4567', full: true },
  { name: 'address', label: 'Dirección', type: 'text', autoComplete: 'street-address', placeholder: 'Calle, número, barrio, apto o casa', full: true },
  { name: 'city', label: 'Ciudad', type: 'text', autoComplete: 'address-level2', placeholder: 'Facatativá' },
  { name: 'province', label: 'Departamento', type: 'text', autoComplete: 'address-level1', placeholder: 'Cundinamarca' },
]

const notificationOptions = [
  { id: 'orders', label: 'Pedidos y envíos', hint: 'Confirmaciones y cambios de estado' },
  { id: 'offers', label: 'Ofertas y promociones', hint: 'Descuentos en pinturas y ferretería' },
  { id: 'news', label: 'Novedades y lanzamientos', hint: 'Nuevos productos y colores' },
  { id: 'newsletter', label: 'Boletín semanal', hint: 'Ideas y consejos para tus proyectos' },
]

/* Estados con colores de la paleta del proyecto */
const statusConfig = {
  pending:   { label: 'Pendiente',   badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
  paid:      { label: 'Pagado',      badge: 'bg-accent-100 text-accent-800 border-accent-300' },
  preparing: { label: 'Preparando',  badge: 'bg-accent-100 text-accent-800 border-accent-300' },
  shipped:   { label: 'Enviado',     badge: 'bg-primary-100 text-primary-800 border-primary-300' },
  delivered: { label: 'Entregado',   badge: 'bg-primary-900 text-white border-primary-900' },
  cancelled: { label: 'Cancelado',   badge: 'bg-red-50 text-red-700 border-red-200' },
  refunded:  { label: 'Reembolsado', badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
}
const paymentConfig = {
  pending:   { label: 'Pendiente',   badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
  approved:  { label: 'Aprobado',    badge: 'bg-primary-900 text-white border-primary-900' },
  rejected:  { label: 'Rechazado',   badge: 'bg-red-50 text-red-700 border-red-200' },
  cancelled: { label: 'Cancelado',   badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
  refunded:  { label: 'Reembolsado', badge: 'bg-accent-100 text-accent-800 border-accent-300' },
}

const panelMotion = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: 'easeOut' },
}

function Panel({ title, description, children }) {
  return (
    <motion.div {...panelMotion} className="surface p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold text-primary-900 sm:text-2xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-neutral-600">{description}</p>}
      </div>
      {children}
    </motion.div>
  )
}

function Badge({ className, children }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${className}`}>
      {children}
    </span>
  )
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors duration-200 ${checked ? 'bg-accent-500' : 'bg-neutral-300'}`}
    >
      <span
        className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-5' : ''}`}
      />
    </button>
  )
}

export default function Account() {
  const { user, loading: authLoading, updateProfile, logout, refetch } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  /* La pestaña vive en la URL (?tab=orders): se puede compartir y funciona el botón atrás */
  const tabParam = searchParams.get('tab')
  const activeTab = TAB_IDS.includes(tabParam) ? tabParam : 'profile'
  const setActiveTab = (id) => setSearchParams(id === 'profile' ? {} : { tab: id }, { replace: true })

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersLoaded, setOrdersLoaded] = useState(false)
  const [ordersError, setOrdersError] = useState(false)

  const initialProfile = useMemo(() => ({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    province: user?.province || '',
  }), [user])

  const [formData, setFormData] = useState(initialProfile)
  const [saving, setSaving] = useState(false)
  const [securityForm, setSecurityForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPasswords, setShowPasswords] = useState(false)
  const [securitySaving, setSecuritySaving] = useState(false)
  const [notifications, setNotifications] = useState({ orders: true, offers: true, news: false, newsletter: false })

  useEffect(() => {
    if (!authLoading && user) setFormData(initialProfile)
  }, [initialProfile, authLoading, user])

  const isDirty = useMemo(
    () => Object.keys(initialProfile).some((key) => initialProfile[key] !== formData[key]),
    [initialProfile, formData]
  )

  const fetchOrders = async () => {
    setOrdersLoading(true)
    setOrdersError(false)
    try {
      const data = await orderService.getMyOrders({ limit: 20 })
      setOrders(data.orders || [])
      setOrdersLoaded(true)
    } catch (error) {
      console.error('Fetch orders error:', error)
      setOrdersError(true)
      toast.error('No pudimos cargar tus pedidos')
    } finally {
      setOrdersLoading(false)
    }
  }

  /* Antes la carga nunca se disparaba: ordersLoading arrancaba en true y la condición exigía false */
  useEffect(() => {
    if (activeTab === 'orders' && !ordersLoaded && !ordersLoading && !ordersError) fetchOrders()
  }, [activeTab, ordersLoaded, ordersLoading, ordersError])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!isDirty || saving) return
    setSaving(true)
    try {
      await updateProfile(formData)
      toast.success('Perfil actualizado')
      refetch()
    } catch (error) {
      toast.error(error.response?.data?.error || 'No pudimos actualizar tu perfil')
    } finally {
      setSaving(false)
    }
  }

  const passwordsMismatch =
    securityForm.confirmPassword.length > 0 && securityForm.newPassword !== securityForm.confirmPassword

  const handleSecuritySubmit = async (e) => {
    e.preventDefault()
    if (securityForm.newPassword !== securityForm.confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }
    if (securityForm.newPassword.length < 8) {
      toast.error('La nueva contraseña debe tener al menos 8 caracteres')
      return
    }
    setSecuritySaving(true)
    try {
      await updateProfile({
        ...formData,
        currentPassword: securityForm.currentPassword,
        newPassword: securityForm.newPassword,
      })
      toast.success('Contraseña actualizada')
      setSecurityForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      toast.error(error.response?.data?.error || 'No pudimos cambiar tu contraseña')
    } finally {
      setSecuritySaving(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-cream pt-20" aria-busy="true" aria-label="Cargando tu cuenta">
        <div className="container-custom space-y-6 py-8">
          <div className="skeleton h-10 w-56" />
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="skeleton h-64 rounded-2xl lg:w-72" />
            <div className="skeleton h-96 flex-1 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  const initials = `${user?.firstName?.charAt(0) || ''}${user?.lastName?.charAt(0) || ''}`.toUpperCase() || 'U'

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`Mi cuenta | ${COMPANY}`}
        description={`Gestiona tu perfil, pedidos, direcciones y seguridad en ${COMPANY}.`}
        noindex
      />

      <div className="min-h-screen bg-cream pt-20">
        <div className="container-custom py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <span className="eyebrow mb-2">Tu espacio</span>
            <h1 className="page-title">Mi cuenta</h1>
            <p className="mt-2 text-neutral-600">Gestiona tu perfil, tus pedidos y tus preferencias.</p>
          </motion.div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <aside className="flex-shrink-0 lg:sticky lg:top-24 lg:w-72">
              <div className="surface p-4 sm:p-5">
                <div className="flex items-center gap-3 lg:mb-5 lg:border-b lg:border-dark-border lg:pb-5">
                  <div
                    className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-primary-900 font-display text-xl font-bold text-accent-500"
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-semibold text-primary-900">
                      {user?.firstName} {user?.lastName}
                    </h2>
                    <p className="truncate text-sm text-neutral-600">{user?.email}</p>
                    <span className="mt-1 inline-block rounded-full border border-accent-300 bg-accent-100 px-2 py-0.5 text-xs font-semibold text-accent-800">
                      {user?.role === 'admin' ? 'Administrador' : 'Cliente'}
                    </span>
                  </div>
                </div>

                <nav
                  className="no-scrollbar -mx-1 mt-4 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:mt-0 lg:flex-col lg:overflow-visible lg:px-0"
                  aria-label="Secciones de mi cuenta"
                >
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative flex min-h-[44px] flex-shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors lg:w-full ${
                          isActive ? 'text-primary-900' : 'text-neutral-700 hover:bg-neutral-100 hover:text-black'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="account-active-tab"
                            className="absolute inset-0 rounded-xl border border-accent-300 bg-accent-100"
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          />
                        )}
                        <Icon className="relative h-5 w-5 flex-shrink-0" aria-hidden="true" />
                        <span className="relative">{tab.label}</span>
                      </button>
                    )
                  })}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex min-h-[44px] flex-shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-red-50 hover:text-red-700 lg:mt-3 lg:w-full lg:border-t lg:border-dark-border lg:pt-3"
                  >
                    <LogOut className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                    Cerrar sesión
                  </button>
                </nav>
              </div>
            </aside>

            <main className="min-w-0 flex-1">
              <AnimatePresence mode="wait">
                {activeTab === 'profile' && (
                  <Panel key="profile" title="Información personal" description="Mantén tus datos al día para que tus compras sean más rápidas.">
                    <form onSubmit={handleProfileSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {profileFields.map((field) => (
                          <div key={field.name} className={field.full ? 'sm:col-span-2' : ''}>
                            <label htmlFor={field.name} className="label">
                              {field.label}{field.required && ' *'}
                            </label>
                            <input
                              id={field.name}
                              name={field.name}
                              type={field.type}
                              value={formData[field.name]}
                              onChange={handleChange}
                              className="input"
                              placeholder={field.placeholder}
                              autoComplete={field.autoComplete}
                              required={field.required}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col items-start gap-3 border-t border-dark-border pt-5 sm:flex-row sm:items-center">
                        <button type="submit" disabled={saving || !isDirty} className="btn-primary w-full sm:w-auto">
                          {saving ? (
                            <>
                              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                              Guardando…
                            </>
                          ) : (
                            'Guardar cambios'
                          )}
                        </button>
                        {!isDirty && !saving && (
                          <span className="inline-flex items-center gap-1.5 text-sm text-neutral-500">
                            <Check className="h-4 w-4" aria-hidden="true" /> Todo está al día
                          </span>
                        )}
                      </div>
                    </form>
                  </Panel>
                )}

                {activeTab === 'orders' && (
                  <Panel key="orders" title="Historial de pedidos" description="Consulta el estado y el detalle de tus compras.">
                    {ordersLoading || (!ordersLoaded && !ordersError) ? (
                      <div className="space-y-3" aria-busy="true" aria-label="Cargando pedidos">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="skeleton h-20 rounded-xl" />
                        ))}
                      </div>
                    ) : ordersError ? (
                      <div className="py-10 text-center">
                        <p className="mb-4 text-neutral-600">No pudimos cargar tus pedidos.</p>
                        <button type="button" onClick={fetchOrders} className="btn-outline">Reintentar</button>
                      </div>
                    ) : orders.length === 0 ? (
                      <div className="flex flex-col items-center py-12 text-center">
                        <div className="icon-tile mb-4 h-16 w-16" aria-hidden="true">
                          <Package className="h-8 w-8" />
                        </div>
                        <h3 className="mb-1 font-display text-xl font-semibold text-primary-900">Aún no tienes pedidos</h3>
                        <p className="mb-5 text-neutral-600">Cuando compres, tu historial aparecerá aquí.</p>
                        <Link to="/tienda" className="btn-primary">Explorar productos</Link>
                      </div>
                    ) : (
                      <ul className="space-y-3">
                        {orders.map((order, index) => {
                          const status = statusConfig[order.status] || statusConfig.pending
                          const payment = paymentConfig[order.payment_status] || paymentConfig.pending
                          return (
                            <motion.li
                              key={order.id}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.05 }}
                            >
                              <Link
                                to={`/cuenta/pedido/${order.id}`}
                                className="group flex flex-col gap-3 rounded-xl border border-dark-border bg-white-soft p-4 transition-all hover:border-accent-500 hover:shadow-card-hover sm:flex-row sm:items-center"
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-primary-900 text-accent-500" aria-hidden="true">
                                    <Package className="h-5 w-5" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold text-primary-900">Pedido #{order.order_number}</p>
                                    <p className="text-sm text-neutral-600">{formatDate(order.created_at)}</p>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                  <Badge className={status.badge}>{status.label}</Badge>
                                  <Badge className={payment.badge}>Pago: {payment.label}</Badge>
                                  <span className="ml-auto whitespace-nowrap font-display text-lg font-bold text-primary-900 sm:ml-2">
                                    {formatPrice(order.total)}
                                  </span>
                                  <ChevronRight className="h-4 w-4 flex-shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-black" aria-hidden="true" />
                                </div>
                              </Link>
                            </motion.li>
                          )
                        })}
                      </ul>
                    )}
                  </Panel>
                )}

                {activeTab === 'addresses' && (
                  <Panel key="addresses" title="Direcciones guardadas" description="Tu dirección de envío para comprar más rápido.">
                    {user?.address ? (
                      <div className="flex flex-col gap-3 rounded-xl border border-dark-border bg-white-soft p-4 sm:flex-row sm:items-center">
                        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-primary-900 text-accent-500" aria-hidden="true">
                          <MapPin className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="break-words font-medium text-primary-900">{user.address}</p>
                          <p className="text-sm text-neutral-600">
                            {[user.city, user.province].filter(Boolean).join(', ')}
                          </p>
                        </div>
                        <Badge className="border-accent-300 bg-accent-100 text-accent-800">Predeterminada</Badge>
                        <button type="button" onClick={() => setActiveTab('profile')} className="btn-secondary !min-h-[40px] !px-4 !py-2 text-sm">
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                          Editar
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center py-10 text-center">
                        <div className="icon-tile mb-4 h-16 w-16" aria-hidden="true">
                          <MapPin className="h-8 w-8" />
                        </div>
                        <h3 className="mb-1 font-display text-xl font-semibold text-primary-900">Aún no tienes una dirección</h3>
                        <p className="mb-5 max-w-sm text-neutral-600">Agrégala en tu perfil y la usaremos en tus próximos envíos.</p>
                        <button type="button" onClick={() => setActiveTab('profile')} className="btn-primary">
                          Agregar dirección
                        </button>
                      </div>
                    )}
                  </Panel>
                )}

                {activeTab === 'security' && (
                  <Panel key="security" title="Seguridad" description="Cambia tu contraseña con regularidad para proteger tu cuenta.">
                    <form onSubmit={handleSecuritySubmit} className="max-w-md space-y-5">
                      {[
                        { name: 'currentPassword', label: 'Contraseña actual', autoComplete: 'current-password' },
                        { name: 'newPassword', label: 'Nueva contraseña', autoComplete: 'new-password', hint: 'Mínimo 8 caracteres' },
                        { name: 'confirmPassword', label: 'Confirmar nueva contraseña', autoComplete: 'new-password' },
                      ].map((field) => (
                        <div key={field.name}>
                          <label htmlFor={field.name} className="label">{field.label} *</label>
                          <input
                            id={field.name}
                            name={field.name}
                            type={showPasswords ? 'text' : 'password'}
                            value={securityForm[field.name]}
                            onChange={(e) => setSecurityForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
                            className={`input ${field.name === 'confirmPassword' && passwordsMismatch ? 'border-red-500 focus:ring-red-500/30' : ''}`}
                            autoComplete={field.autoComplete}
                            minLength={field.name === 'newPassword' ? 8 : undefined}
                            required
                          />
                          {field.hint && <p className="mt-1 text-xs text-neutral-500">{field.hint}</p>}
                          {field.name === 'confirmPassword' && passwordsMismatch && (
                            <p role="alert" className="mt-1 text-sm text-red-600">Las contraseñas no coinciden</p>
                          )}
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => setShowPasswords((v) => !v)}
                        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-neutral-700 transition-colors hover:text-black"
                        aria-pressed={showPasswords}
                      >
                        {showPasswords ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                        {showPasswords ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
                      </button>

                      <button type="submit" disabled={securitySaving} className="btn-primary w-full py-3">
                        {securitySaving ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                            Actualizando…
                          </>
                        ) : (
                          'Cambiar contraseña'
                        )}
                      </button>
                    </form>
                  </Panel>
                )}

                {activeTab === 'notifications' && (
                  <Panel key="notifications" title="Notificaciones" description="Elige qué quieres recibir en tu correo.">
                    <ul className="space-y-3">
                      {notificationOptions.map((option) => (
                        <li
                          key={option.id}
                          className="flex items-center justify-between gap-4 rounded-xl border border-dark-border bg-white-soft p-4"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-primary-900">{option.label}</p>
                            <p className="text-sm text-neutral-600">{option.hint}</p>
                          </div>
                          <Switch
                            checked={notifications[option.id]}
                            onChange={() => setNotifications((prev) => ({ ...prev, [option.id]: !prev[option.id] }))}
                            label={option.label}
                          />
                        </li>
                      ))}
                    </ul>
                  </Panel>
                )}
              </AnimatePresence>
            </main>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}