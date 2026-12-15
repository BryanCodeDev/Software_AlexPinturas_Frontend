import { useState, useEffect } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { X, Loader2, AlertCircle, Unlock, Lock } from 'lucide-react'
import { posService } from '../../services/pos'
import { formatPrice } from '../../utils/helpers'

const OPENING_QUICK_AMOUNTS = [0, 50000, 100000, 200000]

export default function CashRegisterModal({
  isOpen,
  onClose,
  cashRegister,
  onOpened,
  onClosed,
  onCurrentChange,
}) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')

  const isClosing = !!cashRegister

  /* Cada vez que se abre, el formulario arranca limpio */
  useEffect(() => {
    if (!isOpen) return
    setError('')
    setNotes('')
    setAmount(cashRegister ? String(cashRegister.current_amount ?? 0) : '0')
  }, [isOpen, cashRegister])

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !isProcessing) onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, isProcessing, onClose])

  const initial = Number(cashRegister?.initial_amount || 0)
  const expected = Number(cashRegister?.current_amount || 0)
  const counted = parseFloat(amount) || 0
  const difference = counted - expected

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isProcessing) return
    setError('')
    setIsProcessing(true)
    try {
      const cleanNotes = notes.trim() || undefined
      if (isClosing) {
        await posService.closeCashRegister({ closingAmount: counted, notes: cleanNotes })
        onClosed()
        onCurrentChange()
      } else {
        const data = await posService.openCashRegister({ openingAmount: counted, notes: cleanNotes })
        if (data.cashRegister) onOpened(data.cashRegister)
        onCurrentChange()
      }
    } catch (err) {
      console.error('Cash register action error:', err)
      setError(err.response?.data?.error || 'No pudimos procesar la caja. Inténtalo de nuevo.')
    } finally {
      setIsProcessing(false)
    }
  }

  const Icon = isClosing ? Lock : Unlock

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
            aria-labelledby="cash-register-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="mx-auto max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-card-hover"
            >
              <div className="flex items-center justify-between border-b border-dark-border p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="icon-tile h-11 w-11" aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 id="cash-register-title" className="font-display text-xl font-bold text-primary-900">
                      {isClosing ? 'Cerrar caja' : 'Abrir caja'}
                    </h2>
                    <p className="text-sm text-neutral-600">
                      {isClosing ? 'Cuenta el efectivo y registra el cierre.' : 'Indica con cuánto efectivo empiezas el turno.'}
                    </p>
                  </div>
                </div>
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

              <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
                {error && (
                  <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    {error}
                  </div>
                )}

                {isClosing && (
                  <dl className="space-y-2 rounded-xl bg-neutral-100 p-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-neutral-600">Monto inicial</dt>
                      <dd className="font-semibold text-primary-900">{formatPrice(initial)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-neutral-600">Ventas del turno</dt>
                      <dd className="font-semibold text-primary-900">{formatPrice(expected - initial)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-neutral-300 pt-2">
                      <dt className="font-medium text-primary-900">Debería haber en caja</dt>
                      <dd className="font-display text-lg font-bold text-primary-900">{formatPrice(expected)}</dd>
                    </div>
                  </dl>
                )}

                <div>
                  <label htmlFor="cash-amount" className="label">
                    {isClosing ? 'Efectivo contado (monto de cierre)' : 'Monto inicial'}
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true">$</span>
                    <input
                      id="cash-amount"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      onFocus={(e) => e.target.select()}
                      placeholder="0"
                      className="input pl-8 text-lg"
                      required
                      autoFocus
                    />
                  </div>

                  {!isClosing && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {OPENING_QUICK_AMOUNTS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setAmount(String(value))}
                          className={`min-h-[36px] rounded-lg border px-3 text-sm font-medium transition-colors ${
                            counted === value
                              ? 'border-primary-900 bg-primary-900 text-white'
                              : 'border-dark-border text-neutral-700 hover:border-primary-900'
                          }`}
                        >
                          {value === 0 ? 'Sin base' : formatPrice(value)}
                        </button>
                      ))}
                    </div>
                  )}

                  {isClosing && (
                    <p
                      aria-live="polite"
                      className={`mt-2 text-sm font-medium ${
                        difference === 0 ? 'text-green-700' : difference > 0 ? 'text-accent-700' : 'text-red-600'
                      }`}
                    >
                      {difference === 0
                        ? 'La caja cuadra exacto'
                        : difference > 0
                          ? `Sobrante: ${formatPrice(difference)}`
                          : `Faltante: ${formatPrice(Math.abs(difference))}`}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="cash-notes" className="label">Notas (opcional)</label>
                  <input
                    id="cash-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={isClosing ? 'Ej: diferencia por vuelto pendiente' : 'Ej: turno de la mañana'}
                    className="input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`${isClosing ? 'btn-dark' : 'btn-primary'} w-full py-3`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      {isClosing ? 'Cerrando…' : 'Abriendo…'}
                    </>
                  ) : isClosing ? (
                    'Cerrar caja'
                  ) : (
                    'Abrir caja'
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}