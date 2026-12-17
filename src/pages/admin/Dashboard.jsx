import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Link } from 'react-router-dom'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import {
  ShoppingCart, Package, Users, TrendingUp, AlertTriangle, DollarSign, Clock, CheckCircle,
  Plus, Store, ArrowUpRight, RefreshCw, Boxes,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { adminDashboardService, adminPosService } from '../../services/admin'
import { formatPrice } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'

/* Paleta de la marca */
const COLOR = { ink: '#171717', accent: '#FFC400', red: '#E63329', gray: '#9CA3AF', grid: '#E5E7EB', axis: '#6B7280' }
const TOOLTIP_STYLE = { background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', boxShadow: '0 8px 20px rgba(0,0,0,0.08)' }

const PERIODS = [
  { label: '7 días', value: 7 },
  { label: '30 días', value: 30 },
  { label: '90 días', value: 90 },
]
const PAYMENT_LABELS = { cash: 'Efectivo', mercadopago: 'Mercado Pago', wompi: 'Wompi', card: 'Tarjeta', transfer: 'Transferencia' }
const compact = new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 })

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchWithRetry(fn, retries = 3, delayMs = 1000) {
  let lastError
  for (let i = 0; i < retries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      if (error.response?.status === 429 && i < retries - 1) {
        await sleep(delayMs * (i + 1))
        continue
      }
      throw error
    }
  }
  throw lastError
}

const sum = (arr) => (Array.isArray(arr) ? arr.reduce((a, b) => a + (Number(b) || 0), 0) : 0)

function Card({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`surface min-w-0 overflow-hidden p-4 sm:p-6 ${className}`}
    >
      {children}
    </motion.div>
  )
}

function CardHeader({ title, right }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-lg font-semibold text-primary-900 sm:text-xl">{title}</h2>
      {right}
    </div>
  )
}

