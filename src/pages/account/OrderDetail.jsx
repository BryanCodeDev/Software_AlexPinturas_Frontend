import { useEffect, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, Package, CreditCard, Truck, CheckCircle2, MapPin, User, Clock,
  Check, Copy, Hourglass, Wallet, PackageCheck, XCircle, RotateCcw, MessageCircle,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { orderService } from '../../services/products'
import { formatPrice, formatDateTime } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const WHATSAPP = '573058136741'

/* Estados del pedido: colores solo de la paleta del proyecto */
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

const paymentMethodLabels = {
  cash: 'Efectivo',
  mercadopago: 'Mercado Pago',
  card: 'Tarjeta',
  transfer: 'Transferencia',
  whatsapp: 'Coordinado por WhatsApp',
}

/* Línea de progreso */
const steps = [
  { key: 'pending', label: 'Recibido', icon: Hourglass },
  { key: 'paid', label: 'Pagado', icon: Wallet },
  { key: 'preparing', label: 'Preparando', icon: PackageCheck },
  { key: 'shipped', label: 'Enviado', icon: Truck },
  { key: 'delivered', label: 'Entregado', icon: CheckCircle2 },
]

const trackingMessages = {
  pending: { title: 'Esperando confirmación', text: 'Apenas confirmemos tu pedido te avisaremos por correo.' },
  paid: { title: 'Pago recibido', text: 'Ya tenemos tu pago. Pronto empezaremos a alistar tu pedido.' },
  preparing: { title: 'Estamos alistando tu pedido', text: 'Nuestro equipo está empacando tus productos con cuidado.' },
  shipped: { title: 'Tu pedido va en camino', text: 'Recibirás el código de seguimiento por correo electrónico.' },
  delivered: { title: 'Pedido entregado', text: '¡Gracias por tu compra! Esperamos que disfrutes tu proyecto.' },
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: 'easeOut' },
})

function Card({ children, className = '', delay = 0, as: Tag = 'section', ...rest }) {
  const MotionTag = motion[Tag]
  return (
    <MotionTag {...fadeUp(delay)} className={`surface p-4 sm:p-6 ${className}`} {...rest}>
      {children}
    </MotionTag>
  )
}

function CardTitle({ icon: Icon, children }) {
  return (
    <h2 className="mb-5 flex items-center gap-2.5 font-display text-lg font-semibold text-primary-900 sm:text-xl">
      {Icon && (
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-900 text-accent-500" aria-hidden="true">
          <Icon className="h-4 w-4" />
        </span>
      )}
      {children}
    </h2>
  )
}

