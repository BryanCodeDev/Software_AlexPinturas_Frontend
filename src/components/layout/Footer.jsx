import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Facebook, Instagram, Mail, Phone, MapPin, Truck, ShieldCheck, Headphones, RotateCcw, Lock } from 'lucide-react'

const TikTokIcon = ({ className, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path d="M12 2.04c5.49 0 8.68 1.76 9.87 4.27 1.25 2.63.24 5.76-2.19 7.25-.54.33-1.42.29-1.95-.19l-.01-.01c-4.12-3.64-9.1-2.13-11.83 2.02C4.96 15.29 2.34 18.88 2.12 21.96c-.23 3.17-2.57 3.26-3.69 1.1C-1.29 20.16 1.74 14.37 3.86 10.28c1.31-2.52 3.06-3.28 4.72-2.95.86.18 1.48 1.06 1.32 1.94-.17.93-1.17 1.58-1.73 1.33-1.1-.49-1.72-1.77-1.45-2.96.25-1.11 1.42-2.01 2.5-2.22.17-.03.28-.21.23-.39-.67-2.27 1.52-4.02 3.43-4.65 2.2-.73 4.38-.29 6.05 2.47 1.46 2.43 1.15 5.72-1.01 7.23-.69.48-1.24 1.05-1.24 1.78 0 .69.53 1.23 1.18 1.23.16 0 .26-.08.32-.17.05-.07 3.17-4.11 6.54-1.82 1.38.96 2.18 2.41 2.18 3.86 0 1.17-.65 2.17-1.52 2.73-1.09.71-2.41.97-3.63.67-3.14-.78-5.3-4.24-5.3-8.25 0-2.05.57-3.96 1.55-5.52 1.19-1.85 2.97-2.92 5.1-3.07.72-.05 1.43.04 2.07.37 1.22.63 1.74 2.08 1.34 3.39-.38 1.24-1.29 2.24-2.36 2.7-.78.34-1.58.48-2.39.38-1.41-.18-2.73-.91-3.79-2.05-1.14-1.23-1.91-2.81-2.07-4.55-.15-1.57.63-3.06 1.87-4.04 1.05-.83 2.32-1.16 3.61-.84 1.19.29 2.27.99 3.09 2.08"/>
  </svg>
)
import { categoryService } from '../../services/products'

const footerLinks = {
  tienda: [
    { label: 'Todos los productos', href: '/tienda' },
    { label: 'Ofertas', href: '/tienda?category=ofertas' },
    { label: 'Novedades', href: '/tienda?sort=newest' },
    { label: 'Más vendidos', href: '/tienda?sort=best-sellers' },
    { label: 'Marcas', href: '/#marcas' },
  ],
  ayuda: [
    { label: 'Preguntas frecuentes', href: '/contacto#faq' },
    { label: 'Envíos y entregas', href: '/contacto#shipping' },
    { label: 'Cambios y devoluciones', href: '/cambios-devoluciones' },
    { label: 'Contacto', href: '/contacto' },
  ],
  empresa: [
    { label: 'Nosotros', href: '/nosotros' },
    { label: 'Cobertura y envíos', href: '/contacto#shipping' },
  ],
  legal: [
    { label: 'Política de privacidad', href: '/politica-privacidad' },
    { label: 'Términos y condiciones', href: '/terminos' },
    { label: 'Política de cambios/devoluciones', href: '/cambios-devoluciones' },
    { label: 'Tratamiento de datos', href: '/tratamiento-datos' },
  ],
}

const socialLinks = [
  { icon: Instagram, href: 'https://www.instagram.com/alexpinturass.a.s/', label: 'Instagram' },
  { icon: Facebook, href: 'https://www.facebook.com/people/Alex-Pinturas-SAS/100090631856903/?ref=NONE_xav_ig_profile_page_web#', label: 'Facebook' },
  { icon: TikTokIcon, href: 'https://www.tiktok.com/@alexpinturass.a.s', label: 'TikTok' },
]

const trustItems = [
  { icon: Lock, title: 'Pago seguro', desc: 'Protección SSL y Mercado Pago' },
  { icon: ShieldCheck, title: 'Productos seleccionados', desc: 'Pintura y ferretería' },
  { icon: Headphones, title: 'Atención personalizada', desc: 'WhatsApp 24/7' },
  { icon: Truck, title: 'Envíos a tu puerta', desc: 'Gratis desde $100.000' },
  { icon: RotateCcw, title: 'Cambios y devoluciones', desc: 'Consulta nuestra política' },
]

const contactInfo = [
  { icon: MapPin, text: 'Calle 77 # 16A – 38, Facatativá', href: 'https://www.google.com/maps/search/?api=1&query=Calle+77+%2316A-38+Facatativ%C3%A1+Cundinamarca', external: true },
  { icon: Phone, text: '+57 305 8136741', href: 'tel:+573058136741' },
]

function FooterColumn({ title, links }) {
  return (
    <div>
      <h3 className="font-display font-semibold text-white text-sm tracking-wide mb-4">{title}</h3>
      <ul className="space-y-2.5">
        {links.map(link => (
          <li key={link.href}>
            <Link to={link.href} className="inline-block py-1 text-neutral-300 hover:text-white transition-colors text-sm">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getAll({ active: true, root: true })
        setCategories(data.categories || [])
      } catch (err) {
        console.error('Error fetching categories for footer:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  return (
    <footer className="bg-black" role="contentinfo">
      <h2 className="sr-only">Información del sitio</h2>
      <div className="border-b border-white/10">
        <div className="container-custom py-8">
          <ul className="grid grid-cols-2 md:grid-cols-5 gap-6" role="list">
            {trustItems.map((item) => (
              <li key={item.title} className="flex flex-col items-center text-center gap-2 last:col-span-2 md:last:col-span-1 md:items-start md:text-left md:flex-row md:gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-accent-400" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-white text-xs sm:text-sm">{item.title}</p>
                  <p className="text-neutral-400 text-xs hidden md:block">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-custom py-14 lg:py-20">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-x-6 gap-y-10 lg:gap-x-8">
<div className="col-span-2 md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4" aria-label="ALEX Pinturas &amp; Asociados S.A.S. - Inicio">
              <img src="/assets/images/Logo.webp" alt="ALEX Pinturas" className="w-10 h-10" />
              <span className="font-display font-bold text-lg sm:text-xl leading-tight text-white">ALEX Pinturas &amp; Asociados S.A.S.</span>
            </Link>
            <p className="text-primary-300 text-sm leading-relaxed mb-6 max-w-xs">
              Venta y distribución de productos de ferretería y pintura en Facatativá, Cundinamarca. Envíos a todo Colombia.
            </p>
            <div className="flex gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors duration-200"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Tienda" links={footerLinks.tienda} />
          {loading ? (
            <div>
              <h3 className="font-display font-semibold text-white text-sm tracking-wide mb-4">Categorías</h3>
              <ul className="space-y-3" aria-busy="true">
                {[...Array(4)].map((_, i) => (
                  <li key={i}>
                    <div className="h-4 bg-white/10 rounded w-24 animate-pulse" />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <FooterColumn
              title="Categorías"
              links={categories.map(cat => ({
                label: cat.name,
                href: `/categoria/${cat.slug}`
              }))}
            />
          )}
          <FooterColumn title="Ayuda" links={footerLinks.ayuda} />
          <FooterColumn title="Empresa" links={footerLinks.empresa} />
        </div>

        <div className="mt-12 pt-10 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            {contactInfo.map((info, index) => (
              <div key={index} className="flex items-start gap-3 mb-3 last:mb-0">
                <info.icon className="w-4 h-4 text-accent-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
                {info.href ? (
                  <a
                    href={info.href}
                    className="py-0.5 text-sm text-neutral-300 transition-colors hover:text-white"
                    {...(info.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {info.text}
                  </a>
                ) : (
                  <p className="text-neutral-300 text-sm">{info.text}</p>
                )}
              </div>
            ))}
          </div>

          <div className="w-full md:max-w-sm md:justify-self-end">
            <h3 className="font-display text-base font-semibold text-white">¿No sabes qué pintura necesitas?</h3>
            <p className="mb-4 mt-1 text-sm text-neutral-400">Cuéntanos tu proyecto y te orientamos por WhatsApp, a cualquier hora.</p>
            <a
              href={`https://wa.me/573058136741?text=${encodeURIComponent('Hola, necesito asesoría para mi proyecto de pintura.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full sm:w-auto"
            >
              Pedir asesoría
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-custom py-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-neutral-400 text-xs">
            © {currentYear} ALEX Pinturas &amp; Asociados S.A.S. Todos los derechos reservados.
          </p>
          <nav aria-label="Enlaces legales" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {footerLinks.legal.map(link => (
              <Link key={link.href} to={link.href} className="inline-block py-1 text-neutral-400 hover:text-white transition-colors text-xs">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}