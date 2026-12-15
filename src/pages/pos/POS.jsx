import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import {
  ShoppingCart, BarChart3, LogOut, User, Loader2,
} from 'lucide-react'
import { posService } from '../../services/pos'
import { formatPrice } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'
import { debounce } from '../../utils/helpers'
import toast, { Toaster } from 'react-hot-toast'
import CashRegisterModal from '../../components/pos/CashRegisterModal'
import ProductSearch from '../../components/pos/ProductSearch'
import ProductGrid from '../../components/pos/ProductGrid'
import Cart from '../../components/pos/Cart'
import PaymentModal from '../../components/pos/PaymentModal'
import ReceiptView from '../../components/pos/Receipt'
import PosReports from '../../components/pos/PosReports'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const EMPTY_CART = []

const viewMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.25 },
}

export default function POS() {
  const { user, logout } = useAuth()
  const [cashRegister, setCashRegister] = useState(null)
  const [cashRegisterLoading, setCashRegisterLoading] = useState(true)
  const [showCashRegisterModal, setShowCashRegisterModal] = useState(false)

  const [cart, setCart] = useState(EMPTY_CART)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchPagination, setSearchPagination] = useState({ page: 1, totalPages: 1 })
  /* Evita que una respuesta lenta pise a una búsqueda más reciente */
  const searchSeq = useRef(0)

  const [showPayment, setShowPayment] = useState(false)
  const [processingSale, setProcessingSale] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [receiptData, setReceiptData] = useState(null)
  const [showReports, setShowReports] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    loadCurrentCashRegister()
    const params = new URLSearchParams(location.search)
    const paymentSuccessOrder = params.get('paymentSuccess')
    if (paymentSuccessOrder) {
      navigate('/admin/caja', { replace: true })
      fetchReceiptForSuccess(paymentSuccessOrder)
    }
  }, [])

  useEffect(() => {
    if (!cashRegisterLoading && !cashRegister && !showReceipt) {
      setShowCashRegisterModal(true)
    }
  }, [cashRegisterLoading, cashRegister, showReceipt])

  /* ───────── Búsqueda ───────── */

  const handleSearch = useCallback(async (query, page = 1) => {
    if (!query) {
      searchSeq.current += 1
      setSearchResults([])
      setSearchPagination({ page: 1, totalPages: 1 })
      setSearchLoading(false)
      return
    }
    const seq = ++searchSeq.current
    setSearchLoading(true)
    try {
      const data = await posService.searchProducts(query, page)
      if (seq !== searchSeq.current) return
      setSearchResults(data.products || [])
      setSearchPagination({
        page: data.pagination?.page || page,
        totalPages: data.pagination?.totalPages || 1,
      })
    } catch (error) {
      if (seq !== searchSeq.current) return
      console.error('Search error:', error)
      toast.error('No pudimos buscar los productos', { id: 'search-error' })
    } finally {
      if (seq === searchSeq.current) setSearchLoading(false)
    }
  }, [])

  const debouncedSearch = useMemo(
    () => debounce((q) => handleSearch(q, 1), 300),
    [handleSearch]
  )

  const handleBarcode = useCallback(async (barcode) => {
    const seq = ++searchSeq.current
    try {
      const data = await posService.getProductByBarcode(barcode)
      if (seq !== searchSeq.current) return
      setSearchResults([data.product])
      setSearchPagination({ page: 1, totalPages: 1 })
    } catch (error) {
      if (seq !== searchSeq.current) return
      if (error.response?.status === 404) {
        toast.error('No encontramos un producto con ese código', { id: 'barcode-error' })
      } else {
        console.error('Barcode error:', error)
        toast.error('No pudimos leer el código de barras', { id: 'barcode-error' })
      }
    }
  }, [])

  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchQuery(value)
    const trimmed = value.trim()
    if (trimmed.length >= 2) {
      debouncedSearch(trimmed)
    } else {
      searchSeq.current += 1
      setSearchResults([])
      setSearchLoading(false)
    }
  }

  const handleBarcodeSubmit = (barcode) => {
    setSearchQuery(barcode)
    handleBarcode(barcode)
  }

  /* ───────── Carrito ───────── */

  const addToCart = (product) => {
    const hasStockInfo = Number.isFinite(product.stock)
    if (hasStockInfo && product.stock <= 0) {
      toast.error('Producto agotado', { id: 'stock' })
      return
    }
    const existing = cart.find((item) => item.id === product.id)
    if (existing && hasStockInfo && existing.quantity >= product.stock) {
      toast.error(`Solo hay ${product.stock} unidades disponibles`, { id: 'stock' })
      return
    }
    setCart((prev) => {
      const found = prev.find((item) => item.id === product.id)
      if (found) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const updateQuantity = (productId, quantity) => {
    const target = cart.find((item) => item.id === productId)
    let next = Math.max(1, quantity)
    if (target && Number.isFinite(target.stock) && next > target.stock) {
      toast.error(`Solo hay ${target.stock} unidades disponibles`, { id: 'stock' })
      next = target.stock
    }
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity: next } : item))
    )
  }

  const removeItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId))
  }

  const clearCart = () => {
    setCart(EMPTY_CART)
  }

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }, [cart])

  const cartSubtotal = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + ((item.originalPrice && item.originalPrice > item.price)
        ? item.originalPrice * item.quantity
        : item.price * item.quantity),
      0
    )
  }, [cart])

  const cartDiscount = useMemo(() => cartSubtotal - cartTotal, [cartSubtotal, cartTotal])
  const cartUnits = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])

  /* ───────── Cobro ───────── */

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Agrega productos al carrito', { id: 'empty-cart' })
      return
    }
    setShowPayment(true)
  }

  const handlePaymentSubmit = async (paymentData) => {
    setShowPayment(false)
    setProcessingSale(true)
    try {
      const items = cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        sku: item.sku,
      }))

      const saleData = {
        items,
        paymentMethod: paymentData.method,
        cashReceived: paymentData.method === 'cash' ? paymentData.cashReceived : undefined,
        notes: paymentData.notes || undefined,
        customerName: paymentData.customerName || undefined,
        customerPhone: paymentData.customerPhone || undefined,
      }

      const data = await posService.createSale(saleData)

      if (paymentData.method === 'mercadopago') {
        window.location.href = data.mercadoPago.redirectUrl
        return
      }

      const receipt = await posService.getReceipt(data.order.id)
      setReceiptData(receipt)
      setShowReceipt(true)
      clearCart()
      toast.success('Venta completada')
    } catch (error) {
      console.error('Sale error:', error)
      if (error.response?.data?.error) {
        toast.error(error.response.data.error)
      } else {
        toast.error('No pudimos procesar la venta. Intenta de nuevo.')
      }
    } finally {
      setProcessingSale(false)
    }
  }

  const fetchReceiptForSuccess = async (orderId) => {
    try {
      const receipt = await posService.getReceipt(orderId)
      setReceiptData(receipt)
      setShowReceipt(true)
      toast.success('Pago procesado correctamente')
    } catch (error) {
      console.error('Fetch receipt error:', error)
      toast.error('No pudimos cargar el recibo')
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleNewSale = () => {
    setShowReceipt(false)
    setReceiptData(null)
    setCart(EMPTY_CART)
  }

  const handleLogout = async () => {
    await logout()
    window.location.href = '/login'
  }

  /* ───────── Caja ───────── */

  const handleCashRegisterOpened = (register) => {
    setCashRegister(register)
    setShowCashRegisterModal(false)
  }

  const handleCashRegisterClosed = () => {
    setCashRegister(null)
    setShowCashRegisterModal(false)
  }

  const openCashRegisterModal = () => setShowCashRegisterModal(true)

  const loadCurrentCashRegister = async () => {
    setCashRegisterLoading(true)
    try {
      const data = await posService.getCurrentCashRegister()
      setCashRegister(data.cashRegister || null)
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error('Load cash register error:', error)
        toast.error('No pudimos cargar la caja')
      }
      setCashRegister(null)
    } finally {
      setCashRegisterLoading(false)
    }
  }

  const toggleReports = () => {
    setShowReports((prev) => !prev)
  }

  const showMobileBar = !showReports && !showReceipt && cart.length > 0

  return (
    <MotionConfig reducedMotion="user">
      <Toaster position="top-right" />

      {cashRegisterLoading ? (
        <div className="flex items-center justify-center py-24" role="status" aria-live="polite">
          <div className="text-center">
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary-900" aria-hidden="true" />
            <p className="font-medium text-neutral-700">Cargando caja…</p>
          </div>
        </div>
      ) : (
        <div className="flex h-[calc(100vh-72px-80px)] flex-col bg-cream">
          {/* Barra superior del POS */}
          <header className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-dark-border bg-white px-3 py-2.5 sm:px-4 print:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-900 text-accent-500" aria-hidden="true">
                <ShoppingCart className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-bold leading-tight text-black sm:text-xl">Punto de venta</h1>
                <p className="hidden truncate text-xs text-neutral-600 sm:block">{COMPANY}</p>
              </div>
            </div>

            <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="hidden items-center gap-2 pr-1 text-sm text-neutral-600 md:flex">
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[160px] truncate">{user?.first_name} {user?.last_name}</span>
                <span className="text-neutral-300" aria-hidden="true">·</span>
                <span className="font-medium capitalize">{user?.role}</span>
              </div>

              {user?.role === 'admin' && (
                <button
                  type="button"
                  onClick={toggleReports}
                  aria-pressed={showReports}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ${
                    showReports
                      ? 'bg-primary-900 text-white'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {showReports ? <ShoppingCart className="h-4 w-4" aria-hidden="true" /> : <BarChart3 className="h-4 w-4" aria-hidden="true" />}
                  <span className="hidden sm:inline">{showReports ? 'Volver a ventas' : 'Reportes'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={openCashRegisterModal}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-dark-border px-3 text-sm font-medium text-neutral-800 transition-colors hover:border-primary-900"
                aria-label={cashRegister ? `Caja abierta: ${formatPrice(cashRegister.current_amount)}` : 'Caja cerrada. Abrir caja'}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${cashRegister ? 'bg-green-500' : 'bg-red-500'}`}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">
                  {cashRegister ? formatPrice(cashRegister.current_amount) : 'Caja cerrada'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Contenido principal */}
          <AnimatePresence mode="wait">
            {showReports ? (
              <motion.div key="reports" {...viewMotion} className="flex-1 overflow-y-auto">
                <PosReports />
              </motion.div>
            ) : showReceipt && receiptData ? (
              <motion.div key="receipt" {...viewMotion} className="flex-1 overflow-y-auto">
                <ReceiptView
                  receipt={receiptData}
                  onNewSale={handleNewSale}
                  onPrint={handlePrint}
                />
              </motion.div>
            ) : (
              <motion.div key="main" {...viewMotion} className="flex-1 overflow-y-auto">
                <div className={`container-custom py-4 sm:py-6 ${showMobileBar ? 'pb-28 xl:pb-6' : ''}`}>
                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
                    {/* Izquierda: búsqueda y productos */}
                    <div className="space-y-4 xl:col-span-2">
                      <ProductSearch
                        searchQuery={searchQuery}
                        onSearchChange={handleSearchChange}
                        onBarcodeSubmit={handleBarcodeSubmit}
                        onAddProduct={addToCart}
                        searchResults={searchResults}
                        searchLoading={searchLoading}
                        searchPagination={searchPagination}
                        onPageChange={(page) => handleSearch(searchQuery.trim(), page)}
                      />

                      <ProductGrid
                        products={searchResults}
                        loading={searchLoading}
                        onAddProduct={addToCart}
                        cart={cart}
                      />
                    </div>

                    {/* Derecha: carrito */}
                    <div className="xl:col-span-2">
                      <Cart
                        cart={cart}
                        cartTotal={cartTotal}
                        cartSubtotal={cartSubtotal}
                        cartDiscount={cartDiscount}
                        updateQuantity={updateQuantity}
                        removeItem={removeItem}
                        clearCart={clearCart}
                        onCheckout={handleCheckout}
                        itemCount={cart.length}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Barra de cobro rápida: solo en pantallas donde el carrito queda abajo */}
      <AnimatePresence>
        {showMobileBar && !cashRegisterLoading && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-dark-border bg-white px-4 pt-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] xl:hidden print:hidden"
          >
            <div className="mx-auto flex max-w-xl items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-neutral-600">
                  {cartUnits} {cartUnits === 1 ? 'unidad' : 'unidades'}
                  {cartDiscount > 0 && <span className="ml-1 font-medium text-green-700">· ahorras {formatPrice(cartDiscount)}</span>}
                </p>
                <p className="truncate font-display text-xl font-bold text-primary-900">{formatPrice(cartTotal)}</p>
              </div>
              <button type="button" onClick={handleCheckout} className="btn-primary flex-shrink-0 px-6">
                Cobrar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Procesando venta */}
      <AnimatePresence>
        {processingSale && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-white/75 backdrop-blur-sm print:hidden"
            role="status"
            aria-live="assertive"
          >
            <div className="surface flex items-center gap-3 px-6 py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary-900" aria-hidden="true" />
              <p className="font-medium text-primary-900">Procesando venta…</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CashRegisterModal
        isOpen={showCashRegisterModal}
        onClose={() => setShowCashRegisterModal(false)}
        cashRegister={cashRegister}
        onOpened={handleCashRegisterOpened}
        onClosed={handleCashRegisterClosed}
        onCurrentChange={loadCurrentCashRegister}
      />

      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        onSubmit={handlePaymentSubmit}
        cartTotal={cartTotal}
        cartDiscount={cartDiscount}
      />
    </MotionConfig>
  )
}