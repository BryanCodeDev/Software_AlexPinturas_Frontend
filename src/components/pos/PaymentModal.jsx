import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { X, Banknote, CreditCard, Loader2, ExternalLink } from 'lucide-react'
import { formatPrice } from '../../utils/helpers'

const paymentMethods = [
  { id: 'cash', label: 'Efectivo', hint: 'Billetes y monedas', icon: Banknote },
  { id: 'mercadopago', label: 'Tarjeta / en línea', hint: 'Mercado Pago', icon: CreditCard },
]

/* Billetes colombianos: sugerimos los más cercanos por encima del total */
const BILLS = [1000, 2000, 5000, 10000, 20000, 50000, 100000]

function getQuickAmounts(total) {
  if (!total || total <= 0) return []
  const options = new Set([Math.ceil(total)])
  BILLS.forEach((bill) => options.add(Math.ceil(total / bill) * bill))
  return [...options].sort((a, b) => a - b).slice(0, 4)
}

export default function PaymentModal({ isOpen, onClose, onSubmit, cartTotal, cartDiscount }) {
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [cashReceived, setCashReceived] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const total = cartTotal
  const cashReceivedNum = parseFloat(cashReceived) || 0
  const isCash = paymentMethod === 'cash'
  const change = isCash ? cashReceivedNum - total : 0
  const cashInsufficient = isCash && cashReceivedNum < total
  const quickAmounts = useMemo(() => getQuickAmounts(total), [total])

  /* Cada venta nueva empieza con el formulario limpio */
  useEffect(() => {
    if (!isOpen) return
    setPaymentMethod('cash')
    setCashReceived('')
    setCustomerName('')
    setCustomerPhone('')
    setNotes('')
    setIsProcessing(false)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !isProcessing) onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, isProcessing, onClose])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (cashInsufficient || isProcessing) return
    setIsProcessing(true)
    try {
      await onSubmit({
        method: paymentMethod,
        cashReceived: isCash ? cashReceivedNum : undefined,
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone || undefined,
        notes: notes.trim() || undefined,
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => { if (e.target === e.currentTarget && !isProcessing) onClose() }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="mx-auto max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-card-hover"
            >
              <div className="flex items-center justify-between border-b border-dark-border p-5 sm:p-6">
                <h2 id="payment-title" className="font-display text-xl font-bold text-primary-900">
                  Cobrar venta
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isProcessing}
                  className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black"
                  aria-label="Cerrar"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                {/* Total */}
                <div className="rounded-xl bg-primary-900 p-4 text-white">
                  <p className="text-sm text-neutral-300">Total a pagar</p>
                  <p className="font-display text-4xl font-bold text-accent-500">{formatPrice(total)}</p>
                  {cartDiscount > 0 && (
                    <p className="mt-1 text-sm text-neutral-300">Incluye descuento de {formatPrice(cartDiscount)}</p>
                  )}
                </div>

                {/* Método */}
                <div role="radiogroup" aria-label="Método de pago" className="grid grid-cols-2 gap-3">
                  {paymentMethods.map(({ id, label, hint, icon: Icon }) => {
                    const selected = paymentMethod === id
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setPaymentMethod(id)}
                        className={`rounded-xl border-2 px-3 py-3 text-center transition-all ${
                          selected
                            ? 'border-primary-900 bg-accent-100 text-primary-900'
                            : 'border-dark-border text-neutral-700 hover:border-neutral-400'
                        }`}
                      >
                        <Icon className="mx-auto mb-1 h-6 w-6" aria-hidden="true" />
                        <span className="block text-sm font-semibold">{label}</span>
                        <span className="block text-xs text-neutral-600">{hint}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Efectivo */}
                <AnimatePresence initial={false} mode="wait">
                  {isCash ? (
                    <motion.div
                      key="cash"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <label htmlFor="cash-received" className="label">Efectivo recibido</label>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true">$</span>
                        <input
                          id="cash-received"
                          type="number"
                          inputMode="decimal"
                          value={cashReceived}
                          onChange={(e) => setCashReceived(e.target.value)}
                          placeholder={String(Math.ceil(total))}
                          min="0"
                          step="any"
                          className="input pl-8 text-lg"
                          autoFocus
                          required
                        />
                      </div>

                      {quickAmounts.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {quickAmounts.map((value, index) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setCashReceived(String(value))}
                              className={`min-h-[40px] rounded-lg border px-3 text-sm font-medium transition-colors ${
                                cashReceivedNum === value
                                  ? 'border-primary-900 bg-primary-900 text-white'
                                  : 'border-dark-border text-neutral-700 hover:border-primary-900'
                              }`}
                            >
                              {index === 0 ? `Exacto · ${formatPrice(value)}` : formatPrice(value)}
                            </button>
                          ))}
                        </div>
                      )}

                      <div aria-live="polite" className="mt-3 min-h-[2rem]">
                        {cashReceived !== '' && (change >= 0 ? (
                          <p className="rounded-lg bg-green-600/10 px-3 py-2 text-sm font-semibold text-green-700">
                            Devolución: {formatPrice(change)}
                          </p>
                        ) : (
                          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
                            Faltan: {formatPrice(Math.abs(change))}
                          </p>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.p
                      key="online"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-start gap-2 rounded-xl border border-accent-200 bg-accent-50 p-3 text-sm text-primary-900"
                    >
                      <ExternalLink className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      Te llevaremos a Mercado Pago para completar el pago. El recibo aparecerá al volver.
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Cliente */}
                <fieldset className="space-y-3">
                  <legend className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
                    Datos del cliente (opcional)
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="customer-name" className="label">Nombre</label>
                      <input
                        id="customer-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Juan Pérez"
                        autoComplete="off"
                        className="input !py-2.5"
                      />
                    </div>
                    <div>
                      <label htmlFor="customer-phone" className="label">Teléfono</label>
                      <input
                        id="customer-phone"
                        type="tel"
                        inputMode="numeric"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value.replace(/[^0-9+\s]/g, ''))}
                        placeholder="300 123 4567"
                        autoComplete="off"
                        className="input !py-2.5"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="sale-notes" className="label">Notas</label>
                    <input
                      id="sale-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Observaciones de la venta"
                      className="input !py-2.5"
                    />
                  </div>
                </fieldset>

                <div className="flex gap-3 border-t border-dark-border pt-4">
                  <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3" disabled={isProcessing}>
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing || cashInsufficient}
                    className="btn-primary flex-[1.4] py-3"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Procesando…
                      </>
                    ) : isCash ? (
                      'Confirmar venta'
                    ) : (
                      'Ir a pagar'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}