const linkClass = 'inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-primary-900 underline decoration-accent-500 decoration-2 underline-offset-4 transition-colors hover:text-accent-700'

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Cargando dashboard">
      <div className="skeleton h-12 w-72 rounded-lg" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="skeleton h-96 rounded-2xl lg:col-span-2" />
        <div className="skeleton h-96 rounded-2xl" />
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [salesChart, setSalesChart] = useState(null)
  const [ordersChart, setOrdersChart] = useState(null)
  const [topProducts, setTopProducts] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [posSummary, setPosSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [statsError, setStatsError] = useState(false)
  const [chartsLoading, setChartsLoading] = useState(false)
  const [days, setDays] = useState(30)
  const [reloadKey, setReloadKey] = useState(0)
  const firstLoad = useRef(true)

  /* Datos generales: cada bloque falla por separado, el resto se sigue mostrando */
  useEffect(() => {
    let alive = true
    const load = async () => {
      setLoading(true)
      setStatsError(false)
      const [statsRes, topRes, lowRes, posRes] = await Promise.allSettled([
        fetchWithRetry(() => adminDashboardService.getStats()),
        fetchWithRetry(() => adminDashboardService.getTopProducts(10)),
        fetchWithRetry(() => adminDashboardService.getLowStock(10)),
        fetchWithRetry(() => adminPosService.getReportsSummary()),
      ])
      if (!alive) return
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.stats || {})
      else {
        setStatsError(true)
        console.error('Dashboard stats error:', statsRes.reason)
        toast.error('No pudimos cargar las estadísticas', { id: 'dash-error' })
      }
      if (topRes.status === 'fulfilled') setTopProducts(topRes.value.products || [])
      if (lowRes.status === 'fulfilled') setLowStock(lowRes.value.products || [])
      setPosSummary(posRes.status === 'fulfilled' ? posRes.value || {} : {})
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [reloadKey])

  /* Gráficas: se recargan al cambiar el periodo */
  useEffect(() => {
    let alive = true
    const load = async () => {
      setChartsLoading(true)
      const [salesRes, ordersRes] = await Promise.allSettled([
        fetchWithRetry(() => adminDashboardService.getSalesChart({ days })),
        fetchWithRetry(() => adminDashboardService.getOrdersChart({ days })),
      ])
      if (!alive) return
      if (salesRes.status === 'fulfilled') setSalesChart(salesRes.value)
      if (ordersRes.status === 'fulfilled') setOrdersChart(ordersRes.value)
      if (salesRes.status === 'rejected' || ordersRes.status === 'rejected') {
        toast.error('No pudimos cargar las gráficas', { id: 'charts-error' })
      }
      setChartsLoading(false)
      firstLoad.current = false
    }
    load()
    return () => { alive = false }
  }, [days, reloadKey])

  const salesData = useMemo(
    () => salesChart?.labels?.map((label, i) => ({ name: label, ventas: salesChart.data?.[i] ?? 0, pedidos: salesChart.counts?.[i] ?? 0 })) || [],
    [salesChart]
  )

  const ordersData = useMemo(
    () => ordersChart?.labels?.map((label, i) => ({
      name: label,
      total: ordersChart.total?.[i] ?? 0,
      pendientes: ordersChart.pending?.[i] ?? 0,
      pagados: ordersChart.paid?.[i] ?? 0,
      cancelados: ordersChart.cancelled?.[i] ?? 0,
    })) || [],
    [ordersChart]
  )

  /* Pastel del periodo: antes restaba pendientes al total histórico y ocultaba los cancelados */
  const pieData = useMemo(() => {
    if (!ordersChart) return []
    return [
      { name: 'Pagados', value: sum(ordersChart.paid), color: COLOR.ink },
      { name: 'Pendientes', value: sum(ordersChart.pending), color: COLOR.accent },
      { name: 'Cancelados', value: sum(ordersChart.cancelled), color: COLOR.red },
    ]
  }, [ordersChart])
  const pieTotal = pieData.reduce((a, b) => a + b.value, 0)

  if (loading) return <DashboardSkeleton />

  const statCards = [
    { label: 'Ventas totales', value: formatPrice(stats?.totalSales || 0), icon: DollarSign, to: '/admin/pedidos' },
    { label: 'Ventas de hoy', value: formatPrice(stats?.todaySales || 0), icon: TrendingUp, to: '/admin/pedidos' },
    { label: 'Ventas del mes', value: formatPrice(stats?.monthSales || 0), icon: ShoppingCart, to: '/admin/pedidos' },
    { label: 'Pedidos totales', value: stats?.totalOrders ?? 0, icon: Package, to: '/admin/pedidos' },
    { label: 'Pedidos pendientes', value: stats?.pendingOrders ?? 0, icon: Clock, to: '/admin/pedidos?status=pending', attention: stats?.pendingOrders > 0 },
    { label: 'Productos', value: stats?.totalProducts ?? 0, icon: Boxes, to: '/admin/productos' },
    { label: 'Usuarios', value: stats?.totalUsers ?? 0, icon: Users, to: '/admin/usuarios' },
    { label: 'Stock bajo', value: stats?.lowStockCount ?? 0, icon: AlertTriangle, to: '/admin/productos?filter=low-stock', alert: stats?.lowStockCount > 0 },
  ]

  const posChannelData = [
    { name: 'Online', total: posSummary?.byChannel?.online?.total || 0, color: COLOR.accent },
    { name: 'POS', total: posSummary?.byChannel?.pos?.total || 0, color: COLOR.ink },
  ]
  const posPaymentData = posSummary?.byPaymentMethod?.map((p) => ({ name: PAYMENT_LABELS[p.method] || p.method, value: p.total })) || []

  const today = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <MotionConfig reducedMotion="user">
      <SEO title={`Dashboard | ${COMPANY} Admin`} description={`Panel de administración de ${COMPANY}.`} noindex />

      <div className="min-w-0 space-y-8">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow mb-2 capitalize">{today}</span>
            <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Dashboard</h1>
            <p className="mt-1 text-neutral-600">Bienvenido al panel de administración de {COMPANY}.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/productos/nuevo" className="btn-primary !min-h-[44px] text-sm"><Plus className="h-4 w-4" aria-hidden="true" /> Nuevo producto</Link>
            <Link to="/admin/caja" className="btn-secondary !min-h-[44px] text-sm"><Store className="h-4 w-4" aria-hidden="true" /> Ir a caja</Link>
            <Link to="/admin/pedidos?status=pending" className="btn-secondary !min-h-[44px] text-sm"><Clock className="h-4 w-4" aria-hidden="true" /> Pendientes</Link>
          </div>
        </motion.div>

        {statsError && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4" aria-hidden="true" /> No pudimos cargar las estadísticas principales.</span>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="inline-flex min-h-[40px] items-center gap-1.5 font-semibold underline">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Reintentar
            </button>
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {statCards.map((card, index) => {
            const Icon = card.icon
            const tone = card.alert ? 'border-red-200 bg-red-50 text-red-600' : card.attention ? 'border-accent-300 bg-accent-100 text-accent-800' : 'border-transparent bg-primary-900 text-accent-500'
            return (
              <motion.div key={card.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.04 }}>
                <Link to={card.to} className="group surface block min-w-0 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-500 hover:shadow-card-hover sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${tone}`} aria-hidden="true"><Icon className="h-5 w-5" /></span>
                    {card.alert ? <span className="badge-red">Revisar</span> : <ArrowUpRight className="h-4 w-4 text-neutral-300 transition-colors group-hover:text-primary-900" aria-hidden="true" />}
                  </div>
                  <p className="break-words font-display text-xl font-bold text-primary-900 sm:text-2xl">{card.value}</p>
                  <p className="text-sm text-neutral-600">{card.label}</p>
                </Link>
              </motion.div>
            )
          })}
        </div>

        {/* Comparativa Online vs POS */}
        <Card delay={0.2}>
          <CardHeader title="Comparativa online vs POS" right={<Link to="/admin/caja" className={linkClass}>Ir a caja <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>} />
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Ventas online', value: formatPrice(posSummary?.byChannel?.online?.total || 0), sub: `${posSummary?.byChannel?.online?.count || 0} órdenes` },
              { label: 'Ventas POS', value: formatPrice(posSummary?.byChannel?.pos?.total || 0), sub: `${posSummary?.byChannel?.pos?.count || 0} órdenes` },
              { label: 'Efectivo hoy', value: formatPrice(posSummary?.todayCashSales || 0) },
              { label: 'Ticket promedio', value: formatPrice(posSummary?.summary?.ticketPromedio || 0) },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-dark-border bg-white-soft p-4">
                <p className="mb-1 text-sm text-neutral-600">{item.label}</p>
                <p className="font-display text-xl font-bold text-primary-900">{item.value}</p>
                {item.sub && <p className="text-xs text-neutral-500">{item.sub}</p>}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-primary-900">Ventas por canal (últimos 30 días)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={posChannelData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLOR.grid} vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 12 }} />
                  <YAxis width={48} axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 11 }} tickFormatter={(v) => compact.format(v)} />
                  <Tooltip cursor={{ fill: 'rgba(23,23,23,0.04)' }} contentStyle={TOOLTIP_STYLE} formatter={(v) => [formatPrice(v), 'Total']} />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {posChannelData.map((e) => <Cell key={e.name} fill={e.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-primary-900">Métodos de pago POS</h3>
              {posPaymentData.length === 0 ? (
                <p className="py-16 text-center text-sm text-neutral-500">Aún no hay ventas POS en el periodo.</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={posPaymentData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLOR.grid} vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 12 }} />
                    <YAxis width={48} axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 11 }} tickFormatter={(v) => compact.format(v)} />
                    <Tooltip cursor={{ fill: 'rgba(23,23,23,0.04)' }} contentStyle={TOOLTIP_STYLE} formatter={(v) => [formatPrice(v), 'Total']} />
                    <Bar dataKey="value" fill={COLOR.accent} radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </Card>

        {/* Periodo de las gráficas */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-primary-900 sm:text-xl">Actividad de ventas</h2>
          <div className="flex gap-1 rounded-xl border border-dark-border bg-white p-1" role="group" aria-label="Periodo de las gráficas">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setDays(p.value)}
                aria-pressed={days === p.value}
                className={`min-h-[38px] rounded-lg px-4 text-sm font-medium transition-colors ${days === p.value ? 'bg-primary-900 text-white' : 'text-neutral-700 hover:bg-neutral-100'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-6 transition-opacity lg:grid-cols-3 ${chartsLoading ? 'opacity-60' : ''}`} aria-busy={chartsLoading}>
          <Card className="lg:col-span-2" delay={0.25}>
            <CardHeader title={`Ventas de los últimos ${days} días`} />
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={COLOR.grid} vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 12 }} minTickGap={16} />
                <YAxis width={52} axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 12 }} tickFormatter={(v) => `$${compact.format(v)}`} />
                <Tooltip cursor={{ fill: 'rgba(23,23,23,0.04)' }} contentStyle={TOOLTIP_STYLE} formatter={(v, name) => [name === 'ventas' ? formatPrice(v) : v, name === 'ventas' ? 'Ventas' : 'Pedidos']} />
                <Bar dataKey="ventas" fill={COLOR.accent} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card delay={0.3}>
            <CardHeader title="Estado de pedidos" right={<span className="text-sm text-neutral-500">Últimos {days} días</span>} />
            {pieTotal === 0 ? (
              <p className="py-24 text-center text-sm text-neutral-500">Sin pedidos en este periodo.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={62} outerRadius={95} paddingAngle={4} dataKey="value" stroke="none">
                      {pieData.map((e) => <Cell key={e.name} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, name) => [`${v} pedidos`, name]} />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="mt-3 space-y-2">
                  {pieData.map((e) => (
                    <li key={e.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-neutral-700"><span className="h-3 w-3 rounded-full" style={{ background: e.color }} aria-hidden="true" />{e.name}</span>
                      <span className="font-medium text-primary-900">{e.value} <span className="font-normal text-neutral-500">({Math.round((e.value / pieTotal) * 100)}%)</span></span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card delay={0.35}>
            <CardHeader title="Pedidos por estado" right={<span className="text-sm text-neutral-500">Últimos {days} días</span>} />
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={ordersData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={COLOR.grid} vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 12 }} minTickGap={16} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: COLOR.axis, fontSize: 12 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="total" name="Total" stroke={COLOR.ink} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="pagados" name="Pagados" stroke={COLOR.accent} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="pendientes" name="Pendientes" stroke={COLOR.gray} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="cancelados" name="Cancelados" stroke={COLOR.red} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card delay={0.4}>
            <CardHeader title="Productos más vendidos" right={<Link to="/admin/productos" className={linkClass}>Ver todos</Link>} />
            {topProducts.length === 0 ? (
              <p className="py-12 text-center text-sm text-neutral-500">Aún no hay productos vendidos.</p>
            ) : (
              <ol className="space-y-3">
                {topProducts.slice(0, 5).map((product, index) => (
                  <li key={product.id} className="flex items-center gap-3 rounded-xl border border-dark-border bg-white-soft p-3">
                    <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold ${index === 0 ? 'bg-accent-500 text-primary-900' : 'bg-neutral-200 text-neutral-700'}`}>{index + 1}</span>
                    <img src={product.mainImage || '/assets/images/producto1.webp'} alt="" loading="lazy" className="h-12 w-12 flex-shrink-0 rounded-lg border border-dark-border object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-primary-900">{product.name}</p>
                      <p className="text-sm text-neutral-600">{product.total_sold} vendidos</p>
                    </div>
                    <span className="flex-shrink-0 font-display text-sm font-bold text-primary-900 sm:text-base">{formatPrice(product.revenue)}</span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <Card delay={0.45}>
          <CardHeader title="Alertas de stock bajo" right={<Link to="/admin/productos?filter=low-stock" className={linkClass}>Ver inventario</Link>} />
          {lowStock.length === 0 ? (
            <p className="flex items-center gap-3 font-medium text-green-700"><CheckCircle className="h-6 w-6" aria-hidden="true" /> Todo el inventario está en niveles saludables.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-dark-border text-left text-xs uppercase tracking-wide text-neutral-600">
                    <th scope="col" className="py-3 pr-4 font-medium">Producto</th>
                    <th scope="col" className="py-3 pr-4 font-medium">SKU</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Stock</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Mínimo</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Precio</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Estado</th>
                    <th scope="col" className="py-3 text-right font-medium"><span className="sr-only">Acción</span></th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.map((product) => {
                    const out = product.stock <= 0
                    return (
                      <tr key={product.id} className="border-b border-dark-border last:border-0 hover:bg-neutral-100/50">
                        <td className="max-w-xs truncate py-3 pr-4 font-medium text-primary-900">{product.name}</td>
                        <td className="py-3 pr-4 font-mono text-xs text-neutral-600">{product.sku}</td>
                        <td className={`py-3 pr-4 font-semibold ${out ? 'text-red-600' : 'text-primary-900'}`}>{product.stock}</td>
                        <td className="py-3 pr-4 text-neutral-600">{product.min_stock}</td>
                        <td className="py-3 pr-4 text-primary-900">{formatPrice(product.price)}</td>
                        <td className="py-3 pr-4"><span className={out ? 'badge-red' : 'badge-yellow'}>{out ? 'Agotado' : 'Bajo'}</span></td>
                        <td className="py-3 text-right"><Link to={`/admin/productos/${product.id}/editar`} className={linkClass}>Reponer</Link></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </MotionConfig>
  )
}