import { useEffect, useState } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { Plus, Minus, Trash2, ShoppingCart, ArrowRight } from 'lucide-react'
import { formatPrice } from '../../utils/helpers'

/* Campo de cantidad con borrador local: permite borrar y escribir sin que salte a 1 */
function QuantityInput({ value, max, onCommit, name }) {
  const [draft, setDraft] = useState(String(value))

  useEffect(() => setDraft(String(value)), [value])

  const commit = () => {
    const parsed = parseInt(draft, 10)
    if (Number.isNaN(parsed) || parsed < 1 || parsed === value) {
      setDraft(String(value))
      return
    }
    onCommit(parsed)
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={draft}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
      onBlur={commit}
      onFocus={(e) => e.target.select()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          setDraft(String(value))
          e.currentTarget.blur()
        }
      }}
      className="h-10 w-14 rounded-lg border border-dark-border bg-white text-center text-sm font-medium text-primary-900 focus:border-primary-900 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
      aria-label={`Cantidad de ${name}${Number.isFinite(max) ? `, máximo ${max}` : ''}`}
    />
  )
}

const stepButton =
  'flex h-10 w-10 items-center justify-center rounded-lg border border-dark-border bg-white text-primary-900 transition-colors hover:border-primary-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-dark-border'

export default function Cart({
  cart,
  cartTotal,
  cartSubtotal,
  cartDiscount,
  updateQuantity,
  removeItem,
  clearCart,
  onCheckout,
  itemCount,
}) {
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    if (cart.length === 0) setConfirmClear(false)
  }, [cart.length])

  if (cart.length === 0) {
    return (
      <div className="surface flex h-full flex-col p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-primary-900">
          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          Carrito
        </h2>
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <div className="icon-tile mb-4 h-16 w-16" aria-hidden="true">
            <ShoppingCart className="h-7 w-7" />
          </div>
          <h3 className="mb-1 text-lg font-semibold text-primary-900">Carrito vacío</h3>
          <p className="max-w-xs text-sm text-neutral-600">
            Busca productos y agrégalos para comenzar una venta.
          </p>
        </div>
      </div>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="surface flex h-full flex-col p-4 sm:p-6 xl:sticky xl:top-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-primary-900">
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            Carrito
            <span className="rounded-full bg-accent-100 px-2 py-0.5 text-sm font-semibold text-accent-800">{itemCount}</span>
          </h2>

          {confirmClear ? (
            <div className="flex items-center gap-1 text-sm" role="alert">
              <span className="mr-1 text-neutral-600">¿Vaciar?</span>
              <button type="button" onClick={() => setConfirmClear(false)} className="min-h-[36px] rounded-lg px-3 font-medium text-neutral-700 hover:bg-neutral-100">
                No
              </button>
              <button
                type="button"
                onClick={() => { clearCart(); setConfirmClear(false) }}
                className="min-h-[36px] rounded-lg px-3 font-semibold text-red-600 hover:bg-red-50"
              >
                Sí
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
              title="Vaciar carrito"
              aria-label="Vaciar carrito"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <ul className="min-h-[8rem] flex-1 space-y-2 overflow-y-auto pr-1 max-h-[45vh] xl:max-h-[calc(100vh-34rem)]">
          <AnimatePresence initial={false} mode="popLayout">
            {cart.map((item) => {
              const lineTotal = item.price * item.quantity
              const atMax = Number.isFinite(item.stock) && item.quantity >= item.stock
              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-xl border border-dark-border bg-white-soft p-3"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-medium leading-snug text-primary-900">{item.name}</p>
                      <p className="text-xs text-neutral-600">
                        {formatPrice(item.price)} c/u
                        {item.originalPrice > item.price && (
                          <span className="ml-1.5 text-neutral-400 line-through">{formatPrice(item.originalPrice)}</span>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="-mr-1 -mt-1 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label={`Quitar ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className={stepButton}
                        aria-label={`Disminuir cantidad de ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <QuantityInput
                        name={item.name}
                        value={item.quantity}
                        max={item.stock}
                        onCommit={(q) => updateQuantity(item.id, q)}
                      />
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={atMax}
                        className={stepButton}
                        aria-label={`Aumentar cantidad de ${item.name}`}
                        title={atMax ? 'Llegaste al stock disponible' : undefined}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="font-display text-base font-bold text-primary-900">{formatPrice(lineTotal)}</span>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>

        <div className="mt-4 space-y-2.5 border-t border-dark-border pt-4">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Subtotal</span>
            <span className="text-neutral-800">{formatPrice(cartSubtotal)}</span>
          </div>

          {cartDiscount > 0 && (
            <div className="flex justify-between text-sm font-medium text-green-700">
              <span>Descuento</span>
              <span>-{formatPrice(cartDiscount)}</span>
            </div>
          )}

          <div className="flex items-baseline justify-between border-t border-dark-border pt-3">
            <span className="font-semibold text-primary-900">Total</span>
            <span className="font-display text-3xl font-bold text-primary-900">{formatPrice(cartTotal)}</span>
          </div>

          <button type="button" onClick={onCheckout} className="btn-primary mt-1 w-full py-4 text-lg">
            Cobrar
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </MotionConfig>
  )
}