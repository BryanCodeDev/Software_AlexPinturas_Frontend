import { motion, MotionConfig } from 'framer-motion'
import { ShoppingCart, Plus, Check, Ban } from 'lucide-react'
import { formatPrice, calculateDiscount, getStockStatus, getProductImage } from '../../utils/helpers'

const gridClass = 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4'

export default function ProductGrid({ products, loading, onAddProduct, cart = [] }) {
  if (loading) {
    return (
      <div className={gridClass} aria-busy="true" aria-label="Buscando productos">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="skeleton h-52 rounded-xl" />
        ))}
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 bg-white py-12 text-center">
        <div className="icon-tile mx-auto mb-4 h-14 w-14" aria-hidden="true">
          <ShoppingCart className="h-6 w-6" />
        </div>
        <p className="font-medium text-primary-900">Busca un producto para empezar</p>
        <p className="mt-1 text-sm text-neutral-600">Por nombre, categoría o escaneando el código de barras.</p>
      </div>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <ul className={gridClass}>
        {products.map((product, index) => {
          const outOfStock = product.stock <= 0
          const cartItem = cart.find((item) => item.id === product.id)
          const cartQuantity = cartItem ? cartItem.quantity : 0
          const isMaxInCart = Number.isFinite(product.stock) && cartQuantity >= product.stock
          const blocked = outOfStock || isMaxInCart
          const stockStatus = getStockStatus(product.stock)
          const discount = calculateDiscount(product.originalPrice, product.price)
          const onSale = product.originalPrice > 0 && product.price < product.originalPrice

          return (
            <motion.li
              key={product.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index, 12) * 0.03 }}
            >
              <button
                type="button"
                onClick={() => onAddProduct(product)}
                disabled={blocked}
                aria-label={
                  outOfStock
                    ? `${product.name}: sin stock`
                    : isMaxInCart
                      ? `${product.name}: cantidad máxima en el carrito`
                      : `Agregar ${product.name} al carrito`
                }
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-xl border bg-white text-left transition-all duration-200 ${
                  blocked
                    ? 'cursor-not-allowed border-dark-border opacity-60'
                    : 'border-dark-border hover:border-accent-500 hover:shadow-card-hover active:scale-[0.98]'
                } ${cartQuantity > 0 ? 'ring-2 ring-accent-500/60' : ''}`}
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-neutral-100">
                  <img
                    src={getProductImage(product)}
                    alt=""
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 group-enabled:group-hover:scale-105 ${outOfStock ? 'grayscale' : ''}`}
                  />
                  {discount > 0 && (
                    <span className="absolute left-2 top-2 rounded-full bg-accent-500 px-2 py-0.5 text-xs font-bold text-primary-900">
                      -{discount}%
                    </span>
                  )}
                  {cartQuantity > 0 && (
                    <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-primary-900 px-2 py-0.5 text-xs font-semibold text-accent-500">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      {cartQuantity} en carrito
                    </span>
                  )}
                  {outOfStock && (
                    <span className="absolute inset-0 flex items-center justify-center bg-white/50">
                      <span className="rounded-full bg-primary-900 px-3 py-1 text-xs font-semibold text-white">Agotado</span>
                    </span>
                  )}
                </span>

                <span className="flex flex-1 flex-col gap-1.5 p-3">
                  <span className="line-clamp-2 h-10 text-sm font-medium leading-snug text-primary-900">{product.name}</span>

                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-lg font-bold text-primary-900">{formatPrice(product.price)}</span>
                    {onSale && (
                      <span className="text-xs text-neutral-400 line-through">{formatPrice(product.originalPrice)}</span>
                    )}
                  </span>

                  <span className="mt-auto flex items-center justify-between gap-2">
                    <span className={`text-xs font-medium ${stockStatus.available ? 'text-green-700' : 'text-red-600'}`}>
                      {isMaxInCart && !outOfStock ? 'Máx. en carrito' : stockStatus.label}
                    </span>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                        blocked ? 'bg-neutral-100 text-neutral-400' : 'bg-primary-900 text-accent-500 group-hover:bg-accent-500 group-hover:text-primary-900'
                      }`}
                      aria-hidden="true"
                    >
                      {blocked ? <Ban className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </span>
                </span>
              </button>
            </motion.li>
          )
        })}
      </ul>
    </MotionConfig>
  )
}