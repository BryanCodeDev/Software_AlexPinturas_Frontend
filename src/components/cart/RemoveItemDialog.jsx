import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { AlertTriangle, X, Trash2, Loader2 } from 'lucide-react'

export default function RemoveItemDialog({ item, onCancel, onConfirm }) {
  const cancelRef = useRef(null)
  const [busy, setBusy] = useState(false)

  /* Esc cierra y el foco arranca en "Cancelar" (la opción segura) */
  useEffect(() => {
    if (!item) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel()
    }
    document.addEventListener('keydown', onKey)
    const t = setTimeout(() => cancelRef.current?.focus(), 50)
    return () => {
      document.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [item, busy, onCancel])

  const handleConfirm = async () => {
    if (busy) return
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {item && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-primary-950/50 p-4 backdrop-blur-sm"
            onClick={() => !busy && onCancel()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="remove-cart-item-title"
            aria-describedby="remove-cart-item-desc"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="surface w-full max-w-md p-6 shadow-card-hover"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={busy}
                  className="-mr-2 -mt-2 flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black"
                  aria-label="Cerrar"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <h2 id="remove-cart-item-title" className="mb-2 font-display text-xl font-bold text-primary-900">
                ¿Quitar este producto?
              </h2>

              <div className="mb-6 flex items-center gap-3 rounded-xl border border-dark-border bg-white-soft p-3">
                {item.image && (
                  <img
                    src={item.image}
                    alt=""
                    className="h-12 w-12 flex-shrink-0 rounded-lg border border-dark-border bg-white object-cover"
                  />
                )}
                <p id="remove-cart-item-desc" className="min-w-0 text-sm text-neutral-600">
                  <strong className="line-clamp-2 font-medium text-primary-900">{item.name}</strong>
                  Saldrá de tu carrito, pero puedes agregarlo de nuevo cuando quieras.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button ref={cancelRef} type="button" onClick={onCancel} disabled={busy} className="btn-secondary w-full sm:w-auto">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={busy}
                  className="btn bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600 w-full sm:w-auto"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  Quitar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}