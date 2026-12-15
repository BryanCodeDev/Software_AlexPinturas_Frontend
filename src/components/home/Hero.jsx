import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle, Palette, Pause, Play, Truck } from 'lucide-react'

const images = {
  store: '/assets/images/herosection.webp',
  brand: '/assets/images/herosection2.webp',
}

const slides = ['Pinturas para tus espacios', 'Soluciones en pintura y ferretería']

const WHATSAPP = `https://wa.me/573058136741?text=${encodeURIComponent('Hola, necesito asesoría para mi proyecto de pintura.')}`

const perks = [
  { icon: Palette, text: 'Colores para cada proyecto' },
  { icon: Truck, text: 'Envío gratis desde $100.000' },
  { icon: MessageCircle, text: 'WhatsApp 24/7' },
]

const stats = [
  { value: '2020', label: 'año en que nacimos' },
  { value: '5', label: 'sectores atendidos' },
  { value: '24/7', label: 'atención por WhatsApp' },
]

/* Entrada escalonada del texto: se repite cada vez que vuelve la diapositiva */
const group = {
  hide: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
}
const item = {
  hide: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

const slideClass = (active) =>
  `col-start-1 row-start-1 min-w-0 transition-[opacity,visibility] duration-700 ${active ? 'visible opacity-100' : 'invisible opacity-0'}`

const btnYellow =
  'group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-accent-500 px-7 py-3 font-semibold text-primary-900 shadow-accent-lg transition-all hover:-translate-y-0.5 hover:bg-accent-400 focus-visible:outline-white active:scale-[0.98]'
const btnGhost =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-white/60 px-7 py-3 font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-white hover:text-primary-900 focus-visible:outline-white active:scale-[0.98]'
const control =
  'flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-accent-500 hover:text-accent-500 focus-visible:outline-accent-500'

export default function Hero() {
  const reducedMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  const autoplay = playing && !reducedMotion
  const paused = hovered || focused
  const goTo = (next) => setIndex((next + slides.length) % slides.length)

  const handlePanEnd = (_, info) => {
    if (Math.abs(info.offset.x) < 60 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return
    goTo(index + (info.offset.x < 0 ? 1 : -1))
  }

  return (
    <section className="bg-primary-950" aria-label="Destacados" aria-roledescription="carrusel">
      <div
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(e) => e.target.matches(':focus-visible') && setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {/* Las dos diapositivas comparten celda: la altura no salta al cambiar */}
        <motion.div onPanEnd={handlePanEnd} style={{ touchAction: 'pan-y' }} className="grid overflow-hidden max-h-[520px]">
          {/* ───── 1. Foto de tienda + mensaje ───── */}
          <div className={slideClass(index === 0)} role="group" aria-roledescription="diapositiva" aria-label={`1 de ${slides.length}`}>
            <div className="relative flex h-full flex-col lg:h-auto lg:flex-row lg:items-center">
              <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:h-[520px] lg:absolute lg:inset-0 lg:aspect-auto">
                <img
                  src={images.store}
                  alt="Tienda de pinturas con canecas, rodillo, brochas y herramientas"
                  fetchpriority="high"
                  draggable="false"
                  className={`h-full w-full object-cover object-[82%_center] transition-transform duration-[8000ms] ease-out lg:object-right ${index === 0 ? 'scale-110 lg:scale-105' : 'scale-100'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-transparent to-transparent lg:bg-gradient-to-r lg:from-primary-950/90 lg:via-primary-950/50 lg:via-40% lg:to-transparent lg:to-70%" aria-hidden="true" />
              </div>

              <div className="container-custom relative w-full pb-6 pt-2 lg:py-6">
                <motion.div variants={group} initial="hide" animate={index === 0 ? 'show' : 'hide'} className="max-w-xl">
                  <motion.p variants={item} className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary-900">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-900 opacity-40" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-900" />
                    </span>
                    Facatativá · Cundinamarca
                  </motion.p>

                  <motion.h1 variants={item} className="font-display text-4xl font-bold uppercase leading-[1.02] tracking-tight text-white sm:text-5xl xl:text-5xl">
                    Pinturas que transforman{' '}
                    <span className="relative inline-block text-accent-500">
                      tus espacios
                      {/* Brochazo que se dibuja bajo el texto */}
                      <svg className="absolute -bottom-3 left-0 h-3 w-full" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
                        <motion.path
                          d="M4 9C70 3 180 2 296 6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="6"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: index === 0 ? 1 : 0 }}
                          transition={{ delay: 0.7, duration: 0.8, ease: 'easeOut' }}
                        />
                      </svg>
                    </span>
                  </motion.h1>

                  <motion.p variants={item} className="mt-4 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
                    Pinturas y ferretería para proyectos automotrices, del hogar, industriales y comerciales. Te ayudamos a elegir bien.
                  </motion.p>

                  <motion.div variants={item} className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <Link to="/tienda" className={btnYellow}>
                      Ver productos
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                    <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={btnGhost}>
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Pedir asesoría
                    </a>
                  </motion.div>

                  <motion.ul variants={item} className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85" aria-label="Ventajas">
                    {perks.map(({ icon: Icon, text }) => (
                      <li key={text} className="flex items-center gap-2">
                        <Icon className="h-4 w-4 flex-shrink-0 text-accent-500" aria-hidden="true" />
                        {text}
                      </li>
                    ))}
                  </motion.ul>
                </motion.div>
              </div>
            </div>
          </div>

          {/* ───── 2. Banner de marca: se muestra completo, sin recortes ───── */}
          <div className={slideClass(index === 1)} role="group" aria-roledescription="diapositiva" aria-label={`2 de ${slides.length}`}>
            <div className="relative flex h-full flex-col justify-center overflow-hidden lg:block lg:h-[520px]">
              <Link to="/tienda" className="relative block lg:absolute lg:inset-0">
                <img
                  src={images.brand}
                  alt="ALEX Pinturas & Asociados: soluciones en pintura y ferretería para cada proyecto. Pintura automotriz, residencial, industrial, ferretería y herramientas. Ver productos."
                  draggable="false"
                  className="aspect-[1672/941] w-full object-cover lg:aspect-auto lg:h-full"
                />
              </Link>
              <div className="relative px-4 py-8 text-center lg:hidden">
                <h2 className="font-display text-2xl font-bold text-white">Todo en un solo lugar</h2>
                <p className="mx-auto mt-2 max-w-sm text-white/80">Pinturas, recubrimientos, accesorios y herramientas para cada proyecto.</p>
                <div className="mx-auto mt-5 flex max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
                  <Link to="/tienda" className={btnYellow}>Ver productos <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={btnGhost}>Pedir asesoría</a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ───── Controles ───── */}
        <div className="border-t border-white/10">
            <div className="container-custom flex h-10 items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {slides.map((label, i) => (
                <button key={label} onClick={() => goTo(i)} className="flex h-11 items-center focus-visible:outline-accent-500" aria-label={`Ver: ${label}`} aria-current={index === i}>
                  <span className={`block h-1.5 overflow-hidden rounded-full transition-all duration-500 ${index === i ? 'w-16 bg-white/25' : 'w-6 bg-white/40'}`}>
                    {index === i && (
                      <span
                        className={`block h-full origin-left bg-accent-500 ${autoplay ? 'animate-hero-progress' : ''}`}
                        style={{ animationPlayState: paused ? 'paused' : 'running' }}
                        onAnimationEnd={() => goTo(index + 1)}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {!reducedMotion && (
                <button onClick={() => setPlaying(!playing)} className={control} aria-label={playing ? 'Pausar carrusel' : 'Reproducir carrusel'}>
                  {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                </button>
              )}
              <button onClick={() => goTo(index - 1)} className={control} aria-label="Anterior">
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button onClick={() => goTo(index + 1)} className={control} aria-label="Siguiente">
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cifras */}
      <div className="bg-white">
        <ul className="container-custom grid grid-cols-3 divide-x divide-dark-border">
          {stats.map((s) => (
              <li key={s.label} className="px-2 py-3 text-center sm:px-6 sm:py-5">
              <span className="block font-display text-2xl font-bold text-primary-900 sm:text-3xl">{s.value}</span>
              <span className="block text-xs leading-snug text-neutral-600 sm:text-sm">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="h-1 bg-accent-500" aria-hidden="true" />
    </section>
  )
}