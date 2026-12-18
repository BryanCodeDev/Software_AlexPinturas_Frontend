import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Plus, Search, Edit, Trash2, Copy, Eye, AlertTriangle, Package, Loader2, X, Star, Power,
  MoreVertical, ChevronLeft, ChevronRight,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { adminProductService } from '../../services/admin'
import { formatPrice, getStockStatus } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const FALLBACK_IMAGE = '/assets/images/producto1.webp'

function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function pageWindow(current, total) {
  const size = Math.min(total, 5)
  return Array.from({ length: size }, (_, i) => {
    if (total <= 5 || current <= 3) return i + 1
    if (current >= total - 2) return total - 4 + i
    return current - 2 + i
  })
}

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${active ? 'border-green-600/20 bg-green-600/10 text-green-700' : 'border-neutral-200 bg-neutral-100 text-neutral-600'}`}>
      {active ? 'Activo' : 'Inactivo'}
    </span>
  )
}

function StockCell({ product }) {
  const level = getStockStatus(product.stock, product.min_stock).level
  const tone = level === 'out' ? 'text-red-600' : level === 'low' ? 'text-accent-700' : 'text-primary-900'
  return (
    <div className="flex items-center gap-1.5">
      <span className={`font-semibold ${tone}`}>{product.stock}</span>
      {level === 'out' && <span className="badge-red">Agotado</span>}
      {level === 'low' && <span className="badge-yellow">Bajo</span>}
    </div>
  )
}

/* Menú con posición fija: no se corta dentro de la tabla con scroll horizontal */
function RowMenu({ product, busy, onDuplicate, onToggleFeatured, onToggleStatus, onDelete }) {
  const [pos, setPos] = useState(null)
  const buttonRef = useRef(null)
  const menuRef = useRef(null)
  const open = Boolean(pos)

  const toggle = () => {
    if (open) { setPos(null); return }
    const rect = buttonRef.current.getBoundingClientRect()
    const openUp = window.innerHeight - rect.bottom < 240
    setPos(openUp ? { bottom: window.innerHeight - rect.top + 4, right: window.innerWidth - rect.right } : { top: rect.bottom + 4, right: window.innerWidth - rect.right })
  }

  useEffect(() => {
    if (!open) return undefined
    const close = () => setPos(null)
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target)) close()
    }
    const onKey = (e) => { if (e.key === 'Escape') { close(); buttonRef.current?.focus() } }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [open])

  const run = (fn) => () => { setPos(null); fn(product) }
  const item = 'flex min-h-[44px] w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-100'

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Más acciones para ${product.name}`}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <MoreVertical className="h-4 w-4" aria-hidden="true" />}
      </button>
      {open && (
        <div ref={menuRef} role="menu" style={{ position: 'fixed', ...pos }} className="z-50 w-56 overflow-hidden rounded-xl border border-dark-border bg-white py-1 shadow-card-hover">
          <button type="button" role="menuitem" onClick={run(onDuplicate)} className={item}><Copy className="h-4 w-4 text-neutral-500" aria-hidden="true" /> Duplicar</button>
          <button type="button" role="menuitem" onClick={run(onToggleFeatured)} className={item}>
            <Star className={`h-4 w-4 ${product.is_featured ? 'fill-accent-500 text-accent-500' : 'text-neutral-500'}`} aria-hidden="true" />
            {product.is_featured ? 'Quitar de destacados' : 'Marcar como destacado'}
          </button>
          <button type="button" role="menuitem" onClick={run(onToggleStatus)} className={item}>
            <Power className="h-4 w-4 text-neutral-500" aria-hidden="true" /> {product.is_active ? 'Desactivar' : 'Activar'}
          </button>
          <div className="my-1 border-t border-dark-border" />
          <button type="button" role="menuitem" onClick={run(onDelete)} className={`${item} !text-red-600 hover:!bg-red-50`}><Trash2 className="h-4 w-4" aria-hidden="true" /> Eliminar</button>
        </div>
      )}
    </>
  )
}

