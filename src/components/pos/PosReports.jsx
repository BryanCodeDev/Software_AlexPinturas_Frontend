import { useState, useEffect } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, BarChart3, Banknote, Receipt, Calendar, AlertCircle, RefreshCw } from 'lucide-react'
import { posService } from '../../services/pos'
import { formatPrice } from '../../utils/helpers'
import toast from 'react-hot-toast'

/* Colores de la paleta: grafito, amarillo, grises y rojo */
const CHANNEL_COLORS = { pos: '#171717', online: '#FFC400' }
const PAYMENT_COLORS = ['#FFC400', '#171717', '#6B7280', '#E63329', '#D1D5DB']

const DATE_PRESETS = [
  { label: 'Hoy', value: 'today' },
  { label: '7 días', value: '7d' },
  { label: '30 días', value: '30d' },
]

const PAYMENT_LABELS = { cash: 'Efectivo', mercadopago: 'Mercado Pago', wompi: 'Wompi', card: 'Tarjeta', transfer: 'Transferencia' }

const compactNumber = new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 })

/* toISOString() devuelve fecha UTC: en Colombia, después de las 7 p. m. "hoy" saltaba a mañana */
function toLocalISODate(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().split('T')[0]
}

function getDefaultDateRange(type) {
  const today = new Date()
  let from = today
  if (type === '7d') from = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000)
  else if (type === '30d') from = new Date(today.getTime() - 29 * 24 * 60 * 60 * 1000)
  return { from: toLocalISODate(from), to: toLocalISODate(today) }
}

function Kpi({ icon: Icon, label, value }) {
  return (
    <div className="surface p-4">
      <div className="flex items-center gap-3">
        <span className="icon-tile h-11 w-11" aria-hidden="true">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-neutral-600">{label}</p>
          <p className="truncate font-display text-xl font-bold text-primary-900">{value}</p>
        </div>
      </div>
    </div>
  )
}

function ReportsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Cargando reportes">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-[76px] rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="skeleton h-80 rounded-2xl" />
        <div className="skeleton h-80 rounded-2xl" />
      </div>
      <div className="skeleton h-56 rounded-2xl" />
    </div>
  )
}

