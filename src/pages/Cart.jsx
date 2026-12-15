import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, Trash2, ArrowLeft, MessageSquare } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatPrice, getWhatsAppUrlForCart } from '../utils/helpers'
import SEO from '../components/seo/SEO'
import RemoveItemDialog from '../components/cart/RemoveItemDialog'
import toast from 'react-hot-toast'

const FREE_SHIPPING = 100000

export default function Cart() {
  const { items, total, subtotal, discount, itemCount, updateQuantity, removeItem, clearCart, loading } = useCart()
  const [itemToRemove, setItemToRemove] = useState(null)
  const navigate = useNavigate()

  const handleConfirmRemove = async () => {
    if (!itemToRemove) return
    await removeItem(itemToRemove.productId)
    toast.success(`"${itemToRemove.name}" se eliminó del carrito`)
    setItemToRemove(null)
  }

  const handleClearCart = async () => {
    await clearCart()
    toast.success('Carrito vaciado')
  }

  const handleCheckout = () => {
    if (items.length === 0) return
    navigate('/checkout')
  }

  const handleWhatsApp = () => {
    if (items.length === 0) return
    window.open(getWhatsAppUrlForCart(items, total), '_blank')
  }

  return (
    <>
      <SEO
        title="Carrito de compras | ALEX Pinturas &amp; Asociados S.A.S."
        description="Revisa tu carrito de compras y finaliza tu pedido de forma segura."
        noindex
      />

      <div className="min-h-screen bg-cream">
        <div className="container-custom py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-900">Carrito de compras</h1>
            <p className="text-neutral-600 mt-2">{itemCount} {itemCount === 1 ? 'producto' : 'productos'} en tu carrito</p>
          </motion.div>

          {loading ? (
            <div className="space-y-4" role="list" aria-busy="true">
              {[...Array(3)].map((_, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="skeleton h-32 rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-20 px-4 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-white border border-neutral-200 flex items-center justify-center mb-6">
                <svg className="w-9 h-9 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v4m0 0h14m-5 5v1a2 2 0 01-2 2H7a2 2 0 01-2-2v-1m14-5l-3.5-3.5a2 2 0 00-2.828 0L8 11m7 0l-3.5 3.5a2 2 0 01-2.828 0"/></svg>
              </div>
              <h2 className="font-display font-bold text-2xl text-primary-900 mb-2">Tu carrito está vacío</h2>
              <p className="text-neutral-600 mb-8 max-w-md">Aún no has agregado ningún producto. ¡Empieza a explorar nuestra tienda!</p>
              <Link to="/tienda" className="btn-primary inline-flex items-center gap-2">
                <ArrowLeft className="w-5 h-5" />
                Continuar comprando
              </Link>
            </motion.div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <div className="surface overflow-hidden">
                    <ul className="divide-y divide-dark-border">
                      <AnimatePresence initial={false}>
                        {items.map((item) => (
                          <motion.li
                            key={item.productId}
                            layout
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex gap-3 p-4 sm:gap-4 sm:p-5"
                          >
                            <Link to={`/producto/${item.slug}`} className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-24 sm:w-24">
                              <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                            </Link>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <Link to={`/producto/${item.slug}`} className="line-clamp-2 font-semibold text-primary-900 hover:underline">{item.name}</Link>
                                  <p className="text-sm text-neutral-500">{item.sku}</p>
                                </div>
                                <button
                                  onClick={() => setItemToRemove(item)}
                                  className="-mr-2 -mt-2 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                  aria-label={`Eliminar ${item.name}`}
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button>
                              </div>
                              <p className="mt-1 text-sm text-neutral-600">
                                {formatPrice(item.discountPrice || item.price)} c/u
                                {item.discountPrice && item.price > item.discountPrice && (
                                  <span className="ml-2 line-through">{formatPrice(item.price)}</span>
                                )}
                              </p>
                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center rounded-xl border border-dark-border">
                                  <button
                                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                    className="flex h-11 w-11 items-center justify-center disabled:opacity-40"
                                    aria-label="Disminuir cantidad"
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const val = Math.max(1, Math.min(item.stock, parseInt(e.target.value) || 1))
                                      updateQuantity(item.productId, val)
                                    }}
                                    min="1"
                                    max={item.stock}
                                    className="w-12 bg-transparent text-center font-semibold focus:outline-none"
                                    aria-label="Cantidad"
                                  />
                                  <button
                                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                    disabled={item.quantity >= item.stock}
                                    className="flex h-11 w-11 items-center justify-center disabled:opacity-40"
                                    aria-label="Aumentar cantidad"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                                <p className="font-display text-lg font-bold text-primary-900">
                                  {formatPrice((item.discountPrice || item.price) * item.quantity)}
                                </p>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                    <div className="flex justify-end border-t border-dark-border px-4 py-2">
                      <button onClick={handleClearCart} className="min-h-[44px] text-sm font-medium text-neutral-600 hover:text-red-600">
                        Vaciar carrito
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row gap-3">
                    <Link to="/tienda" className="btn-secondary w-full sm:w-auto">
                      <ArrowLeft className="w-5 h-5" />
                      Seguir comprando
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="sticky top-24 bg-white border border-neutral-200 shadow-card rounded-2xl p-4 sm:p-6"
                  >
                    <h2 className="font-display font-semibold text-xl text-primary-900 mb-4">Resumen del pedido</h2>

                    <div className="mb-5 rounded-xl bg-accent-50 p-3">
                      <p className="mb-2 text-sm font-medium text-primary-900" aria-live="polite">
                        {total > FREE_SHIPPING
                          ? '¡Tienes envío gratis!'
                          : `Te faltan ${formatPrice(FREE_SHIPPING - total)} para el envío gratis`}
                      </p>
                      <div className="h-2 overflow-hidden rounded-full bg-accent-200">
                        <motion.div
                          className="h-full rounded-full bg-primary-900"
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (total / FREE_SHIPPING) * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-600">Subtotal ({itemCount} items)</span>
                        <span className="text-primary-900/80">{formatPrice(subtotal)}</span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-sm text-primary-900 font-medium">
                          <span>Descuento</span>
                          <span>-{formatPrice(discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm text-neutral-600 border-t border-neutral-200 pt-3">
                        <span>Envío</span>
                        <span>{total > FREE_SHIPPING ? 'Gratis' : 'Según ubicación'}</span>
                      </div>
                    </div>

                    <div className="flex justify-between text-xl font-bold mb-6 border-t border-neutral-200 pt-4">
                      <span className="text-primary-900">Total</span>
                      <span className="text-primary-900">{formatPrice(total)}</span>
                    </div>

                    <button
                      onClick={handleCheckout}
                      disabled={items.length === 0}
                      className="btn-primary w-full py-4 text-lg mb-3"
                    >
                      Ir al checkout
                    </button>

                    <button
                      onClick={handleWhatsApp}
                      className="btn-whatsapp w-full py-4 text-lg gap-2"
                    >
                      <MessageSquare className="w-5 h-5" />
                      <span>Comprar por WhatsApp</span>
                    </button>

                    <div className="mt-6 pt-6 border-t border-neutral-200 space-y-3 text-sm">
                      <div className="flex items-center gap-3 text-neutral-700">
                        <svg className="w-5 h-5 text-accent-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        <span>Pago seguro con Mercado Pago</span>
                      </div>
                      <div className="flex items-center gap-3 text-neutral-700">
                        <svg className="w-5 h-5 text-accent-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        <span>Envíos a todo el país</span>
                      </div>
                      <div className="flex items-center gap-3 text-neutral-700">
                        <svg className="w-5 h-5 text-accent-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        <span>Asesoría 24/7 por WhatsApp</span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <RemoveItemDialog
        item={itemToRemove}
        onCancel={() => setItemToRemove(null)}
        onConfirm={handleConfirmRemove}
      />
    </>
  )
}