function OrderSkeleton() {
  return (
    <div className="min-h-screen bg-cream pt-20" aria-busy="true" aria-label="Cargando pedido">
      <div className="container-custom space-y-6 py-8">
        <div className="skeleton h-6 w-40" />
        <div className="skeleton h-10 w-72" />
        <div className="skeleton h-36 rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="skeleton h-72 rounded-2xl lg:col-span-2" />
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

function ProgressTracker({ status }) {
  const current = steps.findIndex((s) => s.key === status)

  if (status === 'cancelled' || status === 'refunded') {
    const isCancelled = status === 'cancelled'
    const Icon = isCancelled ? XCircle : RotateCcw
    return (
      <div className="flex items-start gap-3" role="status">
        <span className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${isCancelled ? 'bg-red-50 text-red-600' : 'bg-neutral-100 text-neutral-700'}`}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-lg font-semibold text-primary-900">
            {isCancelled ? 'Este pedido fue cancelado' : 'Este pedido fue reembolsado'}
          </p>
          <p className="text-sm text-neutral-600">
            Si tienes dudas, escríbenos por WhatsApp y con gusto te ayudamos.
          </p>
        </div>
      </div>
    )
  }

  const safeCurrent = current === -1 ? 0 : current
  const message = trackingMessages[steps[safeCurrent].key]

  return (
    <div>
      <ol className="relative grid grid-cols-5" aria-label="Progreso del pedido">
        <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-5 h-0.5 rounded-full bg-neutral-200" />
        <motion.span
          aria-hidden="true"
          className="absolute left-[10%] top-5 h-0.5 w-[80%] origin-left rounded-full bg-accent-500"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: safeCurrent / (steps.length - 1) }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        />
        {steps.map((step, index) => {
          const done = index < safeCurrent
          const active = index === safeCurrent
          const Icon = step.icon
          return (
            <li
              key={step.key}
              className="relative flex flex-col items-center gap-2 text-center"
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={`z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                  done
                    ? 'border-accent-500 bg-accent-500 text-primary-900'
                    : active
                      ? 'border-primary-900 bg-primary-900 text-accent-500 ring-4 ring-accent-500/30'
                      : 'border-neutral-200 bg-white text-neutral-400'
                }`}
              >
                {done ? <Check className="h-5 w-5" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className={`text-[11px] leading-tight sm:text-sm ${active ? 'font-semibold text-primary-900' : done ? 'font-medium text-neutral-700' : 'text-neutral-500'}`}>
                {step.label}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="mt-6 rounded-xl border border-accent-200 bg-accent-50 p-4" role="status">
        <p className="font-medium text-primary-900">{message.title}</p>
        <p className="text-sm text-neutral-700">{message.text}</p>
      </div>
    </div>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    const fetchOrder = async () => {
      setLoading(true)
      try {
        const data = await orderService.getById(id)
        if (alive) setOrder(data.order)
      } catch (error) {
        console.error('Fetch order error:', error)
        toast.error('No pudimos cargar el pedido')
      } finally {
        if (alive) setLoading(false)
      }
    }
    fetchOrder()
    return () => { alive = false }
  }, [id])

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(String(order.order_number))
      toast.success('Número de pedido copiado')
    } catch {
      toast.error('No se pudo copiar el número')
    }
  }

  if (loading) return <OrderSkeleton />

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream pt-20">
        <div className="container-custom py-20 text-center">
          <div className="icon-tile mx-auto mb-5 h-16 w-16" aria-hidden="true">
            <Package className="h-8 w-8" />
          </div>
          <h1 className="mb-2 font-display text-3xl font-bold text-primary-900">No encontramos este pedido</h1>
          <p className="mx-auto mb-6 max-w-sm text-neutral-600">
            Puede que el enlace esté incompleto o que el pedido pertenezca a otra cuenta.
          </p>
          <Link to="/cuenta" className="btn-primary inline-flex">Volver a mi cuenta</Link>
        </div>
      </div>
    )
  }

  const orderStatus = statusConfig[order.status] || statusConfig.pending
  const orderPayment = paymentConfig[order.payment_status] || paymentConfig.pending
  const items = order.items || []
  const history = order.history || []
  const paymentMethod = paymentMethodLabels[order.payment_method] || order.payment_method
  const helpMessage = encodeURIComponent(`Hola, necesito ayuda con mi pedido #${order.order_number}`)

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`Pedido ${order.order_number} | ${COMPANY}`}
        description={`Detalles del pedido ${order.order_number}`}
        noindex
      />

      <div className="min-h-screen bg-cream pt-20">
        <div className="container-custom py-8">
          {/* Encabezado */}
          <motion.div {...fadeUp()} className="mb-8">
            <Link
              to="/cuenta?tab=orders"
              className="group mb-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-neutral-700 transition-colors hover:text-black"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
              Volver a mis pedidos
            </Link>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow mb-2">Detalle del pedido</span>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="page-title">Pedido #{order.order_number}</h1>
                  <button
                    type="button"
                    onClick={copyOrderNumber}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black"
                    aria-label="Copiar número de pedido"
                    title="Copiar número de pedido"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1.5 text-neutral-600">Realizado el {formatDateTime(order.created_at)}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${orderStatus.badge}`}>
                  {orderStatus.label}
                </span>
                <span className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${orderPayment.badge}`}>
                  Pago: {orderPayment.label}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Seguimiento */}
          <Card delay={0.05} className="mb-6" aria-label="Seguimiento del pedido">
            <CardTitle icon={Truck}>Seguimiento</CardTitle>
            <ProgressTracker status={order.status} />
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* Productos */}
              <Card delay={0.1}>
                <CardTitle icon={Package}>
                  Productos <span className="text-sm font-normal text-neutral-500">({items.length})</span>
                </CardTitle>
                <ul className="space-y-3">
                  {items.map((item, index) => {
                    const hasDiscount = item.discount_price && Number(item.discount_price) < Number(item.unit_price)
                    return (
                      <li
                        key={item.id || `${item.product_sku}-${index}`}
                        className="flex items-center gap-3 rounded-xl border border-dark-border bg-white-soft p-3 transition-colors hover:border-accent-500 sm:gap-4"
                      >
                        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          <img
                            src={item.main_image || item.image || '/assets/images/producto1.webp'}
                            alt={item.product_name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 font-medium text-primary-900">{item.product_name}</p>
                          <p className="text-xs text-neutral-500">SKU: {item.product_sku || 'N/A'}</p>
                          <p className="mt-0.5 text-sm text-neutral-600">
                            {item.quantity} × {formatPrice(item.discount_price || item.unit_price)}
                            {hasDiscount && (
                              <span className="ml-2 text-xs text-neutral-400 line-through">{formatPrice(item.unit_price)}</span>
                            )}
                          </p>
                        </div>
                        <span className="whitespace-nowrap font-display text-base font-bold text-primary-900 sm:text-lg">
                          {formatPrice(item.subtotal)}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </Card>

              {/* Historial */}
              <Card delay={0.15}>
                <CardTitle icon={Clock}>Historial de cambios</CardTitle>
                {history.length === 0 ? (
                  <p className="text-sm text-neutral-600">Aún no hay cambios registrados en este pedido.</p>
                ) : (
                  <ol>
                    {history.map((event, index) => {
                      const label = statusConfig[event.status]?.label || event.status
                      const isLast = index === history.length - 1
                      return (
                        <li key={index} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <span className={`mt-1.5 h-3 w-3 rounded-full ${index === 0 ? 'bg-accent-500 ring-4 ring-accent-500/25' : 'bg-neutral-300'}`} aria-hidden="true" />
                            {!isLast && <span className="my-1 w-px flex-1 bg-neutral-200" aria-hidden="true" />}
                          </div>
                          <div className="min-w-0 flex-1 pb-5">
                            <p className="font-medium text-primary-900">{label}</p>
                            <p className="break-words text-sm text-neutral-600">{event.notes || 'Estado actualizado'}</p>
                            <p className="mt-1 text-xs text-neutral-500">
                              {formatDateTime(event.created_at)} · {event.first_name ? `${event.first_name} ${event.last_name}` : 'Sistema'}
                            </p>
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                )}
              </Card>
            </div>

            <div className="space-y-6">
              {/* Resumen */}
              <Card delay={0.2}>
                <CardTitle>Resumen del pedido</CardTitle>
                <dl className="mb-5 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-neutral-600">Subtotal</dt>
                    <dd className="text-neutral-800">{formatPrice(order.subtotal)}</dd>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between font-medium text-green-700">
                      <dt>Descuento</dt>
                      <dd>-{formatPrice(order.discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-neutral-600">Envío</dt>
                    <dd className="text-neutral-800">{order.shipping_cost > 0 ? formatPrice(order.shipping_cost) : 'Gratis'}</dd>
                  </div>
                </dl>
                <div className="flex items-baseline justify-between border-t border-dark-border pt-4">
                  <span className="font-semibold text-primary-900">Total</span>
                  <span className="font-display text-2xl font-bold text-primary-900">{formatPrice(order.total)}</span>
                </div>
              </Card>

              {/* Cliente */}
              <Card delay={0.25} className="space-y-5">
                <CardTitle>Información del cliente</CardTitle>
                <div className="flex items-start gap-3">
                  <User className="mt-0.5 h-5 w-5 flex-shrink-0 text-neutral-500" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium text-primary-900">{order.customer_name}</p>
                    <p className="break-all text-sm text-neutral-600">{order.customer_email}</p>
                    <p className="text-sm text-neutral-600">{order.customer_phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-neutral-500" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium text-primary-900">{order.address}</p>
                    <p className="text-sm text-neutral-600">{[order.city, order.province].filter(Boolean).join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CreditCard className="mt-0.5 h-5 w-5 flex-shrink-0 text-neutral-500" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium capitalize text-primary-900">{paymentMethod}</p>
                    <p className="text-sm text-neutral-600">
                      {order.payment_status === 'approved' ? 'Pago confirmado' : 'Pago pendiente'}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Ayuda */}
              <Card delay={0.3}>
                <h2 className="mb-1 font-display text-lg font-semibold text-primary-900">¿Necesitas ayuda?</h2>
                <p className="mb-4 text-sm text-neutral-600">Escríbenos y te respondemos sobre este pedido.</p>
                <a
                  href={`https://wa.me/${WHATSAPP}?text=${helpMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp w-full"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Escribir por WhatsApp
                </a>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}