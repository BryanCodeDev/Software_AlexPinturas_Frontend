import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Truck, Shield, RotateCcw, Headphones, Award, Sparkles, Palette } from 'lucide-react'
import SEO from '../components/seo/SEO'

const features = [
  { icon: Palette, title: 'Pasión por el Color', desc: 'Cada producto es elegido con rigor, pensado para transformar, proteger y embellecer tus espacios y superficies.' },
  { icon: Shield, title: 'Marcas reconocidas', desc: 'Trabajamos con marcas del sector para que el acabado responda.' },
  { icon: Headphones, title: 'Asesoramiento Experto', desc: 'Nuestro equipo te ayuda a encontrar la pintura y el material adecuado para cada proyecto.' },
  { icon: Truck, title: 'Envíos a todo Colombia', desc: 'Llegamos a Facatativá, Bojacá, Madrid, Mosquera y Funza. Envío gratis desde $100.000.' },
  { icon: RotateCcw, title: 'Reglas claras', desc: 'Consulta nuestra política de cambios y devoluciones antes de comprar.' },
  { icon: Award, title: 'Para cada proyecto', desc: 'Automotriz, arquitectónico, industrial y ferretería en un mismo lugar.' },
]

const team = [
  { name: 'Equipo ALEX Pinturas', role: 'Fundadores', desc: 'Apasionados por el color, atendiendo desde 2020 a talleres, pintores, empresas y hogares.' },
]

export default function About() {
  return (
    <>
<SEO
    title="Nosotros | ALEX Pinturas &amp; Asociados S.A.S."
    description="Conoce a ALEX Pinturas &amp; Asociados S.A.S.: venta y distribución de productos de ferretería y pintura en Facatativá, Cundinamarca. Soluciones en pintura y ferretería para cada proyecto. Envíos a todo Colombia."
  />

      <div className="min-h-screen bg-white">
        <section className="py-14 sm:py-16 lg:py-24" aria-labelledby="about-hero">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl mx-auto text-center"
            >
              <span className="badge-accent mb-5">Desde 2020 en Cundinamarca</span>
              <h1 id="about-hero" className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-black mb-6 mt-4">
                Más que pintura,<br />
                <span className="underline decoration-accent-500 decoration-[6px] underline-offset-8">
                  soluciones para cada proyecto
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-neutral-800 leading-relaxed max-w-2xl mx-auto">
                ALEX Pinturas &amp; Asociados S.A.S. vende y distribuye pinturas, recubrimientos y ferretería en Facatativá,
                para trabajos automotrices, del hogar, industriales y comerciales.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="py-14 sm:py-16 lg:py-24 bg-cream" aria-labelledby="values-title">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 id="values-title" className="section-title mx-auto mb-4">Lo que nos mueve</h2>
              <p className="text-black/60 max-w-2xl mx-auto">Lo que nos diferencia y nos impulsa cada día a transformar tus espacios.</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((feature, index) => {
                return (
                <motion.article
                    key={feature.title}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="group card p-6 lg:p-8"
                  >
                    <div className="icon-tile mb-4">
                      <feature.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display font-semibold text-xl text-black mb-3">{feature.title}</h3>
                    <p className="text-neutral-800 leading-relaxed">{feature.desc}</p>
                  </motion.article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-16 lg:py-24" aria-labelledby="story-title">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl mx-auto"
            >
              <h2 id="story-title" className="section-title mb-8 text-center">Nuestra historia</h2>
              <div className="prose max-w-none text-black space-y-6">
                <p>
                  ALEX Pinturas &amp; Asociados S.A.S. nació en 2020 con una misión clara: mejorar la experiencia de quienes pintan, protegen y transforman sus espacios en Colombia.
                  Queríamos un lugar donde conseguir el producto correcto fuera fácil, con alguien que te explique cómo usarlo.
                </p>
                <p>
                  Empezamos como un pequeño espacio en Facatativá, donde cada cliente recibía atención personalizada
                  y podía conocer los productos antes de comprar. Esa filosofía —el trato humano, el asesoramiento honesto,
                  la pasión por el color— sigue siendo nuestro núcleo aunque ahora operamos online en toda la región.
                </p>
                <p>
                  Hoy atendemos talleres automotrices, pintores, contratistas, empresas, comercios y hogares,
                  con pinturas, recubrimientos y ferretería para cada tipo de superficie.
                </p>
                <p>
                  Nuestro compromiso va más allá de la venta: te orientamos para elegir el producto adecuado
                  y seguimos disponibles por WhatsApp después de tu compra.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-14 sm:py-16 lg:py-24 bg-cream" aria-labelledby="team-title">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 id="team-title" className="section-title mx-auto mb-4">El equipo</h2>
              <p className="text-black/60 max-w-2xl mx-auto">Personas reales detrás de cada pedido, con pasión por el color y la ferretería.</p>
            </motion.div>

            <div className="mx-auto grid max-w-md grid-cols-1 gap-5">
              {team.map((member, index) => (
                <motion.article
                  key={member.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="p-6 bg-white shadow-card border border-neutral-100 rounded-2xl text-center"
                >
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-neutral-100 to-neutral-50 border border-neutral-200 flex items-center justify-center mx-auto mb-4">
                    <Palette className="w-12 h-12 text-neutral-600" />
                  </div>
                  <h3 className="font-display font-semibold text-xl text-black">{member.name}</h3>
                  <p className="text-neutral-600 text-sm mb-2">{member.role}</p>
                  <p className="text-black/60 text-sm">{member.desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-16 lg:py-24" aria-labelledby="cta-title">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl mx-auto text-center p-8 lg:p-12 bg-white shadow-card border border-neutral-100 rounded-3xl"
            >
              <h2 id="cta-title" className="font-display font-bold text-3xl sm:text-4xl text-black mb-4">
                ¿Listo para transformar tu espacio?
              </h2>
              <p className="text-black/70 mb-8">
                Explora nuestro catálogo de pinturas y ferretería y encuentra lo que tu proyecto necesita.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/tienda" className="btn-primary px-8 py-4 text-lg">
                  Ver catálogo
                </Link>
                <Link to="/contacto" className="btn-outline px-8 py-4 text-lg">
                  Contactarnos
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  )
}