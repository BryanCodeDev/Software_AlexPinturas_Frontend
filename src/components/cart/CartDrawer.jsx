import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle, Truck, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCart } from '../../context/CartContext'
import { formatPrice, getWhatsAppUrlForCart } from '../../utils/helpers'
import RemoveItemDialog from './RemoveItemDialog'
import { Link, useNavigate } from 'react-router-dom'

/* Según los Términos: envío gratis en compras superiores a $100.000. Ajusta si cambia. */
const FREE_SHIPPING_THRESHOLD = 100000
const FALLBACK_IMAGE = '/assets/images/producto1.webp'

export default function CartDrawer() {
  const { items, itemCount, removeItem, updateQuantity, clearCart, loading, cartOpen, toggleCart } = useCart()
  const [itemToRemove, setItemToRemove] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const closeRef = useRef(null)
  const navigate = useNavigate()

  /* Los totales se calculan con la misma fórmula de cada línea, así la suma siempre cuadra */
  const { subtotal, discountTotal, payable } = useMemo(() => {
    const sub = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const pay = items.reduce((sum, item) => sum + (item.discountPrice || item.price) * item.quantity, 0)
    return { subtotal: sub, discountTotal: Math.max(0, sub - pay), payable: pay }
  }, [items])

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - payable)
  const freeProgress = Math.min(100, (payable / FREE_SHIPPING_THRESHOLD) * 100)

  const handleConfirmRemove = async () => {
    if (!itemToRemove) return
    await removeItem(itemToRemove.productId)
    toast.success(`"${itemToRemove.name}" salió del carrito`)
    setItemToRemove(null)
  }

  const handleClearCart = async () => {
    await clearCart()
    setConfirmClear(false)
    toast.success('Carrito vaciado')
  }

  /* Bloquea el scroll del fondo mientras el carrito está abierto */
  useEffect(() => {
    document.body.style.overflow = cartOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [cartOpen])

  /* Esc cierra el carrito y el foco entra al panel */
  useEffect(() => {
    if (!cartOpen) {
      setConfirmClear(false)
      return undefined
    }
    const onKey = (e) => {
      if (e.key === 'Escape' && !itemToRemove) toggleCart()
    }
    document.addEventListener('keydown', onKey)
    const t = setTimeout(() => closeRef.current?.focus(), 150)
    return () => {
      document.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [cartOpen, itemToRemove, toggleCart])

  const handleCheckout = () => {
    toggleCart()
    navigate('/checkout')
  }

  if (loading) return null

  return (
    <MotionConfig reducedMotion="user">
      {/* Botón flotante (móvil/tablet) */}
      <button
        type="button"
        onClick={toggleCart}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary-900 text-accent-500 shadow-card-hover transition-transform active:scale-95 lg:hidden"
        aria-label={`Abrir carrito: ${itemCount} ${itemCount === 1 ? 'producto' : 'productos'}`}
      >
        <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        <AnimatePresence>
          {itemCount > 0 && (
            <motion.span
              key={itemCount}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent-500 px-1 text-xs font-bold text-primary-900 ring-2 ring-white"
            >
              {itemCount > 99 ? '99+' : itemCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {cartOpen && (
          <motion.div
            key="cart-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-primary-950/50 backdrop-blur-[2px]"
            onClick={() => toggleCart()}
            aria-hidden="true"
          />
        )}
        {cartOpen && (
          <motion.aside
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-card-hover"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >
            <div className="flex items-center justify-between border-b border-dark-border px-5 py-4">
              <h2 id="cart-title" className="flex items-center gap-2.5 font-display text-lg font-bold text-primary-900">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-900 text-accent-500" aria-hidden="true">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                Tu carrito
                <span className="text-sm font-medium text-neutral-500">({itemCount})</span>
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={toggleCart}
                className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black"
                aria-label="Cerrar carrito"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Progreso de envío gratis */}
            {items.length > 0 && (
              <div className="border-b border-dark-border bg-accent-50 px-5 py-3">
                <div className="mb-2 flex items-center gap-2 text-sm text-primary-900">
                  {remainingForFree === 0 ? (
                    <>
                      <Check className="h-4 w-4 text-green-700" aria-hidden="true" />
                      <span className="font-medium">¡Tienes envío gratis!</span>
                    </>
                  ) : (
                    <>
                      <Truck className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Te faltan <strong>{formatPrice(remainingForFree)}</strong> para envío gratis
                      </span>
                    </>
                  )}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-accent-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(freeProgress)} aria-label="Progreso hacia envío gratis">
                  <motion.div
                    className="h-full rounded-full bg-accent-500"
                    initial={false}
                    animate={{ width: `${freeProgress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <div className="icon-tile mb-4 h-16 w-16" aria-hidden="true">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="mb-1 font-display text-lg font-semibold text-primary-900">Tu carrito está vacío</p>
                  <p className="mb-6 max-w-xs text-sm text-neutral-600">
                    Agrega pinturas, esmaltes, brochas, rodillos y ferretería para tu proyecto.
                  </p>
                  <Link to="/tienda" onClick={toggleCart} className="btn-primary">
                    Explorar productos
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const unit = item.discountPrice || item.price
                      const hasDiscount = item.discountPrice && item.price > item.discountPrice
                      return (
                        <motion.li
                          key={item.productId}
                          layout
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.25 }}
                          className="flex gap-3 rounded-2xl border border-dark-border bg-white-soft p-3"
                        >
                          <Link
                            to={`/producto/${item.slug}`}
                            onClick={toggleCart}
                            className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-dark-border bg-white"
                            aria-label={`Ver ${item.name}`}
                          >
                            <img
                              src={item.image || FALLBACK_IMAGE}
                              alt=""
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          </Link>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/producto/${item.slug}`}
                                onClick={toggleCart}
                                className="line-clamp-2 text-sm font-medium leading-snug text-primary-900 transition-colors hover:text-accent-700"
                              >
                                {item.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => setItemToRemove(item)}
                                className="-mr-1 -mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                                aria-label={`Quitar ${item.name}`}
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-1 flex items-center gap-2">
                              <span className="text-sm font-semibold text-primary-900">{formatPrice(unit)}</span>
                              {hasDiscount && (
                                <span className="text-xs text-neutral-400 line-through">{formatPrice(item.price)}</span>
                              )}
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <div className="flex items-center rounded-lg border border-dark-border bg-white">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                  className="flex h-8 w-8 items-center justify-center text-primary-900 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                                  aria-label={`Disminuir cantidad de ${item.name}`}
                                >
                                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <span className="w-8 text-center text-sm font-medium text-primary-900" aria-live="polite">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                  disabled={item.quantity >= item.stock}
                                  className="flex h-8 w-8 items-center justify-center text-primary-900 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                                  aria-label={`Aumentar cantidad de ${item.name}`}
                                  title={item.quantity >= item.stock ? 'Llegaste al stock disponible' : undefined}
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <span className="text-sm font-semibold text-primary-900">{formatPrice(unit * item.quantity)}</span>
                            </div>
                          </div>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-4 border-t border-dark-border bg-white px-5 py-4">
                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <dt>Subtotal</dt>
                    <dd className="font-medium text-primary-900">{formatPrice(subtotal)}</dd>
                  </div>
                  {discountTotal > 0 && (
                    <div className="flex justify-between text-green-700">
                      <dt>Descuentos</dt>
                      <dd className="font-medium">-{formatPrice(discountTotal)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-600">
                    <dt>Envío</dt>
                    <dd>{remainingForFree === 0 ? 'Gratis' : 'Se calcula en el checkout'}</dd>
                  </div>
                </dl>

                <div className="flex items-baseline justify-between border-t border-dark-border pt-3">
                  <span className="font-display font-semibold text-primary-900">Total</span>
                  <span className="font-display text-2xl font-bold text-primary-900">{formatPrice(payable)}</span>
                </div>

                <button type="button" onClick={handleCheckout} className="btn-primary w-full py-3.5 text-base">
                  Ir al checkout
                </button>

                {confirmClear ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-neutral-100 px-3 py-2 text-sm" role="alert">
                    <span className="text-neutral-700">¿Vaciar todo el carrito?</span>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => setConfirmClear(false)} className="min-h-[36px] rounded-lg px-3 font-medium text-neutral-700 hover:bg-neutral-200">
                        No
                      </button>
                      <button type="button" onClick={handleClearCart} className="min-h-[36px] rounded-lg px-3 font-semibold text-red-600 hover:bg-red-50">
                        Sí, vaciar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="min-h-[40px] w-full text-sm text-neutral-500 transition-colors hover:text-red-600"
                  >
                    Vaciar carrito
                  </button>
                )}

                <a
                  href={getWhatsAppUrlForCart(items, payable)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-center text-xs text-neutral-600"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-green-700" aria-hidden="true" />
                  También puedes comprar por <span className="font-medium text-primary-900 underline decoration-accent-500 decoration-2 underline-offset-2">WhatsApp</span>
                </a>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      <RemoveItemDialog
        item={itemToRemove}
        onCancel={() => setItemToRemove(null)}
        onConfirm={handleConfirmRemove}
      />
    </MotionConfig>
  )
}