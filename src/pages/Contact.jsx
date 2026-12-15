import { useState } from 'react'
import { motion } from 'framer-motion'
import { Phone, Mail, MapPin, MessageSquare, Send, CheckCircle, Loader2, AlertCircle } from 'lucide-react'
import SEO from '../components/seo/SEO'
import api from '../services/api'
import toast from 'react-hot-toast'

const WHATSAPP_NUMBER = '573058136741'
const PHONE_DISPLAY = '+57 305 8136741'
const ADDRESS = 'Calle 77 # 16A – 38, Facatativá, Cundinamarca'

const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Calle+77+%2316A-38+Facatativ%C3%A1+Cundinamarca'

const contactInfo = [
  { icon: MapPin, title: 'Sede principal', value: ADDRESS, desc: 'Facatativá, Cundinamarca. Ver en el mapa.', href: MAPS_URL },
  { icon: Phone, title: 'WhatsApp', value: PHONE_DISPLAY, desc: 'Mensajes y llamadas las 24 horas', href: `https://wa.me/${WHATSAPP_NUMBER}` },
]

const serviceZones = [
  { zone: 'Facatativá', icon: MapPin, desc: 'Sede principal y atención directa en tienda.' },
  { zone: 'Mosquera', icon: MapPin, desc: 'Entregas en la Sabana y asesoría 24/7 por WhatsApp.' },
  { zone: 'Madrid', icon: MapPin, desc: 'Entregas en la Sabana y atención 24/7.' },
  { zone: 'Funza', icon: MapPin, desc: 'Envíos a domicilio y atención por WhatsApp.' },
  { zone: 'Cundinamarca', icon: Send, desc: 'Llegamos a toda la región. Envío gratis en compras superiores a $100.000.' },
]

