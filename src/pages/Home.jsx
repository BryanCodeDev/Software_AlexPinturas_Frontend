import { useState, useEffect } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowRight, ChevronRight, Palette, Brush, PaintRoller, PaintBucket, CassetteTape, Droplets, Layers, Hammer, Wrench, Droplet,
  Search, MessageCircle, PackageCheck, ClipboardCheck, Award, Truck, Phone, MapPin, Headphones,
} from 'lucide-react'
import SEO from '../components/seo/SEO'
import Hero from '../components/home/Hero'
import ProductCard from '../components/products/ProductCard'
import { categoryService, productService } from '../services/products'

/* ───────────────────────── Piezas compartidas ───────────────────────── */

const SECTION = 'py-14 sm:py-16 lg:py-24'
const H2 = 'font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl'

/* Entrada al hacer scroll (MotionConfig de Home respeta «reducir movimiento») */
const reveal = (delay = 0, margin = '-50px') => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin },
  transition: { duration: 0.5, delay },
})

/* Subrayado amarillo: el amarillo solo no se lee sobre fondo claro */
const Mark = ({ children }) => (
  <span className="underline decoration-[#FFC400] decoration-4 underline-offset-[6px]">{children}</span>
)

const Eyebrow = ({ children, dark = false, center = false }) => (
  <span className={`mb-3 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] ${dark ? 'text-[#FFC400]' : 'text-accent-700'}`}>
    <span className="h-px w-8 bg-[#FFC400]" aria-hidden="true" />
    {children}
    {center && <span className="h-px w-8 bg-[#FFC400]" aria-hidden="true" />}
  </span>
)

const ctaPrimary =
  'group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-7 py-3 font-semibold text-[#171717] transition-colors hover:bg-[#e6b000]'
const ctaDark =
  'group inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-black px-7 py-3 font-semibold text-white transition-colors hover:bg-[#FFC400] hover:text-black'
const Arrow = () => (
  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
)

/* ───────────────────────── 1. Categorías ───────────────────────── */

// Reglas en orden de prioridad; se compara sin tildes ni mayúsculas.
const iconRules = [
  [/brocha|pincel/, Brush],
  [/rodillo|aplicador/, PaintRoller],
  [/solvente|disolvente|thinner/, Droplets],
  [/masilla|empaste|lija|abrasivo/, Layers],
  [/cinta|adhesivo/, CassetteTape],
  [/plastico|nylon|lona/, PaintBucket],
  [/herramienta/, Wrench],
  [/ferreteri|tornillo|clavo|tuerca/, Hammer],
  [/pintura|esmalte|laca|vinilo/, Palette],
  [/otro|variado/, Droplet],
]

