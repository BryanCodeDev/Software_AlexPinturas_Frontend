import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Zap, MessageCircle, Star, Heart, Check, Loader2 } from 'lucide-react'
import { formatPrice, calculateDiscount, hasDiscount, getStockStatus, getWhatsAppUrl } from '../../utils/helpers'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'

const FALLBACK_IMAGE = '/assets/images/producto1.webp'

export default function ProductCard({ product, variant = 'default' }) {
  const { addItem } = useCart()
  const { toggleItem, isInWishlist } = useWishlist()
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  const [status, setStatus] = useState('idle') // idle | adding | added

  const featured = variant === 'featured'
  const onSale = hasDiscount(product)
  const discount = product.discount || (onSale ? calculateDiscount(product.originalPrice, product.price) : 0)
  const stockStatus = getStockStatus(product.stock)
  const outOfStock = product.stock <= 0
  const lowStock = product.stock > 0 && product.stock <= 5
  const wished = isInWishlist(product.id)
  const rating = Number(product.rating) || 0

  const hasSecondImage = (product.images?.length || 0) > 1
  const image = product.images?.[hovered && hasSecondImage ? 1 : 0]?.url || product.mainImage || FALLBACK_IMAGE

  const stop = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleAddToCart = async (e) => {
    stop(e)
    if (outOfStock || status === 'adding') return
    setStatus('adding')
    try {
      await addItem(product, 1)
      setStatus('added')
      setTimeout(() => setStatus('idle'), 1500)
    } catch {
      setStatus('idle')
    }
  }

  const handleBuyNow = async (e) => {
    stop(e)
    if (outOfStock) return
    try {
      await addItem(product, 1)
      navigate('/checkout')
    } catch {
      /* el contexto del carrito ya informa el error */
    }
  }

  const handleWhatsApp = (e) => {
    stop(e)
    window.open(getWhatsAppUrl(product), '_blank', 'noopener,noreferrer')
  }

  const badges = []
  if (discount > 0) badges.push({ label: `-${discount}%`, className: 'badge-sale' })
  else if (product.onSale) badges.push({ label: 'OFERTA', className: 'badge-sale' })
  if (product.isNew) badges.push({ label: 'NUEVO', className: 'badge-new' })
  if (product.featured) badges.push({ label: 'DESTACADO', className: 'badge-yellow' })
  if (lowStock) badges.push({ label: `Últimos ${product.stock}`, className: 'badge-stock' })
  const visibleBadges = badges.slice(0, 3)

  const addIcon =
    status === 'adding' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
    : status === 'added' ? <Check className="h-4 w-4" aria-hidden="true" />
    : <ShoppingCart className="h-4 w-4" aria-hidden="true" />
  const addLabel = status === 'added' ? 'Agregado' : 'Agregar'

  const stockClass = outOfStock || !stockStatus.available ? 'text-red-600' : lowStock ? 'text-accent-700' : 'text-green-700'
  const stockDot = outOfStock || !stockStatus.available ? 'bg-red-500' : lowStock ? 'bg-accent-500' : 'bg-green-600'

  return (
    <article
      className="card group relative"
      aria-labelledby={`product-${product.id}-title`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`card-image ${featured ? 'aspect-[4/3]' : 'aspect-square'}`}>
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${outOfStock ? 'opacity-60 grayscale' : ''}`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-900/15 via-transparent to-transparent" />

        {visibleBadges.length > 0 && (
          <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
            {visibleBadges.map((badge) => (
              <span key={badge.label} className={badge.className}>{badge.label}</span>
            ))}
          </div>
        )}

        {outOfStock && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <span className="rounded-full bg-primary-900 px-4 py-1.5 text-sm font-semibold text-white">Agotado</span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => { stop(e); toggleItem(product) }}
          className={`absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full shadow-card transition-colors duration-300 ${
            wished ? 'bg-primary-900 text-accent-500' : 'bg-white/90 text-primary-900 hover:bg-white hover:text-red-500'
          }`}
          aria-label={wished ? `Quitar ${product.name} de favoritos` : `Agregar ${product.name} a favoritos`}
          aria-pressed={wished}
        >
          <motion.span
            animate={{ scale: wished ? [1, 1.3, 1] : 1 }}
            transition={{ duration: 0.35 }}
            className="flex"
          >
            <Heart className="h-5 w-5" fill={wished ? 'currentColor' : 'none'} aria-hidden="true" />
          </motion.span>
        </button>

        {/* Acciones al pasar el cursor o con el teclado (escritorio) */}
        <div className="absolute inset-x-3 bottom-3 z-20 hidden translate-y-2 gap-2 opacity-0 transition-all duration-300 focus-within:translate-y-0 focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={outOfStock || status === 'adding'}
            className="btn-primary flex-1 py-2 text-sm"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            {addIcon}
            {addLabel}
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={outOfStock}
            className="btn-secondary px-3 py-2 text-sm"
            aria-label={`Comprar ${product.name} ahora`}
            title="Comprar ahora"
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="btn-whatsapp px-3 py-2 text-sm"
            aria-label={`Consultar ${product.name} por WhatsApp`}
            title="Consultar por WhatsApp"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={featured ? 'space-y-2 p-3 sm:space-y-3 sm:p-4' : 'space-y-2 p-4'}>
        <div className="flex items-center gap-2 text-xs text-neutral-600">
          {product.category && (
            <span className={`rounded-full px-2 py-0.5 font-medium ${featured ? 'bg-accent-100 text-accent-800' : 'bg-neutral-100 text-neutral-700'}`}>
              {product.category}
            </span>
          )}
          {product.brand && <span className="truncate">· {product.brand}</span>}
        </div>

        {/* El enlace del título se extiende a toda la tarjeta */}
        <h3 id={`product-${product.id}-title`} className="min-w-0">
          <Link
            to={`/producto/${product.slug}`}
            className={`line-clamp-2 font-display font-semibold text-primary-900 transition-colors after:absolute after:inset-0 after:z-10 group-hover:text-accent-700 ${featured ? 'text-base sm:text-lg' : 'text-base'}`}
          >
            {product.name}
          </Link>
        </h3>

        {rating > 0 && (
          <div className="flex items-center gap-1.5" aria-label={`Calificación ${rating.toFixed(1)} de 5, ${product.reviewCount || 0} reseñas`}>
            <Star className="h-4 w-4 fill-accent-500 text-accent-500" aria-hidden="true" />
            <span className="text-sm font-medium text-primary-900">{rating.toFixed(1)}</span>
            <span className="text-sm text-neutral-500">({product.reviewCount || 0})</span>
          </div>
        )}

        <div className="flex items-baseline gap-2.5">
          <span className={`font-display font-bold text-primary-900 ${featured ? 'text-xl' : 'text-lg'}`}>
            {formatPrice(product.price)}
          </span>
          {onSale && (
            <span className="text-sm text-neutral-400 line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>

        <p className={`flex items-center gap-1.5 text-xs font-medium ${stockClass}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${stockDot}`} aria-hidden="true" />
          {stockStatus.label}
        </p>

        {featured ? (
          <div className="relative z-20 flex gap-2 border-t border-dark-border pt-3">
            <Link to={`/producto/${product.slug}`} className="btn-secondary flex-1 py-2 text-center text-sm">
              Ver detalle
            </Link>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={outOfStock || status === 'adding'}
              className="btn-primary px-4 py-2 text-sm"
              aria-label={`Agregar ${product.name} al carrito`}
            >
              {addIcon}
              <span className="hidden sm:inline">{addLabel}</span>
            </button>
          </div>
        ) : (
          /* En pantallas táctiles no hay hover: el botón queda visible */
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={outOfStock || status === 'adding'}
            className="btn-primary relative z-20 w-full py-2 text-sm lg:hidden"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            {addIcon}
            {outOfStock ? 'Agotado' : addLabel}
          </button>
        )}
      </div>
    </article>
  )
}