const faqs = [
  { q: '¿Hacen envíos a todo el país?', a: 'Sí, enviamos a todo Colombia y el envío es gratis en compras superiores a $100.000. El tiempo de entrega depende de la localidad; te lo confirmamos por WhatsApp.' },
  { q: '¿Cuál es la política de cambios y devoluciones?', a: 'Las condiciones y plazos están en nuestra página de Cambios y devoluciones. Ten a mano tu número de pedido y el producto en su empaque original.' },
  { q: '¿Atienden las 24 horas?', a: `Sí, por WhatsApp al ${PHONE_DISPLAY}, incluidos fines de semana y festivos.` },
  { q: '¿Dónde están ubicados?', a: `En ${ADDRESS}.` },
  { q: '¿Cómo funciona la compra por WhatsApp?', a: 'Toca el botón de WhatsApp en un producto o en tu carrito: se abre un chat con el mensaje listo. Confirmamos disponibilidad y coordinamos pago y envío.' },
  { q: '¿No sé qué pintura necesito?', a: 'Cuéntanos qué superficie vas a pintar, su estado y si es interior o exterior. Con eso te orientamos sobre el producto y los accesorios.' },
]

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!e.currentTarget.reportValidity()) return

    setSending(true)
    try {
      const response = await api.post('/contact', formData)
      if (response.data.success) {
        setSubmitted(true)
        toast.success(response.data.message || 'Mensaje enviado correctamente')
      } else {
        toast.error('No se pudo enviar el mensaje. Intenta nuevamente.')
      }
    } catch (error) {
      console.error('Contact form error:', error)
      toast.error(error.response?.data?.error || 'Error al enviar el mensaje. Intenta nuevamente.')
    } finally {
      setSending(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <>
      <SEO
        title="Contacto | ALEX Pinturas &amp; Asociados S.A.S. - Servicio al cliente +57 305 8136741"
        description={`ALEX Pinturas &amp; Asociados S.A.S. atiende por WhatsApp al ${PHONE_DISPLAY}. Venta y distribución de productos de ferretería y pintura en Facatativá, Cundinamarca. Envíos a todo Colombia.`}
      />

      <div className="min-h-screen bg-white">
        <section className="py-14 sm:py-16 lg:py-24" aria-labelledby="contact-hero">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl mx-auto text-center"
            >
              <h1 id="contact-hero" className="font-display font-bold text-4xl sm:text-5xl text-black mb-6">
                Hablemos de tu proyecto
              </h1>
              <p className="text-lg text-black leading-relaxed">
              Estamos aquí para ayudarte. Ya sea que necesites asesoramiento para la compra de pinturas,
              esmaltes, brochas, rodillos o ferretería, o tengas dudas sobre un pedido.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="py-14 sm:py-16 lg:py-24" aria-labelledby="form-title">
          <div className="container-custom">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 id="form-title" className="section-title mb-6">Envíanos un mensaje</h2>
                <p className="text-black mb-8">
                  Completa el formulario y te llevamos a WhatsApp con el mensaje ya escrito.
                </p>

                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 bg-[#FFFDE5] border border-[#FFC400]/30 rounded-2xl text-center"
                  >
                    <CheckCircle className="w-16 h-16 text-[#CC9D00] mx-auto mb-4" aria-hidden="true" />
                    <h3 className="font-display font-bold text-xl text-primary-900 mb-2">¡Tu mensaje está listo!</h3>
                    <p className="text-primary-900 mb-6">Se abrió WhatsApp con tu mensaje. Solo falta que lo envíes desde el chat.</p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="btn-outline"
                    >
                      Enviar otro mensaje
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="name" className="label">Nombre completo *</label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          value={formData.name}
                          onChange={handleChange}
                          className="input"
                          required
                          autoComplete="name"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="label">Email *</label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="input"
                          required
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="phone" className="label">Teléfono</label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          className="input"
                          placeholder={PHONE_DISPLAY}
                          autoComplete="tel"
                        />
                      </div>
                      <div>
                        <label htmlFor="subject" className="label">Asunto *</label>
                        <select
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          className="input"
                          required
                        >
                          <option value="">Seleccionar asunto</option>
                          <option value="Consulta general">Consulta general</option>
                          <option value="Consulta por pedido">Consulta por pedido</option>
                          <option value="Consulta por productos">Consulta por productos</option>
                          <option value="Garantía / Devolución">Garantía / Devolución</option>
                          <option value="Otro">Otro</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="label">Mensaje *</label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        className="input min-h-[150px] resize-y"
                        required
                        placeholder="Cuéntanos en qué podemos ayudarte..."
                      />
                    </div>

                    <button type="submit" className="btn-primary w-full py-4 text-lg gap-3" disabled={sending}>
                      {sending ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" aria-hidden="true" />
                          Enviar mensaje
                        </>
                      )}
                    </button>
                  </form>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="lg:pl-0 mt-8 lg:mt-0"
              >
                <h2 id="faq" className="section-title mb-8">Preguntas frecuentes</h2>
                <div className="space-y-4">
                  {faqs.map((faq) => (
                    <DetailsFAQ key={faq.q} question={faq.q} answer={faq.a} />
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-16 lg:py-24 bg-cream" aria-labelledby="contact-info-title" id="canales">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 id="contact-info-title" className="section-title mx-auto mb-4">Canales de contacto</h2>
              <p className="text-black max-w-2xl mx-auto">Elige el que prefieras, nosotros nos adaptamos a ti</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {contactInfo.map((info, index) => (
                <motion.a
                  key={info.title}
                  href={info.href}
                  {...(info.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card block p-6"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary-900 flex items-center justify-center mb-4">
                    <info.icon className="w-6 h-6 text-accent-500" aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-black mb-2">{info.title}</h3>
                  <p className="text-black font-medium mb-1">{info.value}</p>
                  <p className="text-black text-sm">{info.desc}</p>
                </motion.a>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="mt-12 text-center"
            >
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola, me gustaría recibir asesoría para mi proyecto.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 btn-whatsapp px-8 py-4 text-lg"
              >
                <MessageSquare className="w-6 h-6" aria-hidden="true" />
                <span>Escribirnos por WhatsApp 24/7</span>
              </a>
            </motion.div>
          </div>
        </section>

        <section className="py-14 sm:py-16 lg:py-24 bg-cream" aria-labelledby="zones-title" id="shipping">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 id="zones-title" className="section-title mx-auto mb-4">Zonas de atención y envío</h2>
              <p className="text-black max-w-2xl mx-auto">Atendemos Facatativá, la Sabana y todo Colombia.</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {serviceZones.map((zone, index) => (
                <motion.article
                  key={zone.zone}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`p-6 rounded-2xl border border-dark-border bg-white hover:border-neutral-300 transition-all duration-300 ${zone.zone === 'Facatativá' ? 'border-[#FFC400] bg-[#FFFDE5]' : ''}`}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary-900 flex items-center justify-center mb-4">
                    <zone.icon className="w-6 h-6 text-accent-500" aria-hidden="true" />
                  </div>
                  <h3 className={`font-display font-semibold text-lg mb-2 ${zone.zone === 'Facatativá' ? 'text-primary-900' : 'text-black'}`}>{zone.zone}</h3>
                  <p className="text-black text-sm">{zone.desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}

function DetailsFAQ({ question, answer }) {
  return (
    <details className="group bg-white border border-dark-border rounded-xl overflow-hidden">
      <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
        <span className="font-medium text-black pr-4">{question}</span>
        <span className="flex-shrink-0 w-6 h-6 text-neutral-600 transition-transform duration-300 group-open:rotate-180">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </span>
      </summary>
      <div className="px-5 pb-5 text-neutral-700 leading-relaxed animate-slide-down">{answer}</div>
    </details>
  )
}