function getCategoryIcon(name, slug) {
  const text = `${name || ''} ${slug || ''}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const match = iconRules.find(([re]) => re.test(text))
  return match ? match[1] : Palette
}

function CategoriesHeader() {
  return (
    <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
      <Eyebrow center>Pinturas · Ferretería</Eyebrow>
      <h2 className={`${H2} mb-3 text-black`}>Encuentra todo para tu proyecto</h2>
      <p className="text-base text-neutral-600">
        Pinturas, esmaltes, brochas, rodillos y ferretería para trabajos automotriz, residencial, industrial y comercial.
      </p>
    </div>
  )
}

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    categoryService
      .getAll({ active: true, root: true })
      .then((data) => { if (alive) setCategories(data.categories || []) })
      .catch((err) => { console.error('Error fetching categories:', err); if (alive) setError(err.message) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  if (loading) {
    return (
      <section className={`bg-white ${SECTION}`} aria-busy="true" aria-label="Cargando categorías">
        <div className="container-custom">
          <CategoriesHeader />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-neutral-200 bg-neutral-100 p-5 sm:p-6">
                <div className="mb-4 h-12 w-12 rounded-xl bg-neutral-200 sm:h-14 sm:w-14" aria-hidden="true" />
                <div className="mb-2 h-5 w-3/4 rounded bg-neutral-200" />
                <div className="mb-2 h-4 w-full rounded bg-neutral-200" />
                <div className="h-4 w-1/2 rounded bg-neutral-200" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  /* Sin categorías o con error: camino directo al catálogo */
  if (error || categories.length === 0) {
    return (
      <section className={`bg-white ${SECTION}`}>
        <div className="container-custom">
          <CategoriesHeader />
          <div className="text-center">
            <Link to="/tienda" className={ctaDark}>Ver todo el catálogo <Arrow /></Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className={`bg-white ${SECTION}`} aria-label="Categorías">
      <div className="container-custom">
        <motion.div {...reveal()}><CategoriesHeader /></motion.div>

        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {categories.map((category, index) => {
            const Icon = getCategoryIcon(category.name, category.slug)
            return (
              <motion.li key={category.id} {...reveal(Math.min(index, 7) * 0.06)}>
                <Link
                  to={`/categoria/${category.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#FFC400] hover:shadow-xl hover:shadow-[#FFC400]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] sm:p-6"
                >
                  <span className="absolute left-0 top-0 h-1 w-0 bg-[#FFC400] transition-all duration-500 group-hover:w-full" aria-hidden="true" />
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-black transition-colors duration-300 group-hover:bg-[#FFC400] sm:h-14 sm:w-14">
                    <Icon className="h-6 w-6 text-white transition-colors duration-300 group-hover:text-black sm:h-7 sm:w-7" aria-hidden="true" />
                  </div>
                  <h3 className="mb-1.5 font-display text-base font-semibold text-black sm:text-lg">{category.name}</h3>
                  <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-neutral-600">
                    {category.description || 'Descubre nuestra selección'}
                  </p>
                  <span className="flex items-center gap-1 text-sm font-semibold text-black">
                    Ver productos
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </motion.li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ───────────────────────── 2. Productos destacados ───────────────────────── */

function FeaturedProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    productService
      .getFeatured(12)
      .then((data) => { if (alive) setProducts(data.products || []) })
      .catch((error) => console.error('Error loading featured products:', error))
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  if (loading) {
    return (
      <section className={`bg-neutral-100 ${SECTION}`} aria-busy="true" aria-label="Cargando productos destacados">
        <div className="container-custom">
          <div className="mb-10 h-16 w-72 max-w-full animate-pulse rounded-lg bg-neutral-200" aria-hidden="true" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl sm:h-80" />)}
          </div>
        </div>
      </section>
    )
  }

  if (products.length === 0) return null

  return (
    <section className={`bg-neutral-100 ${SECTION}`} aria-labelledby="featured-title">
      <div className="container-custom">
        <motion.div {...reveal()} className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="border-l-4 border-[#FFC400] pl-4 sm:pl-5">
            <h2 id="featured-title" className={`${H2} text-black`}>Productos destacados</h2>
            <p className="mt-2 text-base text-neutral-600">Lo más buscado en pinturas y ferretería.</p>
          </div>
          <Link to="/tienda" className={`${ctaDark} w-full sm:w-auto`}>Ver todo el catálogo <Arrow /></Link>
        </motion.div>

        <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((product, index) => (
            <motion.li key={product.id} {...reveal(Math.min(index, 4) * 0.05, '-100px')}>
              <ProductCard product={product} variant="featured" />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────────────────────── Elegir por proyecto ───────────────────────── */

const projects = [
  { icon: Wrench, title: 'Automotriz', desc: 'Poliuretanos, poliésteres, lacas, masillas y fondos para latonería y pintura.' },
  { icon: PaintRoller, title: 'Hogar y arquitectura', desc: 'Vinilos y esmaltes para paredes, techos, interiores y exteriores.' },
  { icon: Layers, title: 'Industrial', desc: 'Recubrimientos para proteger estructuras, metales y equipos.' },
  { icon: Hammer, title: 'Ferretería', desc: 'Herramientas, brochas, rodillos y accesorios para terminar el trabajo.' },
]

function Projects() {
  return (
    <section className={`bg-white ${SECTION} !pt-0`} aria-labelledby="projects-title">
      <div className="container-custom">
        <motion.div {...reveal()} className="mb-8 sm:mb-10">
          <p className="eyebrow mb-3">Asesoría por proyecto</p>
          <h2 id="projects-title" className={`${H2} text-black`}>¿Qué vas a pintar?</h2>
        </motion.div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {projects.map(({ icon: Icon, title, desc }, index) => (
            <motion.li key={title} {...reveal(index * 0.07)}>
              <a
                href={`https://wa.me/573001027616?text=${encodeURIComponent(`Hola, necesito asesoría para un proyecto: ${title}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group card flex h-full flex-col p-5 sm:p-6"
              >
                <span className="icon-tile mb-4"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                <span className="mb-1.5 font-display text-lg font-semibold text-black">{title}</span>
                <span className="mb-4 flex-1 text-sm leading-relaxed text-neutral-600">{desc}</span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-black">
                  Pedir asesoría <Arrow />
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────────────────────── 3. Cómo comprar ───────────────────────── */

const steps = [
  { title: 'Elige tus productos', desc: 'Explora pinturas, esmaltes, brochas, rodillos y ferretería.', icon: Search },
  { title: 'Recibe asesoría', desc: 'Te ayudamos a elegir el color y el material según tu proyecto.', icon: MessageCircle },
  { title: 'Confirma y recibe', desc: 'Paga con Mercado Pago o coordina por WhatsApp.', icon: PackageCheck },
  { title: 'Verifica tu compra', desc: 'Revisa tu pedido al recibirlo y, si algo no está bien, escríbenos.', icon: ClipboardCheck },
]

function HowItWorks() {
  return (
    <section className={`bg-white ${SECTION}`} aria-labelledby="how-title">
      <div className="container-custom">
        <motion.div {...reveal()} className="mb-10 text-center sm:mb-14">
          <h2 id="how-title" className={`${H2} mb-3 text-black`}>Así de fácil <Mark>comprar</Mark></h2>
          <p className="mx-auto max-w-xl text-base text-neutral-600">En 4 pasos y con acompañamiento de principio a fin.</p>
        </motion.div>

        {/* Móvil: lista vertical compacta. Desde sm: columnas centradas */}
        <ol className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-6">
          {steps.map(({ title, desc, icon: Icon }, index) => (
            <motion.li
              key={title}
              {...reveal(index * 0.1)}
              className="relative flex items-start gap-4 sm:flex-col sm:items-center sm:text-center"
            >
              {index < steps.length - 1 && (
                <div className="absolute left-[calc(50%+2.5rem)] right-[calc(-50%+2.5rem)] top-8 hidden border-t-2 border-dashed border-neutral-300 lg:block" aria-hidden="true" />
              )}
              <div className="relative z-10 flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-black shadow-lg sm:mb-5 sm:h-16 sm:w-16">
                <Icon className="h-6 w-6 text-white sm:h-7 sm:w-7" aria-hidden="true" />
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#FFC400] text-sm font-bold text-[#171717] ring-4 ring-white" aria-hidden="true">
                  {index + 1}
                </span>
              </div>
              <div>
                <h3 className="mb-1 font-display text-lg font-semibold text-black sm:mb-2">{title}</h3>
                <p className="max-w-[18rem] text-sm leading-relaxed text-neutral-600">{desc}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ───────────────────────── 4. Confianza ───────────────────────── */

const trustItems = [
  { icon: Award, title: 'Desde 2020 contigo', desc: 'Nacimos en Facatativá, entre pintura, ferretería y atención cercana.' },
  { icon: Palette, title: 'Colores para cada proyecto', desc: 'Pinturas, esmaltes, brochas y rodillos para tus espacios.' },
  { icon: Truck, title: 'Envíos a todo Colombia', desc: 'Envío gratis en compras superiores a $100.000.' },
  { icon: Headphones, title: 'Atención 24/7', desc: 'Escríbenos por WhatsApp a cualquier hora, incluso festivos.' },
]

function TrustSection() {
  return (
    <section className={`relative overflow-hidden bg-black ${SECTION}`} aria-labelledby="trust-title">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#FFC400]/25 blur-3xl" aria-hidden="true" />
      <div className="container-custom relative">
        <motion.div {...reveal()} className="mb-10 max-w-2xl sm:mb-12">
          <Eyebrow dark>Por qué ALEX Pinturas</Eyebrow>
          <h2 id="trust-title" className={`${H2} mb-3 text-white`}>Compra con confianza</h2>
          <p className="text-base text-white/75">Asesoría, respaldo y soluciones que se adaptan a tu proyecto.</p>
        </motion.div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map(({ icon: Icon, title, desc }, index) => (
            <motion.li
              key={title}
              {...reveal(index * 0.08, '-100px')}
              className="group relative rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-all duration-300 hover:border-[#FFC400] hover:bg-white/[0.07] sm:p-6"
            >
              <span className="absolute right-5 top-4 font-display text-4xl font-bold text-white/10 transition-colors group-hover:text-[#FFC400]/50" aria-hidden="true">
                0{index + 1}
              </span>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFC400] shadow-lg shadow-[#FFC400]/30 sm:mb-5">
                <Icon className="h-6 w-6 text-[#171717]" aria-hidden="true" />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm leading-relaxed text-white/75">{desc}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────────────────────── 5. Marcas ───────────────────────── */

const brands = [
  'SHERWIN WILLIAMS', 'PINTURAS TOCO', 'DINSOR', 'BERGSTEIN', 'RUST-OLEUM',
  '3M', 'STANLEY', 'BLACK+DECKER', 'BOSCH', 'MAKITA',
]

function Brands() {
  return (
    <section className={`bg-neutral-100 ${SECTION}`} aria-labelledby="brands-title" id="marcas">
      <div className="container-custom">
        <motion.div {...reveal()} className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <h2 id="brands-title" className={`${H2} mb-3 text-black`}>
            Marcas reconocidas, <Mark>en un solo lugar</Mark>
          </h2>
          <p className="text-base text-neutral-600">Pinturas y ferretería de marcas en las que puedes confiar.</p>
        </motion.div>

        {/* 10 marcas: 2 / 3 / 5 columnas, filas completas en escritorio */}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" aria-label="Marcas">
          {brands.map((name, index) => (
            <motion.li
              key={name}
              {...reveal(Math.min(index, 9) * 0.03, '0px')}
              className="flex h-16 items-center justify-center rounded-xl border border-neutral-200 bg-white p-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FFC400] hover:bg-[#FFC400] sm:h-20 sm:p-3"
            >
              <span className="text-center text-xs font-semibold uppercase tracking-wide text-black sm:text-sm">{name}</span>
            </motion.li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-neutral-600">Y otras marcas reconocidas del sector.</p>
      </div>
    </section>
  )
}

/* ───────────────────────── 6. Aliado ───────────────────────── */

const values = ['Calidad', 'Asesoría', 'Color', 'Confianza', 'Servicio']
const formula = ['Buena cobertura', 'Secado rápido', 'Resistencia', 'Acabado profesional']

function AllySection() {
  return (
    <section className={`relative overflow-hidden bg-gradient-to-br from-[#171717] via-[#262626] to-black text-white ${SECTION}`} aria-labelledby="ally-title">
      <span className="pointer-events-none absolute -bottom-10 -right-4 select-none font-display text-[10rem] font-black leading-none text-white/[0.05] sm:text-[16rem] lg:-bottom-16 lg:text-[24rem]" aria-hidden="true">
        ALEX
      </span>

      <div className="container-custom relative grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <motion.div {...reveal()}>
          <Eyebrow dark>Nuestra nueva etapa</Eyebrow>
          <h2 id="ally-title" className={`${H2} mb-5`}>Tu aliado en pintura y ferretería</h2>
          <p className="mb-4 text-base leading-relaxed text-white/85">
            No solo vendemos pinturas y materiales: construimos relaciones de largo plazo con asesoría, respaldo y soluciones que se adaptan a cada proyecto.
          </p>
          <p className="mb-8 text-base leading-relaxed text-white/85">
            Desde 2020 en Facatativá, Cundinamarca, seguimos creciendo para ofrecerte una compra más moderna, confiable y especializada.
          </p>
          <Link to="/nosotros" className={`${ctaPrimary} w-full sm:w-auto`}>Conoce ALEX Pinturas <Arrow /></Link>
        </motion.div>

        <motion.div {...reveal(0.1)} className="space-y-5">
          <div className="rounded-2xl border border-white/20 bg-black/40 p-5 backdrop-blur-sm sm:p-6 lg:p-8">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-white/75">Te ayudamos a elegir</p>
            <p className="mb-4 text-base text-white/90">Asesoría para encontrar el equilibrio entre:</p>
            <ul className="flex flex-wrap gap-2" aria-label="Qué buscamos en cada producto">
              {formula.map((item) => (
                <li key={item} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-black">{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/20 bg-black/40 p-5 backdrop-blur-sm sm:p-6 lg:p-8">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-white/75">Nuestros valores</p>
            <ul className="mb-5 flex flex-wrap gap-2" aria-label="Valores">
              {values.map((v) => (
                <li key={v} className="rounded-full border border-white/30 px-3 py-1 text-sm text-white/90">{v}</li>
              ))}
            </ul>
            <p className="font-display text-xl font-bold sm:text-2xl lg:text-3xl">“Más que pintura, soluciones para cada proyecto.”</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ───────────────────────── 7. Llamada final y contacto ───────────────────────── */

const MAPS = 'https://www.google.com/maps/search/?api=1&query=Calle+77+%2316A-38+Facatativ%C3%A1+Cundinamarca'
const contacts = [
  { icon: Headphones, label: 'Servicio al cliente', value: '(+57) 300 102 7616', href: 'tel:+573001027616' },
  { icon: Phone, label: 'Teléfono fijo', value: '(601) 755 9202', href: 'tel:+576017559202' },
  { icon: Phone, label: 'Teléfono fijo', value: '(601) 373 7118', href: 'tel:+576013737118' },
  { icon: MapPin, label: 'Sede principal', value: 'Calle 77 # 16A – 38, Facatativá, Cundinamarca', href: MAPS, external: true },
]

function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-black py-16 sm:py-20 lg:py-28" aria-labelledby="cta-title">
      <div className="absolute -top-40 left-1/2 h-96 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-[#FFC400]/35 blur-3xl" aria-hidden="true" />
      <div className="container-custom relative">
        <motion.div {...reveal()} className="mx-auto mb-12 max-w-3xl text-center sm:mb-14">
          <h2 id="cta-title" className="mb-4 font-display text-3xl font-bold uppercase leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Pintura y ferretería <span className="text-[#FFC400]">para tu proyecto</span>
          </h2>
          <p className="mb-8 text-base text-white/75 sm:text-lg">
            Descubre nuestros productos con el respaldo y la asesoría de ALEX Pinturas.
          </p>
          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link to="/tienda" className={`${ctaPrimary} px-8 py-3.5 text-base shadow-xl shadow-[#FFC400]/30`}>
              Explorar catálogo <Arrow />
            </Link>
            <Link
              to="/contacto"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-white/60 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-white hover:text-black"
            >
              Contáctanos
            </Link>
          </div>
        </motion.div>

        <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {contacts.map(({ icon: Icon, label, value, href, external }, index) => (
            <motion.li key={`${label}-${value}`} {...reveal(index * 0.06, '0px')}>
              <a
                href={href}
                className="flex h-full min-h-[64px] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-[#FFC400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFC400]"
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#FFC400]">
                  <Icon className="h-5 w-5 text-[#171717]" aria-hidden="true" />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block text-xs uppercase tracking-wider text-white/70">{label}</span>
                  <span className="block text-sm font-semibold text-white">{value}</span>
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────────────────────── Página ───────────────────────── */

export default function Home() {
  return (
    <>
      <SEO
        title="ALEX Pinturas & Asociados | Pinturas y ferretería en Facatativá"
        description="Venta y distribución de pinturas y ferretería en Facatativá, Cundinamarca, para proyectos automotriz, residencial, industrial y comercial. Envíos a todo Colombia."
        type="website"
      />
      <MotionConfig reducedMotion="user">
        <Hero />
        <Categories />
        <Projects />
        <FeaturedProducts />
        <HowItWorks />
        <TrustSection />
        <Brands />
        <AllySection />
        <FinalCta />
      </MotionConfig>
    </>
  )
}