export default function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') || ''
  const lowStockOnly = searchParams.get('filter') === 'low-stock'
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1)
  const query = searchParams.get('q') || ''
  const [search, setSearch] = useState(query)
  const debouncedSearch = useDebounced(search)

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)
  const [deleteModal, setDeleteModal] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const seq = useRef(0)

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || (key === 'page' && Number(value) === 1)) next.delete(key)
      else next.set(key, String(value))
    })
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    if (query !== debouncedSearch.trim()) updateParams({ q: debouncedSearch.trim(), page: 1 })
  }, [debouncedSearch])

  useEffect(() => {
    const id = ++seq.current
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const params = {
          page: currentPage,
          limit: 20,
          status: status || undefined,
          ...(lowStockOnly && { lowStock: 'true' }),
          ...(query && { search: query }),
        }
        const data = await adminProductService.getAll(params)
        if (id !== seq.current) return
        setProducts(data.products || [])
        setTotalPages(data.pagination?.totalPages || 1)
        setTotalProducts(data.pagination?.total || 0)
      } catch (err) {
        if (id !== seq.current) return
        console.error('Fetch products error:', err)
        setError(true)
        toast.error('No pudimos cargar los productos', { id: 'products-error' })
      } finally {
        if (id === seq.current) setLoading(false)
      }
    }
    load()
  }, [currentPage, status, lowStockOnly, query, reloadKey])

  useEffect(() => {
    if (!deleteModal) return undefined
    const onKey = (e) => { if (e.key === 'Escape' && !deleting) setDeleteModal(null) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [deleteModal, deleting])

  const hasFilters = Boolean(search || status || lowStockOnly || query)
  const clearFilters = () => { setSearch(''); setSearchParams({}, { replace: true }) }

  const confirmDelete = async () => {
    if (!deleteModal) return
    setDeleting(true)
    try {
      await adminProductService.delete(deleteModal.id)
      toast.success('Producto eliminado')
      setDeleteModal(null)
      setReloadKey((k) => k + 1)
    } catch (err) {
      console.error('Delete product error:', err)
      toast.error(err.response?.data?.error || 'No pudimos eliminar el producto')
    } finally {
      setDeleting(false)
    }
  }

  const handleDuplicate = async (product) => {
    setBusyId(product.id)
    try {
      await adminProductService.duplicate(product.id)
      toast.success('Producto duplicado')
      setReloadKey((k) => k + 1)
    } catch (err) {
      console.error('Duplicate product error:', err)
      toast.error('No pudimos duplicar el producto')
    } finally {
      setBusyId(null)
    }
  }

  const handleToggleFeatured = async (product) => {
    setBusyId(product.id)
    try {
      await adminProductService.toggleFeatured(product.id)
      toast.success(product.is_featured ? 'Quitado de destacados' : 'Marcado como destacado')
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, is_featured: !p.is_featured } : p)))
    } catch (err) {
      console.error('Toggle featured error:', err)
      toast.error('No pudimos actualizar el producto')
    } finally {
      setBusyId(null)
    }
  }

  const handleToggleStatus = async (product) => {
    setBusyId(product.id)
    try {
      await adminProductService.toggleStatus(product.id)
      toast.success(product.is_active ? 'Producto desactivado' : 'Producto activado')
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, is_active: !p.is_active } : p)))
    } catch (err) {
      console.error('Toggle status error:', err)
      toast.error('No pudimos actualizar el producto')
    } finally {
      setBusyId(null)
    }
  }

  const iconLink = 'flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black'

  const actions = (product) => (
    <div className="flex items-center justify-end gap-0.5">
      <Link to={`/admin/productos/${product.id}/editar`} className={iconLink} aria-label={`Editar ${product.name}`}><Edit className="h-4 w-4" aria-hidden="true" /></Link>
      <Link to={`/producto/${product.slug}`} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label={`Ver ${product.name} en la tienda`}><Eye className="h-4 w-4" aria-hidden="true" /></Link>
      <RowMenu product={product} busy={busyId === product.id} onDuplicate={handleDuplicate} onToggleFeatured={handleToggleFeatured} onToggleStatus={handleToggleStatus} onDelete={setDeleteModal} />
    </div>
  )

  const priceBlock = (product) => (
    <>
      <p className="font-display font-bold text-primary-900">{formatPrice(product.price)}</p>
      {product.original_price && product.original_price > product.price && (
        <p className="text-xs text-neutral-400 line-through">{formatPrice(product.original_price)}</p>
      )}
    </>
  )

  return (
    <MotionConfig reducedMotion="user">
      <SEO title={`Productos | ${COMPANY} Admin`} description={`Gestiona el catálogo de productos de ${COMPANY}.`} noindex />

      <div className="min-w-0 space-y-6">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow mb-2">Panel administrativo</span>
            <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Productos</h1>
            <p className="mt-1 text-neutral-600">{totalProducts} {totalProducts === 1 ? 'producto' : 'productos'} en el catálogo</p>
          </div>
          <Link to="/admin/productos/nuevo" className="btn-primary w-full sm:w-auto"><Plus className="h-5 w-5" aria-hidden="true" /> Nuevo producto</Link>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }} className="surface space-y-3 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <label htmlFor="product-search" className="sr-only">Buscar productos</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
              <input id="product-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre, SKU o slug" className="input pl-11" />
            </div>
            <div>
              <label htmlFor="product-status" className="sr-only">Estado</label>
              <select id="product-status" value={status} onChange={(e) => updateParams({ status: e.target.value, page: 1 })} className="input sm:w-52">
                <option value="">Todos los estados</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateParams({ filter: lowStockOnly ? '' : 'low-stock', page: 1 })}
              aria-pressed={lowStockOnly}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${lowStockOnly ? 'border-accent-500 bg-accent-100 text-accent-800' : 'border-dark-border bg-white text-neutral-700 hover:border-primary-900'}`}
            >
              <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Solo stock bajo
            </button>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="inline-flex min-h-[38px] items-center gap-1.5 px-3 text-sm font-medium text-neutral-600 underline underline-offset-4 hover:text-black">
                <X className="h-4 w-4" aria-hidden="true" /> Limpiar filtros
              </button>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="surface overflow-hidden">
          {loading ? (
            <div className="space-y-3 p-5" aria-busy="true" aria-label="Cargando productos">
              {[...Array(7)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : error ? (
            <div className="px-4 py-16 text-center">
              <p className="mb-4 text-neutral-700">No pudimos cargar los productos.</p>
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn-outline">Reintentar</button>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <div className="icon-tile mb-4 h-14 w-14" aria-hidden="true"><Package className="h-6 w-6" /></div>
              <h2 className="font-display text-xl font-bold text-primary-900">No encontramos productos</h2>
              <p className="mb-5 mt-1 text-sm text-neutral-600">Prueba con otros filtros o crea un producto nuevo.</p>
              <Link to="/admin/productos/nuevo" className="btn-primary">Crear producto</Link>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[860px] text-sm">
                  <thead>
                    <tr className="border-b border-dark-border bg-neutral-100/70 text-left text-xs uppercase tracking-wide text-neutral-600">
                      <th scope="col" className="px-5 py-3.5 font-medium">Producto</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">SKU</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Categoría</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Precio</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Stock</th>
                      <th scope="col" className="px-5 py-3.5 font-medium">Estado</th>
                      <th scope="col" className="px-5 py-3.5 text-right font-medium"><span className="sr-only">Acciones</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product, index) => (
                      <motion.tr key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.02 }} className="border-b border-dark-border last:border-0 hover:bg-neutral-100/50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img src={product.main_image || FALLBACK_IMAGE} alt="" loading="lazy" className="h-12 w-12 flex-shrink-0 rounded-lg border border-dark-border bg-neutral-100 object-cover" />
                            <div className="min-w-0">
                              <Link to={`/admin/productos/${product.id}/editar`} className="block max-w-xs truncate font-medium text-primary-900 hover:text-accent-700">{product.name}</Link>
                              <p className="max-w-xs truncate text-xs text-neutral-500">{product.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-neutral-600">{product.sku}</td>
                        <td className="px-5 py-3 text-neutral-700">{product.category_name || 'Sin categoría'}</td>
                        <td className="px-5 py-3">{priceBlock(product)}</td>
                        <td className="px-5 py-3"><StockCell product={product} /></td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge active={product.is_active} />
                            {product.is_featured && <span className="badge-yellow gap-1"><Star className="h-3 w-3 fill-current" aria-hidden="true" /> Destacado</span>}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">{actions(product)}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-dark-border md:hidden">
                {products.map((product) => (
                  <li key={product.id} className="p-4">
                    <div className="flex gap-3">
                      <img src={product.main_image || FALLBACK_IMAGE} alt="" loading="lazy" className="h-16 w-16 flex-shrink-0 rounded-lg border border-dark-border bg-neutral-100 object-cover" />
                      <div className="min-w-0 flex-1">
                        <Link to={`/admin/productos/${product.id}/editar`} className="line-clamp-2 font-medium text-primary-900">{product.name}</Link>
                        <p className="font-mono text-xs text-neutral-500">{product.sku}</p>
                        <div className="mt-1 flex items-baseline gap-2">{priceBlock(product)}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge active={product.is_active} />
                        <StockCell product={product} />
                      </div>
                      {actions(product)}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {totalPages > 1 && (
            <nav aria-label="Paginación" className="flex flex-wrap items-center justify-center gap-2 border-t border-dark-border p-4">
              <button type="button" onClick={() => updateParams({ page: Math.max(1, currentPage - 1) })} disabled={currentPage === 1} className="btn-secondary !min-h-[40px] px-3 py-2" aria-label="Página anterior"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
              {pageWindow(currentPage, totalPages).map((n) => (
                <button key={n} type="button" onClick={() => updateParams({ page: n })} aria-current={currentPage === n ? 'page' : undefined} className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors ${currentPage === n ? 'bg-primary-900 text-white' : 'border border-dark-border bg-white text-neutral-700 hover:border-primary-900'}`}>{n}</button>
              ))}
              <button type="button" onClick={() => updateParams({ page: Math.min(totalPages, currentPage + 1) })} disabled={currentPage === totalPages} className="btn-secondary !min-h-[40px] px-3 py-2" aria-label="Página siguiente"><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
            </nav>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {deleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => { if (e.target === e.currentTarget && !deleting) setDeleteModal(null) }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
          >
            <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 16 }} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600" aria-hidden="true"><AlertTriangle className="h-5 w-5" /></div>
              <h2 id="delete-modal-title" className="mb-2 font-display text-xl font-bold text-primary-900">¿Eliminar este producto?</h2>
              <p className="mb-6 text-sm text-neutral-600">
                Vas a eliminar <strong className="font-medium text-primary-900">{deleteModal.name}</strong>. Esta acción no se puede deshacer. Si solo quieres ocultarlo de la tienda, mejor desactívalo.
              </p>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setDeleteModal(null)} disabled={deleting} className="btn-secondary" autoFocus>Cancelar</button>
                <button type="button" onClick={confirmDelete} disabled={deleting} className="btn bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600">
                  {deleting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                  Eliminar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}