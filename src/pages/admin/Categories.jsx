import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Plus, Edit, Trash2, Eye, EyeOff, Image as ImageIcon, Loader2, Sparkles, X,
  AlertTriangle, Tag, ExternalLink,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { adminCategoryService } from '../../services/admin'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const SITE_HOST = 'alexpinturas.com'
const MAX_IMAGE_MB = 5
const emptyForm = { name: '', slug: '', description: '', seoTitle: '', seoDescription: '' }

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

function Counter({ value, ideal, max }) {
  const len = value.length
  const tone = len === 0 ? 'text-neutral-400' : len > ideal ? 'text-accent-700' : 'text-green-700'
  return <span className={`text-xs ${tone}`}>{len}/{max} · ideal hasta {ideal}</span>
}

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [slugTouched, setSlugTouched] = useState(false)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const formRef = useRef(null)

  const fetchCategories = async () => {
    setLoading(true)
    setError(false)
    try {
      const data = await adminCategoryService.getAll()
      setCategories(data.categories || [])
    } catch (err) {
      console.error('Fetch categories error:', err)
      setError(true)
      toast.error('No pudimos cargar las categorías')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCategories() }, [])

  /* Libera la vista previa local al cambiar o desmontar */
  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  /* Esc cierra el formulario */
  useEffect(() => {
    if (!showForm) return undefined
    const onKey = (e) => { if (e.key === 'Escape' && !saving && !categoryToDelete) closeForm() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [showForm, saving, categoryToDelete])

  const openForm = (category = null) => {
    if (category) {
      setEditingId(category.id)
      setFormData({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        seoTitle: category.seo_title || '',
        seoDescription: category.seo_description || '',
      })
      setPreview(category.image_url || '')
      setSlugTouched(true)
    } else {
      setEditingId(null)
      setFormData(emptyForm)
      setPreview('')
      setSlugTouched(false)
    }
    setImage(null)
    setShowForm(true)
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyForm)
    setImage(null)
    setPreview('')
    setSlugTouched(false)
  }

  const updateField = (name, value) => setFormData((prev) => ({ ...prev, [name]: value }))

  /* Mientras no toques el slug a mano, sigue al nombre */
  const handleNameChange = (value) => {
    setFormData((prev) => ({ ...prev, name: value, slug: slugTouched ? prev.slug : slugify(value) }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('El archivo debe ser una imagen')
      return
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast.error(`La imagen no puede pesar más de ${MAX_IMAGE_MB} MB`)
      return
    }
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      const payload = new FormData()
      Object.entries(formData).forEach(([key, value]) => payload.append(key, value))
      if (image) payload.append('image', image)

      if (editingId) {
        await adminCategoryService.update(editingId, payload)
        toast.success('Categoría actualizada')
      } else {
        await adminCategoryService.create(payload)
        toast.success('Categoría creada')
      }
      closeForm()
      fetchCategories()
    } catch (err) {
      console.error('Save category error:', err)
      toast.error(err.response?.data?.error || 'No pudimos guardar la categoría')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!categoryToDelete) return
    setDeleting(true)
    try {
      await adminCategoryService.delete(categoryToDelete.id)
      toast.success('Categoría eliminada')
      setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id))
      setCategoryToDelete(null)
    } catch (err) {
      console.error('Delete category error:', err)
      toast.error(err.response?.data?.error || 'No pudimos eliminar la categoría')
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleStatus = async (category) => {
    setTogglingId(category.id)
    try {
      await adminCategoryService.toggleStatus(category.id)
      toast.success(category.is_active ? 'Categoría desactivada' : 'Categoría activada')
      setCategories((prev) => prev.map((c) => (c.id === category.id ? { ...c, is_active: !c.is_active } : c)))
    } catch (err) {
      console.error('Toggle category status error:', err)
      toast.error('No pudimos actualizar la categoría')
    } finally {
      setTogglingId(null)
    }
  }

  const iconBtn = 'flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black'

  const actions = (category) => (
    <div className="flex items-center justify-end gap-1">
      <Link to={`/categoria/${category.slug}`} target="_blank" rel="noopener noreferrer" className={iconBtn} aria-label={`Ver ${category.name} en la tienda`}>
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </Link>
      <button type="button" onClick={() => openForm(category)} className={iconBtn} aria-label={`Editar ${category.name}`}>
        <Edit className="h-4 w-4" aria-hidden="true" />
      </button>
      <button type="button" onClick={() => handleToggleStatus(category)} disabled={togglingId === category.id} className={`${iconBtn} disabled:opacity-50`} aria-label={`${category.is_active ? 'Desactivar' : 'Activar'} ${category.name}`}>
        {togglingId === category.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : category.is_active ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
      <button type="button" onClick={() => setCategoryToDelete(category)} className={`${iconBtn} hover:!bg-red-50 hover:!text-red-600`} aria-label={`Eliminar ${category.name}`}>
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )

  const thumb = (category, size = 'h-12 w-12') =>
    category.image_url ? (
      <img src={category.image_url} alt="" loading="lazy" className={`${size} flex-shrink-0 rounded-xl border border-dark-border object-cover`} />
    ) : (
      <div className={`${size} flex flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100`} aria-hidden="true">
        <ImageIcon className="h-5 w-5 text-neutral-400" />
      </div>
    )

  const statusBadge = (active) => (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${active ? 'border-green-600/20 bg-green-600/10 text-green-700' : 'border-neutral-200 bg-neutral-100 text-neutral-600'}`}>
      {active ? 'Activa' : 'Inactiva'}
    </span>
  )

  return (
    <MotionConfig reducedMotion="user">
      <SEO title={`Categorías | ${COMPANY} Admin`} description={`Gestiona las categorías del catálogo de ${COMPANY}.`} noindex />

      <div className="min-w-0 space-y-6">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow mb-2">Panel administrativo</span>
            <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Categorías</h1>
            <p className="mt-1 text-neutral-600">{categories.length} {categories.length === 1 ? 'categoría' : 'categorías'} en el catálogo</p>
          </div>
          <button type="button" onClick={() => openForm()} className="btn-primary w-full sm:w-auto">
            <Plus className="h-5 w-5" aria-hidden="true" /> Nueva categoría
          </button>
        </motion.div>

        <AnimatePresence initial={false}>
          {showForm && (
            <motion.section
              ref={formRef}
              key="category-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
              aria-label={editingId ? 'Editar categoría' : 'Nueva categoría'}
            >
              <div className="surface p-5 sm:p-6 lg:p-8">
                <div className="mb-6 flex items-center justify-between gap-3 border-b border-dark-border pb-5">
                  <h2 className="font-display text-lg font-semibold text-primary-900 sm:text-xl">{editingId ? 'Editar categoría' : 'Nueva categoría'}</h2>
                  <button type="button" onClick={closeForm} className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-black" aria-label="Cerrar formulario">
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="label">Nombre *</label>
                      <input id="name" type="text" value={formData.name} onChange={(e) => handleNameChange(e.target.value)} className="input" placeholder="Ej: Pinturas y vinilos" required autoFocus />
                    </div>
                    <div>
                      <label htmlFor="slug" className="label">Slug (URL) *</label>
                      <div className="flex gap-2">
                        <input
                          id="slug"
                          type="text"
                          value={formData.slug}
                          onChange={(e) => { setSlugTouched(true); updateField('slug', slugify(e.target.value)) }}
                          className="input min-w-0 flex-1 font-mono text-sm"
                          placeholder="pinturas-y-vinilos"
                          required
                        />
                        <button type="button" onClick={() => { setSlugTouched(false); updateField('slug', slugify(formData.name)) }} className="btn-secondary flex-shrink-0 px-3.5" aria-label="Generar slug desde el nombre" title="Generar desde el nombre">
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-neutral-500">{SITE_HOST}/categoria/<strong className="text-primary-900">{formData.slug || '…'}</strong></p>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="description" className="label">Descripción</label>
                    <textarea id="description" value={formData.description} onChange={(e) => updateField('description', e.target.value)} className="input min-h-[100px] resize-y" placeholder="Qué productos incluye esta categoría" />
                  </div>

                  <div>
                    <span className="label">Imagen</span>
                    <div className="flex flex-wrap items-center gap-4">
                      {preview && (
                        <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-dark-border bg-neutral-100">
                          <img src={preview} alt="Vista previa" className="h-full w-full object-cover" />
                        </div>
                      )}
                      <label className="min-w-[200px] flex-1 cursor-pointer rounded-xl border-2 border-dashed border-dark-border p-4 text-center transition-colors hover:border-accent-500 hover:bg-accent-50 focus-within:border-accent-500">
                        <ImageIcon className="mx-auto mb-1.5 h-7 w-7 text-neutral-600" aria-hidden="true" />
                        <p className="text-sm font-medium text-primary-900">{preview ? 'Cambiar imagen' : 'Subir imagen'}</p>
                        <p className="text-xs text-neutral-500">PNG, JPG, WebP · máx. {MAX_IMAGE_MB} MB</p>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" />
                      </label>
                    </div>
                  </div>

                  <div className="rounded-xl border border-dark-border bg-white-soft p-4 sm:p-5">
                    <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">SEO</h3>
                    <div className="grid gap-5 lg:grid-cols-2">
                      <div className="space-y-5">
                        <div>
                          <div className="mb-1 flex items-center justify-between"><label htmlFor="seoTitle" className="label !mb-0">Título SEO</label><Counter value={formData.seoTitle} ideal={60} max={200} /></div>
                          <input id="seoTitle" type="text" value={formData.seoTitle} onChange={(e) => updateField('seoTitle', e.target.value)} className="input" maxLength={200} />
                        </div>
                        <div>
                          <div className="mb-1 flex items-center justify-between"><label htmlFor="seoDescription" className="label !mb-0">Descripción SEO</label><Counter value={formData.seoDescription} ideal={160} max={300} /></div>
                          <textarea id="seoDescription" value={formData.seoDescription} onChange={(e) => updateField('seoDescription', e.target.value)} className="input min-h-[90px] resize-y" maxLength={300} />
                        </div>
                      </div>
                      <div>
                        <p className="label">Así se verá en Google</p>
                        <div className="rounded-xl border border-dark-border bg-white p-4">
                          <p className="truncate text-xs text-neutral-500">{SITE_HOST} › categoria › {formData.slug || '…'}</p>
                          <p className="mt-0.5 line-clamp-1 text-lg text-blue-700">{formData.seoTitle || formData.name || 'Título de la categoría'} | {COMPANY}</p>
                          <p className="mt-0.5 line-clamp-2 text-sm text-neutral-600">{formData.seoDescription || formData.description || 'La descripción de la categoría aparecerá aquí.'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t border-dark-border pt-5 sm:flex-row sm:justify-end">
                    <button type="button" onClick={closeForm} className="btn-secondary w-full sm:w-auto">Cancelar</button>
                    <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
                      {saving ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Guardando…</> : editingId ? 'Guardar cambios' : 'Crear categoría'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="surface overflow-hidden">
          {loading ? (
            <div className="space-y-3 p-5" aria-busy="true" aria-label="Cargando categorías">
              {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : error ? (
            <div className="px-4 py-16 text-center">
              <p className="mb-4 text-neutral-700">No pudimos cargar las categorías.</p>
              <button type="button" onClick={fetchCategories} className="btn-outline">Reintentar</button>
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <div className="icon-tile mb-4 h-14 w-14" aria-hidden="true"><Tag className="h-6 w-6" /></div>
              <h2 className="font-display text-xl font-bold text-primary-900">Aún no hay categorías</h2>
              <p className="mb-5 mt-1 text-sm text-neutral-600">Crea la primera para organizar tus productos.</p>
              <button type="button" onClick={() => openForm()} className="btn-primary">Crear categoría</button>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-dark-border bg-neutral-100/70 text-left text-xs uppercase tracking-wide text-neutral-600">
                      <th scope="col" className="px-6 py-3.5 font-medium">Categoría</th>
                      <th scope="col" className="px-6 py-3.5 font-medium">Slug</th>
                      <th scope="col" className="px-6 py-3.5 font-medium">Productos</th>
                      <th scope="col" className="px-6 py-3.5 font-medium">Estado</th>
                      <th scope="col" className="px-6 py-3.5 text-right font-medium">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category, index) => (
                      <motion.tr key={category.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.02 }} className="border-b border-dark-border last:border-0 hover:bg-neutral-100/50">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-4">
                            {thumb(category)}
                            <div className="min-w-0">
                              <p className="truncate font-medium text-primary-900">{category.name}</p>
                              <p className="max-w-xs truncate text-xs text-neutral-500">{category.description || 'Sin descripción'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-xs text-neutral-600">{category.slug}</td>
                        <td className="px-6 py-3.5 text-primary-900">{category.product_count || 0}</td>
                        <td className="px-6 py-3.5">{statusBadge(category.is_active)}</td>
                        <td className="px-6 py-3.5">{actions(category)}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-dark-border md:hidden">
                {categories.map((category) => (
                  <li key={category.id} className="space-y-3 p-4">
                    <div className="flex items-center gap-3">
                      {thumb(category, 'h-14 w-14')}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-primary-900">{category.name}</p>
                        <p className="text-xs text-neutral-600">{category.product_count || 0} productos</p>
                        <div className="mt-1">{statusBadge(category.is_active)}</div>
                      </div>
                    </div>
                    {actions(category)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {categoryToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => { if (e.target === e.currentTarget && !deleting) setCategoryToDelete(null) }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
          >
            <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600" aria-hidden="true"><AlertTriangle className="h-5 w-5" /></div>
              <h2 id="delete-category-title" className="mb-2 font-display text-xl font-bold text-primary-900">¿Eliminar esta categoría?</h2>
              <p className="text-sm text-neutral-600">
                Vas a eliminar <strong className="font-medium text-primary-900">{categoryToDelete.name}</strong>. Esta acción no se puede deshacer.
              </p>
              {(categoryToDelete.product_count || 0) > 0 && (
                <p role="alert" className="mt-3 rounded-lg bg-accent-50 p-3 text-sm text-primary-900">
                  Tiene {categoryToDelete.product_count} {categoryToDelete.product_count === 1 ? 'producto' : 'productos'}. Si alguno está activo, el sistema no permitirá eliminarla: primero muévelos a otra categoría.
                </p>
              )}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setCategoryToDelete(null)} disabled={deleting} className="btn-secondary" autoFocus>Cancelar</button>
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