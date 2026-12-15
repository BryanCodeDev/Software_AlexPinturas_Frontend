import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ShoppingCart, Zap, MessageSquare, Star, ChevronRight } from 'lucide-react'
import { formatPrice, calculateDiscount, hasDiscount, getStockStatus, getWhatsAppUrl } from '../../utils/helpers'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useState } from 'react'

export default function ProductCard({ product, variant = 'default' }) {
  const { addItem } = useCart()
  const { toggleItem, isInWishlist } = useWishlist()
  const [hovered, setHovered] = useState(false)
  const [adding, setAdding] = useState(false)

  const onSale = hasDiscount(product)
  const discount = product.discount || (onSale
    ? calculateDiscount(product.originalPrice, product.price)
    : 0)

  const stockStatus = getStockStatus(product.stock)
  const imageIndex = hovered && product.images && product.images.length > 1 ? 1 : 0
  const image = product.images?.[imageIndex]?.url || product.mainImage || '/assets/images/producto1.webp'

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setAdding(true)
    addItem(product, 1)
    setTimeout(() => setAdding(false), 300)
  }

  const handleBuyNow = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
    window.location.href = '/checkout'
  }

  const handleWhatsApp = (e) => {
    e.preventDefault()
    e.stopPropagation()
    window.open(getWhatsAppUrl(product), '_blank')
  }

  const badges = []
  if (product.onSale || discount > 0) badges.push({ label: `${discount}% OFF`, class: 'badge-sale' })
  if (product.isNew) badges.push({ label: 'NUEVO', class: 'badge-new' })
  if (product.featured) badges.push({ label: 'DESTACADO', class: 'badge-gold' })
  if (product.stock > 0 && product.stock <= 5) badges.push({ label: `Últimos ${product.stock}`, class: 'badge-stock' })

  const isFeatured = variant === 'featured'
  const cardHeight = isFeatured ? 'aspect-[4/3]' : 'aspect-square'
  const cardPadding = isFeatured ? 'p-6' : 'p-4'
  const cardGap = isFeatured ? 'space-y-4' : 'space-y-3'
  const priceSize = isFeatured ? 'text-2xl' : 'text-xl'
  const titleSize = isFeatured ? 'text-lg' : 'text-base'

  return (
    <article
      className={`group relative rounded-2xl border border-charcoal-50 bg-white shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-300 overflow-hidden`}
      role="article"
      aria-labelledby={`product-${product.id}-title`}
    >
      <div className="relative overflow-hidden">
        <motion.img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/10 via-transparent to-transparent pointer-events-none" />

        {badges.length > 0 && (
          <motion.div
            className="absolute top-4 left-4 flex flex-col gap-2 z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {badges.map((badge, idx) => (
              <span
                key={idx}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${
                  badge.class === 'badge-sale'
                    ? 'bg-red-50 text-red-700 border border-red-100'
                    : badge.class === 'badge-new'
                      ? 'bg-green-50 text-green-700 border border-green-100'
                      : badge.class === 'badge-gold'
                        ? 'bg-[#FFFDE5] text-[#CC9D00] border border-[#F2CB33]'
                        : 'bg-charcoal-50 text-charcoal-700 border border-charcoal-100'
                }`}
              >
                {badge.label}
              </span>
            ))}
          </motion.div>
        )}

        <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 z-20">
          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock <= 0}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
              adding || product.stock <= 0
                ? 'bg-charcoal-200 text-charcoal-400'
                : 'bg-[#CC9D00] text-white hover:bg-[#B88A00] shadow-[#CC9D00]/30'
            }`}
            aria-label={`Agregar ${product.name} al carrito`}
          >
            {adding ? (
              <motion.svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M12 2a10 10 0 0 1 10 10A10 10 0 0 1 12 22 10 10 0 0 1 2 12 10 10 0 0 1 12 2" /></motion.svg>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Agregar
              </>
            )}
          </button>
          <button
            onClick={handleBuyNow}
            disabled={product.stock <= 0}
            className={`rounded-xl p-3 text-sm font-semibold shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
              product.stock <= 0
                ? 'bg-charcoal-100 text-charcoal-400 border border-charcoal-200'
                : 'bg-white text-charcoal-900 border border-charcoal-100 hover:bg-charcoal-50 hover:border-charcoal-300'
            }`}
            aria-label={`Comprar ${product.name} ahora`}
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            onClick={handleWhatsApp}
            className={`rounded-xl p-3 text-sm font-semibold shadow-md transition-all duration-200 ${product.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label={`Comprar ${product.name} por WhatsApp`}
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleItem(product) }}
          className={`absolute top-4 right-4 p-2.5 rounded-lg shadow-sm transition-all duration-300 z-20 ${
            isInWishlist(product.id)
              ? 'bg-red-50 text-red-500 border border-red-200'
              : 'bg-white/90 text-primary-900 border border-charcoal-100 hover:bg-primary-900 hover:text-white'
          }`}
          aria-label={isInWishlist(product.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          aria-pressed={isInWishlist(product.id)}
        >
          <motion.span
            animate={{ scale: isInWishlist(product.id) ? 1.2 : 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <svg className="w-5 h-5" fill={isInWishlist(product.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
          </motion.span>
        </button>
      </div>

      <div className={`${cardPadding} ${cardGap}`}>
        <div className="flex items-center gap-2 text-[10px] text-primary-500 font-medium uppercase tracking-wider">
          <span className="px-2 py-0.5 rounded bg-charcoal-50 text-charcoal-700 font-medium">{product.category}</span>
          {product.brand && <span className="flex items-center gap-1 text-charcoal-400">&middot; <span>{product.brand}</span></span>}
        </div>

        <Link to={`/producto/${product.slug}`} className="block">
          <h3 id={`product-${product.id}-title`} className={`font-display font-bold ${titleSize} text-charcoal-900 line-clamp-2 leading-snug group-hover:text-charcoal-600 transition-colors`}>
            {product.name}
          </h3>
        </Link>

        {product.rating && (
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-[#FFC400] text-[#FFC400]" aria-hidden="true" />
            <span className="text-xs font-medium text-charcoal-900">{product.rating.toFixed(1)}</span>
            <span className="text-[10px] text-primary-500">({product.reviewCount || 0})</span>
          </div>
        )}

        <div className="flex items-baseline gap-2">
          <span className={`font-display font-bold ${priceSize} text-charcoal-900`}>{formatPrice(product.price)}</span>
          {onSale && (
            <span className="text-primary-600 line-through text-xs">{formatPrice(product.originalPrice)}</span>
          )}
          {onSale && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-red-600 text-[10px] font-bold border border-red-100">
              {discount}% OFF
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-medium rounded px-2 py-0.5 ${
            stockStatus.class
          }`}>{stockStatus.label}</span>
        </div>

        <div className="flex gap-2">
          <Link
            to={`/producto/${product.slug}`}
            className="flex-1 rounded-xl border border-charcoal-100 bg-white px-4 py-3 text-center text-sm font-medium text-primary-900 transition-all hover:border-charcoal-300 hover:bg-charcoal-50 flex items-center justify-center gap-1.5"
          >
            Ver detalle <ChevronRight className="w-3 h-3" />
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock <= 0}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
              adding || product.stock <= 0
                ? 'bg-charcoal-200 text-charcoal-400'
                : 'bg-[#CC9D00] text-white hover:bg-[#B88A00] shadow-[#CC9D00]/30'
            }`}
            aria-label={`Agregar ${product.name} al carrito`}
          >
            {adding ? (
              <motion.svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M12 2a10 10 0 0 1 10 10A10 10 0 0 1 12 22 10 10 0 0 1 2 12 10 10 0 0 1 12 2" /></motion.svg>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Agregar
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
