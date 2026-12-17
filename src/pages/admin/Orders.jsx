import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import {
  Search, Eye, Package, Loader2, X, MessageCircle, Copy, AlertTriangle, ChevronLeft, ChevronRight,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { adminOrderService } from '../../services/admin'
import { formatPrice, formatDate, formatDateTime } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'

/* Estados con los colores de la paleta */
const orderStatuses = [
  { value: 'pending', label: 'Pendiente', badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
  { value: 'paid', label: 'Pagado', badge: 'bg-accent-100 text-accent-800 border-accent-300' },
  { value: 'preparing', label: 'Preparando', badge: 'bg-accent-100 text-accent-800 border-accent-300' },
  { value: 'shipped', label: 'Enviado', badge: 'bg-primary-100 text-primary-800 border-primary-300' },
  { value: 'delivered', label: 'Entregado', badge: 'bg-primary-900 text-white border-primary-900' },
  { value: 'cancelled', label: 'Cancelado', badge: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'refunded', label: 'Reembolsado', badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
]
const statusByValue = Object.fromEntries(orderStatuses.map((s) => [s.value, s]))

const paymentStatuses = [
  { value: 'pending', label: 'Pendiente', badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
  { value: 'approved', label: 'Aprobado', badge: 'bg-green-600/10 text-green-700 border-green-600/20' },
  { value: 'rejected', label: 'Rechazado', badge: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'cancelled', label: 'Cancelado', badge: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
  { value: 'refunded', label: 'Reembolsado', badge: 'bg-accent-100 text-accent-800 border-accent-300' },
]
const paymentByValue = Object.fromEntries(paymentStatuses.map((s) => [s.value, s]))

function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function pageWindow(current, total) {
  const size = Math.min(total, 5)
  return Array.from({ length: size }, (_, i) => {
    if (total <= 5 || current <= 3) return i + 1
    if (current >= total - 2) return total - 4 + i
    return current - 2 + i
  })
}

const whatsappUrl = (phone, orderNumber) => {
  const digits = String(phone || '').replace(/\D/g, '')
  if (digits.length < 10) return null
  const full = digits.length === 10 ? `57${digits}` : digits
  return `https://wa.me/${full}?text=${encodeURIComponent(`Hola, te escribimos de ${COMPANY} sobre tu pedido #${orderNumber}.`)}`
}

export default function AdminOrders() {
  /* Los filtros viven en la URL: se pueden compartir y el botón atrás funciona */
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') || ''
  const paymentStatus = searchParams.get('payment') || ''
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1)
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const debouncedSearch = useDebounced(search)

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [processing, setProcessing] = useState(false)
  const seq = useRef(0)

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || (key === 'page' && Number(value) === 1)) next.delete(key)
      else next.set(key, String(value))
    })
    setSearchParams(next, { replace: true })
  }

  /* La búsqueda con debounce se refleja en la URL y vuelve a la página 1 */
  useEffect(() => {
    if ((searchParams.get('q') || '') !== debouncedSearch.trim()) updateParams({ q: debouncedSearch.trim(), page: 1 })
  }, [debouncedSearch])

  const query = searchParams.get('q') || ''

  useEffect(() => {
    const id = ++seq.current
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const params = {
          page: currentPage,
          limit: 20,
          ...(status && { status }),
          ...(paymentStatus && { paymentStatus }),
          ...(query && { search: query }),
        }
        const data = await adminOrderService.getAll(params)
        if (id !== seq.current) return
        setOrders(data.orders || [])
        setTotalPages(data.pagination?.totalPages || 1)
        setTotal(data.pagination?.total ?? null)
      } catch (err) {
        if (id !== seq.current) return
        console.error('Fetch orders error:', err)
        setError(true)
        toast.error('No pudimos cargar los pedidos', { id: 'orders-error' })
      } finally {
        if (id === seq.current) setLoading(false)
      }
    }
    load()
  }, [currentPage, status, paymentStatus, query, reloadKey])

  const hasFilters = Boolean(search || status || paymentStatus || query)

  const clearFilters = () => {
    setSearch('')
    setSearchParams({}, { replace: true })
  }

  const closeModal = () => setSelectedOrder(null)

  useEffect(() => {
    if (!selectedOrder) return undefined
    const onKey = (e) => { if (e.key === 'Escape' && !processing) closeModal() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selectedOrder, processing])

  const openOrder = async (order) => {
    setSelectedOrder(order)
    setNewStatus(order.status)
    setHistory([])
    setHistoryLoading(true)
    try {
      const data = await adminOrderService.getStatusHistory(order.id)
      setHistory(data.history || [])
    } catch (err) {
      console.error('Fetch history error:', err)
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleStatusChange = async () => {
    if (!selectedOrder || !newStatus || newStatus === selectedOrder.status) return
    setProcessing(true)
    try {
      await adminOrderService.updateStatus(selectedOrder.id, newStatus)
      toast.success('Estado del pedido actualizado')
      setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? { ...o, status: newStatus } : o)))
      closeModal()
    } catch (err) {
      console.error('Update order status error:', err)
      toast.error(err.response?.data?.error || 'No pudimos actualizar el estado')
    } finally {
      setProcessing(false)
    }
  }

  const copyNumber = async (number) => {
    try {
      await navigator.clipboard.writeText(String(number))
      toast.success('Número de pedido copiado')
    } catch {
      toast.error('No se pudo copiar')
    }
  }

  const StatusBadge = ({ value }) => {
    const cfg = statusByValue[value] || statusByValue.pending
    return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.badge}`}>{cfg.label}</span>
  }
  const PaymentBadge = ({ value }) => {
    const cfg = paymentByValue[value] || paymentByValue.pending
    return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.badge}`}>{cfg.label}</span>
  }

  const waLink = selectedOrder ? whatsappUrl(selectedOrder.customer_phone, selectedOrder.order_number) : null
  const riskyChange = (newStatus === 'cancelled' || newStatus === 'refunded') && newStatus !== selectedOrder?.status

  return (
    <MotionConfig reducedMotion="user">
      <SEO title={`Pedidos | ${COMPANY} Admin`} description={`Gestiona los pedidos de ${COMPANY}.`} noindex />

      <div className="min-w-0 space-y-6">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <span className="eyebrow mb-2">Panel administrativo</span>
          <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Pedidos</h1>
          <p className="mt-1 text-neutral-600">
            Gestiona y da seguimiento a todos los pedidos{total !== null && <> · <strong className="text-primary-900">{total}</strong> en total</>}
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }} className="surface space-y-4 p-4 sm:p-5">
          {/* Estados */}
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filtrar por estado">
            {[{ value: '', label: 'Todos' }, ...orderStatuses].map((s) => (
              <button
                key={s.value || 'all'}
                type="button"
                onClick={() => updateParams({ status: s.value, page: 1 })}
                aria-pressed={status === s.value}
                className={`min-h-[38px] flex-shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${
                  status === s.value ? 'border-primary-900 bg-primary-900 text-white' : 'border-dark-border bg-white text-neutral-700 hover:border-primary-900'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="order-search" className="sr-only">Buscar pedidos</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
              <input id="order-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por número, cliente o correo" className="input pl-11" />
            </div>
            <div>
              <label htmlFor="payment-filter" className="sr-only">Estado del pago</label>
              <select id="payment-filter" value={paymentStatus} onChange={(e) => updateParams({ payment: e.target.value, page: 1 })} className="input sm:w-52">
                <option value="">Todos los pagos</option>
                {paymentStatuses.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="btn-secondary">
                <X className="h-4 w-4" aria-hidden="true" /> Limpiar
              </button>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="surface overflow-hidden">
          {loading ? (
            <div className="space-y-3 p-5" aria-busy="true" aria-label="Cargando pedidos">
              {[...Array(7)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : error ? (
            <div className="px-4 py-16 text-center">
              <p className="mb-4 text-neutral-700">No pudimos cargar los pedidos.</p>
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn-outline">Reintentar</button>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <div className="icon-tile mb-4 h-14 w-14" aria-hidden="true"><Package className="h-6 w-6" /></div>
              <h2 className="font-display text-xl font-bold text-primary-900">No encontramos pedidos</h2>
              <p className="mt-1 text-sm text-neutral-600">Prueba con otros filtros o espera a que lleguen nuevos pedidos.</p>
              {hasFilters && <button type="button" onClick={clearFilters} className="btn-outline mt-5">Limpiar filtros</button>}
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[840px] text-sm">
                  <thead>
                    <tr className="border-b border-dark-border bg-neutral-100/70 text-left text-xs uppercase tracking-wide text-neutral-600">
                      <th scope="col" className="px-5 py-3.5 font-medium">Pedido</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Cliente</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Fecha</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Total</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Pago</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Estado</th>
                      <th scope="col" className="px-5 py-3.5 text-right font-medium"><span className="sr-only">Acciones</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order, index) => (
                      <motion.tr key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.02 }} className="border-b border-dark-border last:border-0 hover:bg-neutral-100/50">
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-medium text-primary-900">{order.order_number}</p>
                          <p className="mt-0.5 text-xs text-neutral-500">{order.item_count} producto{order.item_count !== 1 ? 's' : ''}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-primary-900">{order.customer_name}</p>
                          <p className="max-w-xs truncate text-xs text-neutral-500">{order.customer_email}</p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-neutral-700">{formatDate(order.created_at)}</td>
                        <td className="px-5 py-3.5 font-display font-bold text-primary-900">{formatPrice(order.total)}</td>
                        <td className="px-5 py-3.5"><PaymentBadge value={order.payment_status} /></td>
                        <td className="px-5 py-3.5"><StatusBadge value={order.status} /></td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end">
                            <button type="button" onClick={() => openOrder(order)} className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black" aria-label={`Gestionar pedido ${order.order_number}`}>
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-dark-border md:hidden">
                {orders.map((order) => (
                  <li key={order.id}>
                    <button type="button" onClick={() => openOrder(order)} className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-neutral-100/50">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-mono text-xs font-semibold text-primary-900">#{order.order_number}</p>
                          <p className="font-display font-bold text-primary-900">{formatPrice(order.total)}</p>
                        </div>
                        <p className="mt-0.5 truncate text-sm text-primary-900">{order.customer_name}</p>
                        <p className="text-xs text-neutral-500">{formatDate(order.created_at)} · {order.item_count} producto{order.item_count !== 1 ? 's' : ''}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5"><StatusBadge value={order.status} /><PaymentBadge value={order.payment_status} /></div>
                      </div>
                      <ChevronRight className="mt-1 h-4 w-4 flex-shrink-0 text-neutral-400" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {totalPages > 1 && (
            <nav aria-label="Paginación" className="flex flex-wrap items-center justify-center gap-2 border-t border-dark-border p-4">
              <button type="button" onClick={() => updateParams({ page: Math.max(1, currentPage - 1) })} disabled={currentPage === 1} className="btn-secondary !min-h-[40px] px-3 py-2" aria-label="Página anterior"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
              {pageWindow(currentPage, totalPages).map((n) => (
                <button key={n} type="button" onClick={() => updateParams({ page: n })} aria-current={currentPage === n ? 'page' : undefined} className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors ${currentPage === n ? 'bg-primary-900 text-white' : 'border border-dark-border bg-white text-neutral-700 hover:border-primary-900'}`}>{n}</button>
              ))}
              <button type="button" onClick={() => updateParams({ page: Math.min(totalPages, currentPage + 1) })} disabled={currentPage === totalPages} className="btn-secondary !min-h-[40px] px-3 py-2" aria-label="Página siguiente"><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
            </nav>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => { if (e.target === e.currentTarget && !processing) closeModal() }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-card-hover"
            >
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-dark-border bg-white p-5 sm:p-6">
                <div>
                  <div className="flex items-center gap-1">
                    <h2 id="order-modal-title" className="font-display text-xl font-bold text-primary-900">Pedido #{selectedOrder.order_number}</h2>
                    <button type="button" onClick={() => copyNumber(selectedOrder.order_number)} className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-black" aria-label="Copiar número de pedido"><Copy className="h-4 w-4" aria-hidden="true" /></button>
                  </div>
                  <p className="text-sm text-neutral-500">{formatDateTime(selectedOrder.created_at)}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5"><StatusBadge value={selectedOrder.status} /><PaymentBadge value={selectedOrder.payment_status} /></div>
                </div>
                <button type="button" onClick={closeModal} className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-black" aria-label="Cerrar"><X className="h-5 w-5" aria-hidden="true" /></button>
              </div>

              <div className="space-y-6 p-5 sm:p-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">Cliente</h3>
                    <p className="font-medium text-primary-900">{selectedOrder.customer_name}</p>
                    <p className="break-all text-sm text-neutral-600">{selectedOrder.customer_email}</p>
                    <p className="text-sm text-neutral-600">{selectedOrder.customer_phone}</p>
                    {waLink && (
                      <a href={waLink} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-green-700 underline underline-offset-4">
                        <MessageCircle className="h-4 w-4" aria-hidden="true" /> Escribir por WhatsApp
                      </a>
                    )}
                  </div>
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">Envío</h3>
                    <p className="break-words font-medium text-primary-900">{selectedOrder.address}</p>
                    <p className="text-sm text-neutral-600">{[selectedOrder.city, selectedOrder.province].filter(Boolean).join(', ')}</p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">Productos</h3>
                  <ul className="space-y-2">
                    {(selectedOrder.items || []).map((item, index) => (
                      <li key={item.id || index} className="flex items-center gap-3 rounded-xl border border-dark-border bg-white-soft p-3">
                        {(item.main_image || item.image) && <img src={item.main_image || item.image} alt="" loading="lazy" className="h-11 w-11 flex-shrink-0 rounded-lg border border-dark-border object-cover" />}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-medium text-primary-900">{item.product_name}</p>
                          <p className="text-xs text-neutral-500">{item.quantity} × {formatPrice(item.discount_price || item.unit_price)}</p>
                        </div>
                        <span className="font-display font-bold text-primary-900">{formatPrice(item.subtotal)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-baseline justify-between border-t border-dark-border pt-4">
                  <span className="font-semibold text-primary-900">Total</span>
                  <span className="font-display text-2xl font-bold text-primary-900">{formatPrice(selectedOrder.total)}</span>
                </div>

                <div className="rounded-xl border border-dark-border bg-white-soft p-4">
                  <label htmlFor="new-status" className="label">Cambiar estado</label>
                  <select id="new-status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input mb-3">
                    {orderStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  {riskyChange && (
                    <p role="alert" className="mb-3 flex items-start gap-2 rounded-lg bg-accent-50 p-3 text-sm text-primary-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      Revisa bien antes de confirmar: el cambio queda registrado en el historial del pedido.
                    </p>
                  )}
                  <button type="button" onClick={handleStatusChange} disabled={processing || newStatus === selectedOrder.status} className="btn-primary w-full py-3">
                    {processing ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Actualizando…</> : 'Actualizar estado'}
                  </button>
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">Historial de cambios</h3>
                  {historyLoading ? (
                    <div className="space-y-2"><div className="skeleton h-14 rounded-xl" /><div className="skeleton h-14 rounded-xl" /></div>
                  ) : history.length === 0 ? (
                    <p className="text-sm text-neutral-500">Aún no hay cambios registrados.</p>
                  ) : (
                    <ol className="space-y-2">
                      {history.map((event, index) => (
                        <li key={index} className="rounded-xl border border-dark-border bg-white-soft p-3">
                          <p className="text-sm font-medium text-primary-900">{statusByValue[event.status]?.label || event.status}</p>
                          <p className="text-sm text-neutral-600">{event.notes || 'Sin notas'}</p>
                          <p className="mt-1 text-xs text-neutral-500">{formatDateTime(event.created_at)} · {event.first_name ? `${event.first_name} ${event.last_name}` : 'Sistema'}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}