import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import {
  ArrowLeft, Save, Upload, X, Plus, Trash2, Loader2, Image as ImageIcon, Tag, DollarSign,
  Layers, Sparkles, Star, AlertCircle, RefreshCw,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { adminProductService, adminCategoryService as categoryService } from '../../services/admin'
import { formatPrice } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const SITE_HOST = 'alexpinturas.com'
const MAX_IMAGE_MB = 10
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const emptyForm = {
  name: '',
  slug: '',
  sku: '',
  categoryId: '',
  brandId: '',
  shortDescription: '',
  description: '',
  price: '',
  originalPrice: '',
  stock: '',
  minStock: 5,
  brand: '',
  warranty: '',
  features: [],
  specifications: {},
  isActive: true,
  isFeatured: false,
  isNew: false,
  isOnSale: false,
  metaTitle: '',
  metaDescription: '',
}

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

function Card({ icon: Icon, title, children, delay = 0 }) {
  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay }} className="surface p-5 sm:p-6 lg:p-8">
      <h2 className="mb-6 flex items-center gap-3 font-display text-lg font-semibold text-primary-900">
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary-900 text-accent-500" aria-hidden="true">
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h2>
      {children}
    </motion.section>
  )
}

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600">
      <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}

function Counter({ value, ideal, max }) {
  const len = value.length
  const tone = len === 0 ? 'text-neutral-400' : len > ideal ? 'text-accent-700' : 'text-green-700'
  return <span className={`text-xs ${tone}`}>{len}/{max} · ideal hasta {ideal}</span>
}