export default function PosReports() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [dateFrom, setDateFrom] = useState(getDefaultDateRange('30d').from)
  const [dateTo, setDateTo] = useState(getDefaultDateRange('30d').to)
  const [activePreset, setActivePreset] = useState('30d')

  const invalidRange = dateFrom > dateTo

  useEffect(() => {
    if (!dateFrom || !dateTo || invalidRange) return undefined
    let alive = true
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const data = await posService.getReportsSummary({ from: dateFrom, to: dateTo })
        if (alive) setSummary(data)
      } catch (err) {
        console.error('Reports error:', err)
        if (alive) {
          setError(true)
          toast.error('No pudimos cargar los reportes', { id: 'reports-error' })
        }
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => { alive = false }
  }, [dateFrom, dateTo, invalidRange, reloadKey])

  const handlePresetChange = (preset) => {
    setActivePreset(preset)
    const range = getDefaultDateRange(preset)
    setDateFrom(range.from)
    setDateTo(range.to)
  }

  const handleCustomDate = (setter) => (e) => {
    setActivePreset('custom')
    setter(e.target.value)
  }

  const channelData = summary
    ? [
        { name: 'Online', total: summary.byChannel?.online?.total || 0, count: summary.byChannel?.online?.count || 0, color: CHANNEL_COLORS.online },
        { name: 'POS', total: summary.byChannel?.pos?.total || 0, count: summary.byChannel?.pos?.count || 0, color: CHANNEL_COLORS.pos },
      ]
    : []

  const paymentData =
    summary?.byPaymentMethod?.map((p, i) => ({
      name: PAYMENT_LABELS[p.method] || p.method,
      value: p.total,
      count: p.count,
      color: PAYMENT_COLORS[i % PAYMENT_COLORS.length],
    })) || []
  const paymentTotal = paymentData.reduce((sum, p) => sum + p.value, 0)

  const cashRegisterData = summary?.recentCashRegisters || []

  return (
    <MotionConfig reducedMotion="user">
      <div className="container-custom py-6">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow mb-2">Análisis</span>
            <h2 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Reportes del punto de venta</h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex gap-1 rounded-xl border border-dark-border bg-white p-1" role="group" aria-label="Rango rápido">
              {DATE_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => handlePresetChange(preset.value)}
                  aria-pressed={activePreset === preset.value}
                  className={`min-h-[38px] flex-1 rounded-lg px-3 text-sm font-medium transition-colors sm:flex-none ${
                    activePreset === preset.value ? 'bg-primary-900 text-white' : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="report-from">Desde</label>
              <input
                id="report-from"
                type="date"
                value={dateFrom}
                max={dateTo}
                onChange={handleCustomDate(setDateFrom)}
                className="min-h-[42px] rounded-lg border border-dark-border bg-white px-3 text-sm focus:border-primary-900 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
              />
              <span className="text-neutral-400" aria-hidden="true">→</span>
              <label className="sr-only" htmlFor="report-to">Hasta</label>
              <input
                id="report-to"
                type="date"
                value={dateTo}
                min={dateFrom}
                onChange={handleCustomDate(setDateTo)}
                className="min-h-[42px] rounded-lg border border-dark-border bg-white px-3 text-sm focus:border-primary-900 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
              />
            </div>
          </div>
        </div>

        {invalidRange ? (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            La fecha inicial no puede ser posterior a la final.
          </div>
        ) : loading ? (
          <ReportsSkeleton />
        ) : error || !summary ? (
          <div className="py-16 text-center">
            <div className="icon-tile mx-auto mb-4 h-14 w-14" aria-hidden="true">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="mb-4 text-neutral-700">No pudimos cargar los reportes.</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn-outline">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reintentar
            </button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Kpi icon={TrendingUp} label="Ventas totales" value={formatPrice(summary.summary?.totalSales || 0)} />
              <Kpi icon={Receipt} label="Órdenes" value={summary.summary?.orderCount || 0} />
              <Kpi icon={BarChart3} label="Ticket promedio" value={formatPrice(summary.summary?.ticketPromedio || 0)} />
              <Kpi icon={Banknote} label="Efectivo hoy" value={formatPrice(summary.todayCashSales || 0)} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="surface p-5 sm:p-6" aria-label="Ventas por canal">
                <h3 className="mb-4 font-display text-lg font-semibold text-primary-900">Ventas por canal</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={channelData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#4B5563' }} />
                    <YAxis width={52} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={(v) => compactNumber.format(v)} />
                    <Tooltip
                      cursor={{ fill: 'rgba(23,23,23,0.04)' }}
                      contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E5E7EB', borderRadius: '12px' }}
                      formatter={(value, _name, props) => [formatPrice(value), `${props.payload.count} órdenes`]}
                    />
                    <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                      {channelData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="surface p-5 sm:p-6" aria-label="Métodos de pago">
                <h3 className="mb-4 font-display text-lg font-semibold text-primary-900">Métodos de pago</h3>
                {paymentData.length > 0 ? (
                  <div className="flex flex-col items-center gap-4 sm:flex-row">
                    <div className="w-full sm:w-1/2">
                      <ResponsiveContainer width="100%" height={210}>
                        <PieChart>
                          <Pie data={paymentData} dataKey="value" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
                            {paymentData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#FFF', border: '1px solid #E5E7EB', borderRadius: '12px' }} formatter={(value) => [formatPrice(value), 'Total']} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="w-full space-y-2 sm:w-1/2">
                      {paymentData.map((p) => (
                        <li key={p.name} className="flex items-center justify-between gap-3 text-sm">
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="h-3 w-3 flex-shrink-0 rounded-full" style={{ backgroundColor: p.color }} aria-hidden="true" />
                            <span className="truncate text-neutral-800">{p.name}</span>
                          </span>
                          <span className="whitespace-nowrap font-medium text-primary-900">
                            {paymentTotal > 0 ? `${Math.round((p.value / paymentTotal) * 100)}%` : '0%'}
                            <span className="ml-2 text-xs font-normal text-neutral-500">{p.count} ord.</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="py-10 text-center text-neutral-500">No hay ventas en este rango.</p>
                )}
              </section>
            </div>

            <section className="surface p-5 sm:p-6" aria-label="Cajas recientes">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-primary-900">Cajas recientes</h3>
                <Calendar className="h-4 w-4 text-neutral-500" aria-hidden="true" />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-sm">
                  <thead>
                    <tr className="border-b border-dark-border bg-neutral-100/70 text-xs text-neutral-600">
                      <th scope="col" className="px-3 py-2 text-left font-medium">Usuario</th>
                      <th scope="col" className="px-3 py-2 text-right font-medium">Apertura</th>
                      <th scope="col" className="px-3 py-2 text-right font-medium">Cierre</th>
                      <th scope="col" className="px-3 py-2 text-right font-medium">Diferencia</th>
                      <th scope="col" className="px-3 py-2 text-center font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cashRegisterData.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-3 py-8 text-center text-neutral-500">Aún no hay cajas registradas.</td>
                      </tr>
                    )}
                    {cashRegisterData.map((reg) => {
                      const hasDiff = reg.difference !== null && reg.difference !== undefined
                      const diffClass = !hasDiff || reg.difference === 0 ? 'text-neutral-700' : reg.difference > 0 ? 'text-accent-700' : 'text-red-600'
                      return (
                        <tr key={reg.id} className="border-b border-dark-border transition-colors last:border-0 hover:bg-neutral-100/50">
                          <td className="px-3 py-2.5 font-medium text-primary-900">{reg.userName}</td>
                          <td className="px-3 py-2.5 text-right text-neutral-700">{formatPrice(reg.openingAmount)}</td>
                          <td className="px-3 py-2.5 text-right text-neutral-700">
                            {reg.closingAmount !== null && reg.closingAmount !== undefined ? formatPrice(reg.closingAmount) : '—'}
                          </td>
                          <td className={`px-3 py-2.5 text-right font-medium ${diffClass}`}>
                            {hasDiff ? `${reg.difference > 0 ? '+' : ''}${formatPrice(reg.difference)}` : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                reg.status === 'open'
                                  ? 'border-accent-300 bg-accent-100 text-accent-800'
                                  : 'border-neutral-200 bg-neutral-100 text-neutral-700'
                              }`}
                            >
                              {reg.status === 'open' ? 'Abierta' : 'Cerrada'}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </motion.div>
        )}
      </div>
    </MotionConfig>
  )
}