import { motion, MotionConfig } from 'framer-motion'
import { Printer, Plus, Package, CheckCircle2 } from 'lucide-react'
import { formatPrice, formatDateTime } from '../../utils/helpers'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'

const PAYMENT_LABELS = {
  cash: 'Efectivo',
  mercadopago: 'Mercado Pago',
  wompi: 'Wompi',
  card: 'Tarjeta',
  transfer: 'Transferencia',
}

/*
 * Al imprimir solo debe salir el recibo (sin navbar, footer ni botones).
 * Se resuelve aquí mismo para no tocar index.css.
 */
const printStyles = `
@media print {
  @page { margin: 10mm; }
  body * { visibility: hidden !important; }
  #receipt-to-print, #receipt-to-print * { visibility: visible !important; }
  #receipt-to-print {
    position: absolute; left: 0; top: 0; width: 100%;
    box-shadow: none !important; border: none !important; border-radius: 0 !important;
  }
}
`

export default function ReceiptView({ receipt, onNewSale, onPrint }) {
  if (!receipt) return null

  const { business, order, items = [], invoice } = receipt
  const paymentLabel = PAYMENT_LABELS[order?.paymentMethod] || order?.paymentMethod
  const change = order?.change ?? ((order?.cashReceived ?? 0) - (order?.total ?? 0))
  const showCash = order?.cashReceived !== null && order?.cashReceived !== undefined

  return (
    <MotionConfig reducedMotion="user">
      <style>{printStyles}</style>

      <div className="container-custom py-6 sm:py-8">
        <div className="mx-auto max-w-3xl">
          {/* Confirmación + acciones (no se imprimen) */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-600/10 text-green-700" aria-hidden="true">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-primary-900">Venta completada</h2>
                <p className="text-sm text-neutral-600">Imprime el recibo o inicia una nueva venta.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={onPrint} className="btn-secondary flex-1 sm:flex-none">
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir
              </button>
              <button type="button" onClick={onNewSale} className="btn-primary flex-1 sm:flex-none">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nueva venta
              </button>
            </div>
          </motion.div>

          <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="surface overflow-hidden"
            id="receipt-to-print"
            aria-label="Recibo de venta"
          >
            <header className="bg-primary-900 p-6 text-white sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h1 className="mb-1 font-display text-2xl font-bold">{business?.name || COMPANY}</h1>
                  {business?.website && <p className="text-sm text-neutral-300">{business.website}</p>}
                  {business?.phone && <p className="text-sm text-neutral-300">Tel: {business.phone}</p>}
                  <span className="mt-3 block h-1 w-12 rounded-full bg-accent-500" aria-hidden="true" />
                </div>
                <div className="text-sm text-neutral-300 sm:text-right">
                  <p>{formatDateTime(order?.createdAt)}</p>
                  <p className="mt-1 font-semibold text-white">Recibo #{order?.orderNumber || order?.id}</p>
                  {paymentLabel && <p className="mt-1">Pago: {paymentLabel}</p>}
                </div>
              </div>
            </header>

            {order?.customerName && (
              <div className="border-b border-dark-border p-5 sm:p-6">
                <h3 className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">Cliente</h3>
                <p className="font-semibold text-primary-900">{order.customerName}</p>
                {order.customerDocumentType && order.customerDocumentNumber && (
                  <p className="text-sm text-neutral-600">
                    {order.customerDocumentType} {order.customerDocumentNumber}
                  </p>
                )}
              </div>
            )}

            <ul className="divide-y divide-dark-border border-b border-dark-border px-5 sm:px-6">
              {items.map((item, index) => (
                <motion.li
                  key={`${item.productId}-${index}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 10) * 0.04 }}
                  className="flex items-center gap-4 py-4"
                >
                  <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 print:hidden">
                    {item.image ? (
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Package className="h-6 w-6 text-neutral-400" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-primary-900">{item.productName}</p>
                    {item.sku && <p className="text-xs text-neutral-500">SKU: {item.sku}</p>}
                    <p className="text-xs text-neutral-600">
                      {item.quantity} × {item.unitPrice ? formatPrice(item.unitPrice) : '—'}
                    </p>
                  </div>
                  <p className="whitespace-nowrap font-semibold text-primary-900">{formatPrice(item.subtotal)}</p>
                </motion.li>
              ))}
            </ul>

            <dl className="space-y-2 p-5 sm:p-6">
              <div className="flex justify-between text-sm">
                <dt className="text-neutral-600">Subtotal</dt>
                <dd className="text-neutral-800">{formatPrice(order.subtotal)}</dd>
              </div>

              {order.discount > 0 && (
                <div className="flex justify-between text-sm font-medium text-green-700">
                  <dt>Descuento</dt>
                  <dd>-{formatPrice(order.discount)}</dd>
                </div>
              )}

              {order.shippingCost > 0 && (
                <div className="flex justify-between text-sm">
                  <dt className="text-neutral-600">Envío</dt>
                  <dd className="text-neutral-800">{formatPrice(order.shippingCost)}</dd>
                </div>
              )}

              {showCash && (
                <>
                  <div className="flex justify-between text-sm">
                    <dt className="text-neutral-600">Efectivo recibido</dt>
                    <dd className="text-neutral-800">{formatPrice(order.cashReceived)}</dd>
                  </div>
                  <div className="flex justify-between text-sm">
                    <dt className="text-neutral-600">Cambio</dt>
                    <dd className="text-neutral-800">{formatPrice(change)}</dd>
                  </div>
                </>
              )}

              <div className="flex items-baseline justify-between border-t border-dark-border pt-3">
                <dt className="font-semibold text-primary-900">TOTAL</dt>
                <dd className="font-display text-3xl font-bold text-primary-900">{formatPrice(order.total)}</dd>
              </div>
            </dl>

            {invoice && (
              <section className="border-t border-dark-border bg-neutral-100/60 p-5 sm:p-6" aria-label="Factura electrónica">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">Factura electrónica</h3>
                <p className="text-sm text-primary-900">
                  <span className="text-neutral-600">Número:</span> {invoice.invoiceNumber || invoice.id}
                </p>
                {invoice.invoiceId && (
                  <p className="text-sm text-primary-900">
                    <span className="text-neutral-600">ID factura:</span> {invoice.invoiceId}
                  </p>
                )}
                {invoice.cufe && (
                  <p className="break-all text-sm text-primary-900">
                    <span className="text-neutral-600">CUFE:</span> {invoice.cufe}
                  </p>
                )}
                {invoice.pdfUrl && (
                  <a
                    href={invoice.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-medium text-primary-900 underline decoration-accent-500 decoration-2 underline-offset-4 print:hidden"
                  >
                    Ver factura en PDF
                  </a>
                )}
                {invoice.errorMessage && (
                  <p className="mt-2 text-sm text-red-600">
                    <span className="font-medium">Nota:</span> {invoice.errorMessage}
                  </p>
                )}
              </section>
            )}

            <footer className="border-t border-dark-border bg-neutral-100/60 py-5 text-center">
              <p className="text-sm font-medium text-primary-900">¡Gracias por su compra!</p>
              <p className="mt-1 text-xs text-neutral-600">Gracias por confiar en {business?.name || COMPANY}</p>
            </footer>
          </motion.article>
        </div>
      </div>
    </MotionConfig>
  )
}