function ToggleRow({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-dark-border bg-white-soft p-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-primary-900">{label}</p>
        {hint && <p className="text-xs text-neutral-500">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors duration-200 ${checked ? 'bg-accent-500' : 'bg-neutral-300'}`}
      >
        <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  )
}

export default function AdminProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [initialJson, setInitialJson] = useState(JSON.stringify(emptyForm))
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [imagesDirty, setImagesDirty] = useState(false)
  const [loading, setLoading] = useState(isEditing)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [errors, setErrors] = useState({})
  const [dragging, setDragging] = useState(false)
  const [featureInput, setFeatureInput] = useState('')
  const [specKey, setSpecKey] = useState('')
  const [specValue, setSpecValue] = useState('')
  const previewsRef = useRef([])
  previewsRef.current = previews

  const dirty = JSON.stringify(form) !== initialJson || imagesDirty

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll({ active: true })
      setCategories(data.categories || [])
    } catch (error) {
      console.error('Fetch categories error:', error)
      toast.error('No pudimos cargar las categorías')
    }
  }

  const fetchProduct = async () => {
    setLoading(true)
    setLoadError(false)
    try {
      const data = await adminProductService.getById(id)
      const product = data.product
      const loaded = {
        ...emptyForm,
        name: product.name || '',
        slug: product.slug || '',
        sku: product.sku || '',
        categoryId: product.category_id?.toString() || '',
        brandId: product.brand_id?.toString() || '',
        shortDescription: product.short_description || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        originalPrice: product.original_price?.toString() || '',
        stock: product.stock?.toString() || '0',
        minStock: product.min_stock?.toString() || '5',
        brand: product.brand_name || '',
        warranty: product.warranty || '',
        features: product.features || [],
        specifications: product.specifications || {},
        isActive: product.is_active ?? true,
        isFeatured: product.is_featured ?? false,
        isNew: product.is_new ?? false,
        isOnSale: product.is_on_sale ?? false,
        metaTitle: product.meta_title || '',
        metaDescription: product.meta_description || '',
      }
      setForm(loaded)
      setInitialJson(JSON.stringify(loaded))
      setImages(product.images || [])
      setPreviews(product.images?.map((img) => img.url) || [])
      setImagesDirty(false)
      setSlugTouched(true)
    } catch (error) {
      console.error('Fetch product error:', error)
      setLoadError(true)
      toast.error('No pudimos cargar el producto')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
    if (isEditing) fetchProduct()
  }, [id])

  /* Avisa si cierras la pestaña con cambios sin guardar */
  useEffect(() => {
    if (!dirty || saving) return undefined
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, saving])

  /* Libera las vistas previas locales al salir */
  useEffect(() => () => {
    previewsRef.current.forEach((url) => { if (url?.startsWith('blob:')) URL.revokeObjectURL(url) })
  }, [])

  const clearError = (name) => setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev))

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    clearError(name)
  }

  const handleNumberChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value === '' ? '' : Number(value) }))
    clearError(name)
  }

  const toggleField = (name) => setForm((prev) => ({ ...prev, [name]: !prev[name] }))

  /* Mientras no edites el slug a mano, sigue al nombre */
  const handleNameChange = (e) => {
    const value = e.target.value
    setForm((prev) => ({ ...prev, name: value, slug: slugTouched ? prev.slug : slugify(value) }))
    clearError('name')
    if (!slugTouched) clearError('slug')
  }

  const handleSlugChange = (e) => {
    setSlugTouched(true)
    setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
    clearError('slug')
  }

  const generateSlug = () => {
    setSlugTouched(false)
    setForm((prev) => ({ ...prev, slug: slugify(prev.name) }))
    clearError('slug')
  }

  const generateSKU = () => {
    const category = categories.find((c) => c.id === parseInt(form.categoryId, 10))
    const prefix = (category?.name || 'GEN').slice(0, 3).toUpperCase()
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    setForm((prev) => ({ ...prev, sku: `${prefix}-${random}` }))
    clearError('sku')
  }

  /* ───────── Imágenes ───────── */

  const addFiles = (fileList) => {
    const files = Array.from(fileList || [])
    if (files.length === 0) return
    const valid = []
    let rejected = 0
    files.forEach((file) => {
      if (file.type.startsWith('image/') && file.size <= MAX_IMAGE_MB * 1024 * 1024) valid.push(file)
      else rejected += 1
    })
    if (rejected > 0) toast.error(`${rejected} archivo(s) omitidos: solo imágenes de hasta ${MAX_IMAGE_MB} MB`)
    if (valid.length === 0) return
    setPreviews((prev) => [...prev, ...valid.map((file) => URL.createObjectURL(file))])
    setImages((prev) => [...prev, ...valid])
    setImagesDirty(true)
  }

  const handleImageChange = (e) => {
    addFiles(e.target.files)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  const removeImage = (index) => {
    const url = previews[index]
    if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
    setPreviews((prev) => prev.filter((_, i) => i !== index))
    setImages((prev) => prev.filter((_, i) => i !== index))
    setImagesDirty(true)
  }

  const setMainImage = (index) => {
    if (index === 0) return
    const updatedPreviews = [...previews]
    const [main] = updatedPreviews.splice(index, 1)
    setPreviews([main, ...updatedPreviews])
    const updatedImages = [...images]
    const [mainImage] = updatedImages.splice(index, 1)
    setImages([mainImage, ...updatedImages])
    setImagesDirty(true)
    toast.success('Imagen principal actualizada')
  }

  /* ───────── Características y especificaciones ───────── */

  const addFeature = () => {
    const value = featureInput.trim()
    if (!value) return
    if (form.features.some((f) => f.toLowerCase() === value.toLowerCase())) {
      toast.error('Esa característica ya está en la lista')
      return
    }
    setForm((prev) => ({ ...prev, features: [...prev.features, value] }))
    setFeatureInput('')
  }

  const removeFeature = (index) => {
    setForm((prev) => ({ ...prev, features: prev.features.filter((_, i) => i !== index) }))
  }

  const addSpecification = () => {
    if (!specKey.trim() || !specValue.trim()) return
    setForm((prev) => ({ ...prev, specifications: { ...prev.specifications, [specKey.trim()]: specValue.trim() } }))
    setSpecKey('')
    setSpecValue('')
  }

  const removeSpecification = (key) => {
    setForm((prev) => {
      const updated = { ...prev.specifications }
      delete updated[key]
      return { ...prev, specifications: updated }
    })
  }

  const onEnter = (fn) => (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      fn()
    }
  }

  /* ───────── Validación y guardado ───────── */

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Escribe el nombre del producto'
    if (!form.sku.trim()) next.sku = 'El SKU es obligatorio'
    if (!form.slug.trim()) next.slug = 'El slug es obligatorio'
    else if (!SLUG_RE.test(form.slug)) next.slug = 'Solo minúsculas, números y guiones (ej. vinilo-blanco-1-galon)'
    if (!form.categoryId) next.categoryId = 'Selecciona una categoría'
    if (form.price === '' || Number(form.price) <= 0) next.price = 'El precio debe ser mayor que 0'
    if (form.stock === '' || Number(form.stock) < 0) next.stock = 'Indica el stock disponible (0 si no hay)'
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    const found = validate()
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(first)?.focus()
      toast.error('Revisa los campos marcados')
      return
    }

    setSaving(true)
    try {
      const payload = {
        ...form,
        price: Number(form.price) || 0,
        originalPrice: form.originalPrice === '' ? null : Number(form.originalPrice),
        stock: Number(form.stock) || 0,
        minStock: Number(form.minStock) || 5,
        specifications: form.specifications,
        features: form.features,
      }

      let productId = id
      if (isEditing) {
        await adminProductService.update(id, payload)
      } else {
        const created = await adminProductService.create(payload)
        productId = created.product.id
      }

      const filesToUpload = images.filter((file) => file instanceof File)
      if (filesToUpload.length > 0) {
        await adminProductService.uploadImages(productId, filesToUpload)
      }

      toast.success(isEditing ? 'Producto actualizado' : 'Producto creado')
      setInitialJson(JSON.stringify(form))
      setImagesDirty(false)
      navigate('/admin/productos')
    } catch (error) {
      console.error('Save product error:', error)
      toast.error(error.response?.data?.error || 'No pudimos guardar el producto')
    } finally {
      setSaving(false)
    }
  }

  /* ───────── Derivados para ayudas visuales ───────── */

  const priceNum = Number(form.price) || 0
  const originalNum = form.originalPrice === '' ? 0 : Number(form.originalPrice)
  const discountPct = originalNum > priceNum && priceNum > 0 ? Math.round((1 - priceNum / originalNum) * 100) : 0
  const originalInvalid = form.originalPrice !== '' && originalNum > 0 && originalNum <= priceNum
  const inputErr = (name) => (errors[name] ? 'border-red-500 focus:ring-red-500/30' : '')

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Cargando producto">
        <div className="skeleton h-12 w-72 rounded-lg" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
          </div>
          <div className="space-y-6"><div className="skeleton h-72 rounded-2xl" /><div className="skeleton h-64 rounded-2xl" /></div>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="py-20 text-center">
        <div className="icon-tile mx-auto mb-4 h-14 w-14" aria-hidden="true"><AlertCircle className="h-6 w-6" /></div>
        <p className="mb-5 text-neutral-700">No pudimos cargar este producto.</p>
        <div className="flex justify-center gap-3">
          <Link to="/admin/productos" className="btn-secondary">Volver a productos</Link>
          <button type="button" onClick={fetchProduct} className="btn-outline"><RefreshCw className="h-4 w-4" aria-hidden="true" /> Reintentar</button>
        </div>
      </div>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`${isEditing ? 'Editar producto' : 'Nuevo producto'} | ${COMPANY} Admin`}
        description={isEditing ? `Edita un producto del catálogo de ${COMPANY}.` : `Crea un nuevo producto en ${COMPANY}.`}
        noindex
      />

      <div className="min-w-0 space-y-6">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Link to="/admin/productos" className="group mb-3 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-neutral-700 hover:text-black">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" /> Volver a productos
          </Link>
          <span className="eyebrow mb-2">{isEditing ? 'Edición' : 'Catálogo'}</span>
          <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">{isEditing ? 'Editar producto' : 'Nuevo producto'}</h1>
          <p className="mt-1 text-neutral-600">{isEditing ? 'Actualiza la información del producto.' : 'Completa los datos para agregarlo al catálogo.'} Los campos con * son obligatorios.</p>
        </motion.div>

        <form id="product-form" onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            <div className="min-w-0 space-y-6 lg:col-span-2 lg:space-y-8">
              <Card icon={Sparkles} title="Información básica">
                <div className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="name" className="label">Nombre del producto *</label>
                      <input id="name" name="name" type="text" value={form.name} onChange={handleNameChange} className={`input ${inputErr('name')}`} placeholder="Ej: Vinilo Tipo 1 Blanco 1 Galón" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
                      <FieldError id="name-error" message={errors.name} />
                    </div>

                    <div>
                      <label htmlFor="sku" className="label">SKU *</label>
                      <div className="flex gap-2">
                        <input id="sku" name="sku" type="text" value={form.sku} onChange={handleChange} className={`input min-w-0 flex-1 font-mono text-sm uppercase ${inputErr('sku')}`} placeholder="VIN-BLA-001" aria-invalid={Boolean(errors.sku)} aria-describedby={errors.sku ? 'sku-error' : undefined} />
                        <button type="button" onClick={generateSKU} className="btn-secondary flex-shrink-0 px-3.5" aria-label="Generar SKU" title="Generar SKU"><Sparkles className="h-4 w-4" aria-hidden="true" /></button>
                      </div>
                      <FieldError id="sku-error" message={errors.sku} />
                    </div>

                    <div>
                      <label htmlFor="slug" className="label">Slug (URL amigable) *</label>
                      <div className="flex gap-2">
                        <input id="slug" name="slug" type="text" value={form.slug} onChange={handleSlugChange} className={`input min-w-0 flex-1 font-mono text-sm ${inputErr('slug')}`} placeholder="vinilo-tipo-1-blanco-1-galon" aria-invalid={Boolean(errors.slug)} aria-describedby={errors.slug ? 'slug-error' : 'slug-help'} />
                        <button type="button" onClick={generateSlug} className="btn-secondary flex-shrink-0 px-3.5" aria-label="Generar slug desde el nombre" title="Generar desde el nombre"><Sparkles className="h-4 w-4" aria-hidden="true" /></button>
                      </div>
                      <FieldError id="slug-error" message={errors.slug} />
                      {!errors.slug && <p id="slug-help" className="mt-1 text-xs text-neutral-500">{SITE_HOST}/producto/<strong className="text-primary-900">{form.slug || '…'}</strong></p>}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="brand" className="label">Marca</label>
                      <input id="brand" name="brand" type="text" value={form.brand} onChange={handleChange} className="input" placeholder="Ej: Pintuco" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="shortDescription" className="label">Descripción corta</label>
                    <textarea id="shortDescription" name="shortDescription" value={form.shortDescription} onChange={handleChange} className="input min-h-[80px] resize-y" placeholder="Breve descripción para tarjetas y listados" />
                  </div>

                  <div>
                    <label htmlFor="description" className="label">Descripción completa</label>
                    <textarea id="description" name="description" value={form.description} onChange={handleChange} className="input min-h-[160px] resize-y" placeholder="Descripción HTML o texto completo del producto" />
                    <p className="mt-1.5 text-xs text-neutral-500">Puedes usar HTML básico (&lt;h3&gt;, &lt;p&gt;, &lt;ul&gt;, &lt;li&gt;).</p>
                  </div>
                </div>
              </Card>

              <Card icon={DollarSign} title="Precio e inventario" delay={0.05}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="price" className="label">Precio actual *</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true">$</span>
                      <input id="price" name="price" type="number" min="0" step="any" inputMode="decimal" value={form.price} onChange={handleNumberChange} className={`input pl-8 ${inputErr('price')}`} placeholder="45900" aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? 'price-error' : undefined} />
                    </div>
                    <FieldError id="price-error" message={errors.price} />
                    {priceNum > 0 && !errors.price && <p className="mt-1 text-xs text-neutral-500">Se mostrará como <strong className="text-primary-900">{formatPrice(priceNum)}</strong></p>}
                  </div>

                  <div>
                    <label htmlFor="originalPrice" className="label">Precio anterior</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true">$</span>
                      <input id="originalPrice" name="originalPrice" type="number" min="0" step="any" inputMode="decimal" value={form.originalPrice} onChange={handleNumberChange} className="input pl-8" placeholder="59900" />
                    </div>
                    {discountPct > 0 && <p className="mt-1 text-xs font-medium text-green-700">Descuento del {discountPct}%{!form.isOnSale && ' · activa “En oferta” para destacarlo'}</p>}
                    {originalInvalid && <p className="mt-1 text-xs text-accent-700">El precio anterior debería ser mayor que el actual para mostrarse tachado.</p>}
                  </div>

                  <div>
                    <label htmlFor="stock" className="label">Stock *</label>
                    <input id="stock" name="stock" type="number" min="0" inputMode="numeric" value={form.stock} onChange={handleNumberChange} className={`input ${inputErr('stock')}`} placeholder="25" aria-invalid={Boolean(errors.stock)} aria-describedby={errors.stock ? 'stock-error' : undefined} />
                    <FieldError id="stock-error" message={errors.stock} />
                  </div>

                  <div>
                    <label htmlFor="minStock" className="label">Stock mínimo de alerta</label>
                    <input id="minStock" name="minStock" type="number" min="0" inputMode="numeric" value={form.minStock} onChange={handleNumberChange} className="input" placeholder="5" />
                    <p className="mt-1 text-xs text-neutral-500">Te avisamos en el dashboard cuando el stock llegue a este número.</p>
                  </div>
                </div>
              </Card>

              <Card icon={Layers} title="Características y especificaciones" delay={0.1}>
                <div className="space-y-7">
                  <div>
                    <label htmlFor="warranty" className="label">Garantía</label>
                    <input id="warranty" name="warranty" type="text" value={form.warranty} onChange={handleChange} className="input" placeholder="Ej: Garantía de satisfacción del fabricante" />
                  </div>

                  <div>
                    <label htmlFor="feature-input" className="label">Características destacadas</label>
                    <div className="flex gap-2">
                      <input id="feature-input" type="text" value={featureInput} onChange={(e) => setFeatureInput(e.target.value)} onKeyDown={onEnter(addFeature)} className="input" placeholder="Ej: Alto poder cubriente" />
                      <button type="button" onClick={addFeature} className="btn-secondary flex-shrink-0 px-3.5" aria-label="Agregar característica"><Plus className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                    {form.features.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {form.features.map((feature, index) => (
                          <li key={feature} className="inline-flex items-center gap-1 rounded-full border border-accent-300 bg-accent-100 py-1 pl-3.5 pr-1 text-sm text-accent-800">
                            {feature}
                            <button type="button" onClick={() => removeFeature(index)} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-accent-200" aria-label={`Quitar ${feature}`}><X className="h-3.5 w-3.5" aria-hidden="true" /></button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <span className="label">Especificaciones técnicas</span>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input type="text" value={specKey} onChange={(e) => setSpecKey(e.target.value)} onKeyDown={onEnter(addSpecification)} className="input" placeholder="Clave (Ej: Rendimiento)" aria-label="Clave de la especificación" />
                      <input type="text" value={specValue} onChange={(e) => setSpecValue(e.target.value)} onKeyDown={onEnter(addSpecification)} className="input" placeholder="Valor (Ej: 40 m² por galón)" aria-label="Valor de la especificación" />
                      <button type="button" onClick={addSpecification} className="btn-secondary flex-shrink-0 px-3.5" aria-label="Agregar especificación"><Plus className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                    {Object.keys(form.specifications).length > 0 && (
                      <dl className="mt-3 divide-y divide-dark-border overflow-hidden rounded-xl border border-dark-border">
                        {Object.entries(form.specifications).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between gap-3 bg-white-soft px-4 py-2.5">
                            <div className="min-w-0 text-sm"><dt className="inline font-medium text-primary-900">{key}: </dt><dd className="inline text-neutral-700">{value}</dd></div>
                            <button type="button" onClick={() => removeSpecification(key)} className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-red-50 hover:text-red-600" aria-label={`Quitar ${key}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                </div>
              </Card>

              <Card icon={Tag} title="SEO" delay={0.15}>
                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="space-y-5">
                    <div>
                      <div className="mb-1 flex items-center justify-between"><label htmlFor="metaTitle" className="label !mb-0">Meta title</label><Counter value={form.metaTitle} ideal={60} max={200} /></div>
                      <input id="metaTitle" name="metaTitle" type="text" value={form.metaTitle} onChange={handleChange} className="input" maxLength={200} placeholder={`${form.name || 'Nombre del producto'} | ${COMPANY}`} />
                    </div>
                    <div>
                      <div className="mb-1 flex items-center justify-between"><label htmlFor="metaDescription" className="label !mb-0">Meta description</label><Counter value={form.metaDescription} ideal={160} max={300} /></div>
                      <textarea id="metaDescription" name="metaDescription" value={form.metaDescription} onChange={handleChange} className="input min-h-[90px] resize-y" maxLength={300} placeholder="Descripción para motores de búsqueda" />
                    </div>
                  </div>
                  <div>
                    <p className="label">Así se verá en Google</p>
                    <div className="rounded-xl border border-dark-border bg-white-soft p-4">
                      <p className="truncate text-xs text-neutral-500">{SITE_HOST} › producto › {form.slug || '…'}</p>
                      <p className="mt-0.5 line-clamp-1 text-lg text-blue-700">{form.metaTitle || `${form.name || 'Nombre del producto'} | ${COMPANY}`}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-neutral-600">{form.metaDescription || form.shortDescription || 'La descripción del producto aparecerá aquí.'}</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="min-w-0 space-y-6 lg:space-y-8">
              <Card icon={Tag} title="Categoría y estado" delay={0.05}>
                <div className="space-y-5">
                  <div>
                    <label htmlFor="categoryId" className="label">Categoría *</label>
                    <select id="categoryId" name="categoryId" value={form.categoryId} onChange={handleChange} className={`input ${inputErr('categoryId')}`} aria-invalid={Boolean(errors.categoryId)} aria-describedby={errors.categoryId ? 'categoryId-error' : undefined}>
                      <option value="">Seleccionar categoría</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                    <FieldError id="categoryId-error" message={errors.categoryId} />
                  </div>

                  <div className="space-y-2.5">
                    <ToggleRow label="Producto activo" hint="Visible en la tienda" checked={form.isActive} onChange={() => toggleField('isActive')} />
                    <ToggleRow label="Destacado" hint="Aparece en secciones destacadas" checked={form.isFeatured} onChange={() => toggleField('isFeatured')} />
                    <ToggleRow label="Nuevo" hint="Muestra la etiqueta NUEVO" checked={form.isNew} onChange={() => toggleField('isNew')} />
                    <ToggleRow label="En oferta" hint="Resalta el descuento" checked={form.isOnSale} onChange={() => toggleField('isOnSale')} />
                  </div>
                </div>
              </Card>

              <Card icon={ImageIcon} title="Imágenes" delay={0.1}>
                <label
                  onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  className={`block w-full cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-colors focus-within:border-accent-500 ${dragging ? 'border-accent-500 bg-accent-50' : 'border-dark-border bg-white-soft hover:border-accent-500 hover:bg-accent-50'}`}
                >
                  <Upload className="mx-auto mb-2 h-8 w-8 text-neutral-600" aria-hidden="true" />
                  <p className="text-sm font-medium text-primary-900">Arrastra imágenes aquí o haz clic</p>
                  <p className="text-xs text-neutral-500">PNG, JPG, WebP · máx. {MAX_IMAGE_MB} MB cada una</p>
                  <input type="file" multiple accept="image/*" onChange={handleImageChange} className="sr-only" />
                </label>

                {previews.length > 0 && (
                  <>
                    <ul className="mt-4 grid grid-cols-2 gap-3">
                      {previews.map((preview, index) => (
                        <li key={`${preview}-${index}`} className="group relative aspect-square overflow-hidden rounded-xl border border-dark-border bg-neutral-100">
                          <img src={preview} alt={`Imagen ${index + 1} del producto`} className="h-full w-full object-cover" />
                          {index === 0 && (
                            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-accent-500 px-2 py-0.5 text-xs font-bold text-primary-900">
                              <Star className="h-3 w-3 fill-current" aria-hidden="true" /> Principal
                            </span>
                          )}
                          <div className="absolute inset-0 flex items-end justify-center gap-2 bg-gradient-to-t from-primary-950/60 via-transparent to-transparent p-2 opacity-100 transition-opacity focus-within:opacity-100 md:opacity-0 md:group-hover:opacity-100">
                            {index !== 0 && (
                              <button type="button" onClick={() => setMainImage(index)} className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/95 text-primary-900 hover:bg-white" aria-label={`Hacer principal la imagen ${index + 1}`} title="Hacer principal"><Star className="h-4 w-4" aria-hidden="true" /></button>
                            )}
                            <button type="button" onClick={() => removeImage(index)} className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/95 text-red-600 hover:bg-white" aria-label={`Quitar imagen ${index + 1}`} title="Quitar"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-center text-xs text-neutral-500">La primera imagen es la principal.</p>
                  </>
                )}
              </Card>
            </div>
          </div>

          {/* Barra de acciones */}
          <div className="sticky bottom-4 z-20">
            <div className="surface flex flex-col gap-3 p-3 shadow-card-hover sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className={`text-sm ${dirty ? 'font-medium text-primary-900' : 'text-neutral-500'}`} aria-live="polite">
                {dirty ? 'Tienes cambios sin guardar' : isEditing ? 'No hay cambios pendientes' : 'Completa los campos obligatorios'}
              </p>
              <div className="flex gap-3">
                <Link to="/admin/productos" className="btn-secondary flex-1 sm:flex-none">Cancelar</Link>
                <button type="submit" disabled={saving} className="btn-primary flex-1 sm:flex-none">
                  {saving ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Guardando…</> : <><Save className="h-5 w-5" aria-hidden="true" /> {isEditing ? 'Guardar cambios' : 'Crear producto'}</>}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </MotionConfig>
  )
}