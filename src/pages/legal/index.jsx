import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, MotionConfig, useScroll, useSpring } from 'framer-motion'
import { Printer, ChevronRight, FileText } from 'lucide-react'
import SEO from '../../components/seo/SEO'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
/* Actualiza esta fecha cuando cambies el contenido legal */
const LAST_UPDATED = '14 de diciembre de 2026'

const legalPages = {
  'politica-privacidad': {
    title: 'Política de Privacidad',
    sections: [
      {
        h2: 'Introducción',
        content: 'La presente Política de Privacidad establece los términos en que ALEX Pinturas & Asociados S.A.S. usa y protege la información que es proporcionada por sus usuarios al momento de utilizar su sitio web. Esta compañía está comprometida con la seguridad de los datos de sus usuarios. Cuando le pedimos llenar los campos de información personal con la cual usted pueda ser identificado, lo hacemos asegurando que sólo se empleará de acuerdo con los términos de este documento. Sin embargo, esta Política de Privacidad puede cambiar con el tiempo o ser actualizada, por lo que le recomendamos y enfatizamos revisar continuamente esta página para asegurarse de que está de acuerdo con dichos cambios.',
      },
      {
        h2: 'Información que es recogida',
        content: 'Nuestro sitio web podrá recoger información personal, por ejemplo: nombre, información de contacto como su dirección de correo electrónico e información demográfica. Así mismo, cuando sea necesario, podrá ser requerida información específica para procesar algún pedido o realizar una entrega o facturación.',
      },
      {
        h2: 'Uso de la información recogida',
        content: 'Nuestro sitio web emplea la información con el fin de proporcionar el mejor servicio posible, particularmente para mantener un registro de usuarios, de pedidos en caso de que aplique, y mejorar nuestros productos y servicios. Es posible que sean enviados correos electrónicos periódicamente a través de nuestro sitio con ofertas especiales, nuevos productos y otra información publicitaria que consideremos relevante para usted o que pueda brindarle algún beneficio. Estos correos electrónicos serán enviados a la dirección que usted proporcione y podrán ser cancelados en cualquier momento.\n\nALEX Pinturas & Asociados S.A.S. está altamente comprometido con mantener su información segura. Usamos los sistemas más avanzados y los actualizamos constantemente para asegurarnos de que no exista ningún acceso no autorizado.',
      },
      {
        h2: 'Cookies',
        content: 'Una cookie es un fichero que es enviado con la finalidad de solicitar permiso para almacenarse en su ordenador. Al aceptar dicho fichero se crea la cookie, que sirve para tener información respecto al tráfico web y también facilita las futuras visitas a una web recurrente. Otra función de las cookies es que con ellas las webs pueden reconocerlo individualmente y, por tanto, brindarle el mejor servicio personalizado.\n\nNuestro sitio web emplea cookies para identificar las páginas que son visitadas y su frecuencia. Esta información es empleada únicamente para análisis estadístico y después se elimina de forma permanente. Usted puede eliminar las cookies en cualquier momento desde su ordenador. Las cookies ayudan a proporcionar un mejor servicio de los sitios web; no dan acceso a información de su ordenador ni de usted, a menos que usted así lo quiera y la proporcione directamente.\n\nUsted puede aceptar o negar el uso de cookies; sin embargo, la mayoría de navegadores las aceptan automáticamente pues sirven para tener un mejor servicio web. También puede cambiar la configuración de su ordenador para declinar las cookies. Si se declinan, es posible que no pueda utilizar algunos de nuestros servicios.',
      },
      {
        h2: 'Enlaces a terceros',
        content: 'Este sitio web podría contener enlaces a otros sitios que pudieran ser de su interés. Una vez que usted dé clic en estos enlaces y abandone nuestra página, ya no tenemos control sobre el sitio al que es redirigido y, por lo tanto, no somos responsables de los términos, la privacidad ni la protección de sus datos en esos otros sitios. Dichos sitios están sujetos a sus propias políticas de privacidad, por lo cual es recomendable que los consulte para confirmar que está de acuerdo con ellas.',
      },
      {
        h2: 'Control de su información personal',
        content: 'En cualquier momento usted puede restringir la recopilación o el uso de la información personal que es proporcionada a nuestro sitio web. Esta compañía no venderá, cederá ni distribuirá la información personal que es recopilada sin su consentimiento, salvo que sea requerido por un juez con una orden judicial.\n\nALEX Pinturas & Asociados S.A.S. se reserva el derecho de cambiar los términos de la presente Política de Privacidad en cualquier momento.',
      },
    ],
  },
  'terminos': {
    title: 'Términos y Condiciones',
    sections: [
      { h2: '1. Aceptación', content: 'Al usar este sitio y realizar compras, aceptas estos términos. Si no estás de acuerdo, no utilices el servicio.' },
      { h2: '2. Productos y precios', content: 'Los precios incluyen IVA. Nos reservamos el derecho de modificar precios sin previo aviso. Las imágenes son ilustrativas. Stock sujeto a disponibilidad.' },
      { h2: '3. Proceso de compra', content: 'El pedido es una oferta de compra. La aceptación ocurre al confirmar el pago (Mercado Pago) o al confirmar por WhatsApp. Nos reservamos el derecho de cancelar pedidos por error de precio o stock.' },
      { h2: '4. Pagos', content: 'Aceptamos: Mercado Pago (tarjetas, efectivo, transferencias), transferencia bancaria, y coordinación por WhatsApp. La reserva de stock se hace al confirmar pago.' },
      { h2: '5. Envíos', content: 'Envíos a todo el país. Gratis en compras >$100.000. Tiempos estimados: 1-2 días hábiles en Facatativá y municipios cercanos, 3-7 días hábiles en el resto del país. No nos responsabilizamos por demoras de la transportadora.' },
      { h2: '6. Garantía', content: 'Todos los productos tienen garantía oficial del fabricante (12 meses típicamente). Gestionamos el trámite. Excluye daños por mal uso, golpes, humedad, o intervención de terceros.' },
      { h2: '7. Devoluciones', content: '30 días para cambio/devolución. Producto debe estar nuevo, con embalaje y accesorios. Costos de envío a nuestro cargo si hay falla de fábrica; a cargo del cliente por cambio de opinión.' },
      { h2: '8. Responsabilidad', content: 'No nos hacemos responsables por: daños indirectos, lucro cesante, fallas de conectividad, o uso indebido de productos. Responsabilidad máxima: monto del pedido.' },
      { h2: '9. Propiedad intelectual', content: 'Contenido del sitio (textos, imágenes, código, diseño) es propiedad de ALEX Pinturas & Asociados S.A.S. o usado con licencia. Prohibida su reproducción sin autorización.' },
      { h2: '10. Ley aplicable y jurisdicción', content: 'Ley Colombiana. Jurisdicción: tribunales ordinarios de Bogotá, Colombia.' },
    ]
  },
  'garantia': {
    title: 'Política de Garantía',
    sections: [
      {
        h2: 'Para hacer efectiva la garantía',
        content: 'Es necesario presentar la factura original de compra (o fotocopia de ella), no solo el producto comprado.\n\nEl producto deberá venir con su estuche o caja original, incluyendo manuales, cables y certificados de garantía, si es el caso.',
      },
      {
        h2: 'Dónde solicitar la garantía',
        content: 'La garantía de portátiles, monitores e impresoras, así como la de partes y demás productos vendidos por nosotros, puede ser tramitada directamente en nuestros establecimientos o en los puntos de servicio de cada fabricante o distribuidor mayorista. (Para portátiles y monitores el trámite debe hacerse directamente con el fabricante).',
      },
      {
        h2: 'Tiempo de garantía',
        content: 'El tiempo para resolver cualquier garantía será de máximo treinta (30) días hábiles contados a partir del día siguiente a la entrega.\n\nTambién puedes comunicarte directamente con el fabricante o mayorista de la marca de tu producto para obtener tu garantía directamente con ellos, presentando tu factura original.',
      },
      {
        h2: 'Lo que no cubre la garantía',
        content: 'La garantía no cubre mal manejo, descargas eléctricas, golpes o averías producto de aquellos, quemaduras, deterioro, desconfiguración, software, virus y productos con sellos de seguridad rotos o levantados.\n\nEn los monitores la garantía no cubre por menos de 5 píxeles.\n\nSe perderá automáticamente la garantía de cualquier producto cuando se evidencie cualquier cambio o alteración del mismo o de sus sellos de seguridad.',
      },
      {
        h2: 'Recomendaciones',
        content: 'Al momento de la compra, verifica el estado del producto, constatando que se encuentre completo e incluyendo todos sus accesorios; después de retirado el mismo del establecimiento, no se aceptan cambios ni devoluciones.',
      },
      {
        h2: 'Precios y disponibilidad',
        content: 'Precios y disponibilidad sujetos a cambio sin previo aviso.',
      },
    ]
  },
  'cambios-devoluciones': {
    title: 'Política de Devoluciones',
    sections: [
      {
        h2: 'Condiciones generales',
        content: 'Las ventas en ALEX Pinturas & Asociados S.A.S se realizan en firme y son de carácter definitivo; por lo tanto, cualquier reclamo por mercancía o solicitud de una devolución debe ser considerada dentro de los términos que se detallan a continuación:\n\nA. Todo reclamo deberá presentarse al ejecutivo de ventas asignado o al agente de servicio técnico, telefónicamente o por escrito al WhatsApp 3001027613.\n\nB. Se deberá reportar la siguiente información en un máximo de cuarenta y ocho (48) horas después de la entrega: número de factura, nombre del producto, serial y cantidad.\n\nC. Es responsabilidad del cliente realizar la recepción técnica y administrativa acorde a la normativa vigente.',
      },
      {
        h2: '1. No conformidad del producto',
        content: 'Son aquellas generadas por:\n\na. Reclamos de calidad de producto: se requiere entregar el producto físicamente con la descripción exacta del inconveniente por escrito, con registro fotográfico y de video. Para estos casos deberá realizarse dentro del término de la garantía.\n\nb. Producto averiado durante el transporte contratado por ALEX Pinturas & Asociados S.A.S, o faltantes de producto en empaque original. Para estos casos, se deben reportar máximo en cuarenta y ocho (48) horas después de la entrega.\n\nc. Si el transporte es contratado por el cliente, este es quien deberá generar la reclamación al transportador en caso de siniestros, averías o reclamaciones generadas en el transporte.',
      },
      {
        h2: '2. Verificación de la devolución',
        content: 'a. Antes de aceptar cualquier devolución, ALEX Pinturas & Asociados S.A.S. se reserva el derecho de verificar si efectivamente la compañía vendió el producto solicitado para la devolución.\n\nb. Solo se recibirá producto en devolución cuando el funcionario encargado haya previamente inventariado, verificado lotes/serie, fechas de vencimiento y documento de envío de la mercancía.\n\nc. El recoger o recibir el producto para posible devolución no implica que esta sea aceptada, hasta antes de ser verificada por el funcionario encargado directamente en la empresa.',
      },
      {
        h2: '3. Condiciones de descuentos',
        content: 'a. En ninguna circunstancia se entenderá que el cliente está facultado para descontar el valor de las devoluciones de los pagos pendientes a ALEX Pinturas & Asociados S.A.S, hasta tanto no se haya elaborado y entregado al cliente un documento que así lo indique (Nota Crédito).',
      },
      {
        h2: '4. Costos de servicios',
        content: 'a. En caso de devolución de productos, garantía o por error en la solicitud por parte del cliente, incluyendo confirmaciones de cotización, este deberá asumir los gastos de flete y seguro correspondientes al despacho, desde la sede de ALEX Pinturas & Asociados S.A.S a sus instalaciones y de retorno a estas. Igualmente, en caso de avería en el traslado, esta debe ser asumida por el cliente.\n\nb. El empaque utilizado para el transporte debe garantizar la custodia y conservación de los productos.',
      },
      {
        h2: '5. Casos en que no se aceptan devoluciones',
        content: 'a. Una vez hayan transcurrido más de cuarenta y ocho (48) horas contadas desde la entrega al cliente.\n\nb. Cuando el producto o su empaque se encuentre en mal estado por mala manipulación y/o almacenamiento por parte del cliente, o no se encuentre en su caja original (productos etiquetados, manchados, rayados, sucios o que se consideren deteriorados en su presentación), entre otros.\n\nc. En caso de precios especiales, ofertas y liquidaciones, aplican condiciones y restricciones.\n\nd. Devoluciones de productos por criterios del cliente, como cancelaciones de pedidos de terceros, errores en solicitudes, entre otros.',
      },
      {
        h2: '6. Aceptación de la devolución',
        content: 'a. Solo se aceptará devolución de producto en sus empaques originales, sellados, sin marcas, sin etiquetas y en buen estado.',
      },
    ]
  },
  'tratamiento-datos': {
    title: 'Política de Tratamiento de Datos',
    sections: [
      { h2: 'Finalidades', content: 'Gestión de pedidos, facturación, envíos, soporte, marketing (con consentimiento), análisis de uso, prevención de fraude, cumplimiento legal.' },
      { h2: 'Categorías de datos', content: 'Identificativos, contacto, transaccionales, navegación, preferencias, comunicaciones.' },
      { h2: 'Legitimación', content: 'Ejecución contractual, consentimiento, interés legítimo, obligación legal.' },
      { h2: 'Destinatarios', content: 'Procesadores de pago, logística, cloud, marketing, autoridades.' },
      { h2: 'Derechos', content: 'Acceso, rectificación, supresión, oposición, limitación, portabilidad, no decisiones automatizadas.' },
      { h2: 'Medidas de seguridad', content: 'Cifrado TLS 1.3, acceso por roles, logs de auditoría, backups encriptados, planes de contingencia.' },
      { h2: 'Conservación', content: 'Datos de clientes: 10 años post-relación (normativa fiscal). Marketing: hasta revocación. Navegación: 24 meses.' },
      { h2: 'Cookies', content: 'Técnicas (sesión, carrito), analíticas (GA4), publicidad (Meta). Configurable en banner.' },
    ]
  },
}

/* Rutas de las páginas legales para la navegación entre ellas.
   Si alguna ruta de tu router es distinta, solo cambia el `to`. */
const legalLinks = [
  { key: 'politica-privacidad', to: '/politica-privacidad' },
  { key: 'terminos', to: '/terminos' },
  { key: 'cambios-devoluciones', to: '/cambios-devoluciones' },
  { key: 'garantia', to: '/garantia' },
  { key: 'tratamiento-datos', to: '/tratamiento-datos' },
]

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/* Párrafos tipo "a. texto" o "1. texto" se muestran como ítems con viñeta de letra/número */
const LIST_ITEM_RE = /^([A-Za-z]|\d+)\.\s+([\s\S]+)$/

function Paragraph({ text }) {
  const match = text.match(LIST_ITEM_RE)
  if (match) {
    return (
      <p className="flex gap-3">
        <span className="w-6 flex-shrink-0 font-semibold text-primary-900">{match[1]}.</span>
        <span>{match[2]}</span>
      </p>
    )
  }
  return <p>{text}</p>
}

export default function LegalPage({ pageKey }) {
  const page = legalPages[pageKey] || legalPages['politica-privacidad']
  const currentKey = legalPages[pageKey] ? pageKey : 'politica-privacidad'
  const pageTitle = page.title

  const sections = useMemo(
    () => page.sections.map((section) => ({ ...section, id: slugify(section.h2) })),
    [page]
  )
  const [activeId, setActiveId] = useState(sections[0]?.id)

  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })

  /* Resalta en el índice la sección que se está leyendo */
  useEffect(() => {
    setActiveId(sections[0]?.id)
    if (typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length > 0) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-15% 0px -70% 0px' }
    )
    sections.forEach((section) => {
      const el = document.getElementById(section.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [sections])

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`${pageTitle} | ${COMPANY}`}
        description={`Lee la ${pageTitle.toLowerCase()} de ${COMPANY}. Información transparente sobre tus compras, tus derechos y la protección de tus datos.`}
        noindex
      />

      {/* Barra de progreso de lectura */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-accent-500 print:hidden"
      />

      <div className="min-h-screen bg-white pt-20">
        {/* Encabezado */}
        <header className="border-b border-dark-border bg-cream">
          <div className="container-custom py-10 lg:py-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mx-auto max-w-5xl"
            >
              <nav aria-label="Migas de pan" className="mb-4 flex items-center gap-1.5 text-sm text-neutral-500 print:hidden">
                <Link to="/" className="transition-colors hover:text-black">Inicio</Link>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-neutral-700">Información legal</span>
              </nav>
              <span className="eyebrow mb-3">Información legal</span>
              <h1 className="page-title">{pageTitle}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
                <span>Última actualización: {LAST_UPDATED}</span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[44px] items-center gap-2 font-medium text-neutral-700 transition-colors hover:text-black print:hidden"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Imprimir
                </button>
              </div>
            </motion.div>
          </div>
        </header>

        <div className="container-custom py-10 lg:py-14">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
            {/* Índice */}
            <aside className="print:hidden lg:sticky lg:top-28 lg:self-start">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">En esta página</p>
              <nav aria-label="Índice de la página">
                <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0">
                  {sections.map((section) => {
                    const isActive = activeId === section.id
                    return (
                      <li key={section.id} className="flex-shrink-0">
                        <a
                          href={`#${section.id}`}
                          aria-current={isActive ? 'true' : undefined}
                          className={`block whitespace-nowrap rounded-lg border-l-0 px-3 py-2 text-sm transition-colors lg:whitespace-normal lg:border-l-2 lg:rounded-l-none ${
                            isActive
                              ? 'bg-accent-100 font-semibold text-primary-900 lg:border-accent-500 lg:bg-transparent'
                              : 'bg-neutral-100 text-neutral-600 hover:text-black lg:border-transparent lg:bg-transparent'
                          }`}
                        >
                          {section.h2}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            </aside>

            {/* Contenido */}
            <article className="min-w-0">
              <div className="space-y-10">
                {sections.map((section, index) => (
                  <motion.section
                    key={section.id}
                    id={section.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ duration: 0.5, delay: Math.min(index, 3) * 0.05 }}
                  >
                    <h2 className="mb-3 font-display text-xl font-semibold text-primary-900 sm:text-2xl">
                      {section.h2}
                    </h2>
                    <div className="max-w-prose space-y-3 text-sm leading-relaxed text-neutral-700 sm:text-base">
                      {section.content.split('\n\n').map((para, i) => (
                        <Paragraph key={i} text={para} />
                      ))}
                    </div>
                  </motion.section>
                ))}
              </div>

              {/* Contacto */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mt-14 flex flex-col items-start gap-4 rounded-2xl border border-accent-200 bg-accent-50 p-5 sm:flex-row sm:items-center sm:justify-between print:hidden"
              >
                <div>
                  <p className="font-display text-lg font-semibold text-primary-900">¿Tienes dudas sobre esta política?</p>
                  <p className="text-sm text-neutral-700">Escríbenos y con gusto te las resolvemos.</p>
                </div>
                <Link to="/contacto" className="btn-dark flex-shrink-0">Contáctanos</Link>
              </motion.div>

              {/* Otras políticas */}
              <nav aria-label="Otras políticas" className="mt-10 print:hidden">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">Otras políticas</p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {legalLinks
                    .filter((link) => link.key !== currentKey)
                    .map((link) => (
                      <li key={link.key}>
                        <Link
                          to={link.to}
                          className="group flex min-h-[48px] items-center gap-3 rounded-xl border border-dark-border bg-white px-4 py-3 text-sm font-medium text-neutral-800 transition-all hover:border-accent-500 hover:shadow-card-hover"
                        >
                          <FileText className="h-4 w-4 flex-shrink-0 text-neutral-500" aria-hidden="true" />
                          <span className="flex-1">{legalPages[link.key].title}</span>
                          <ChevronRight className="h-4 w-4 text-neutral-400 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                </ul>
              </nav>
            </article>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}

export function PrivacyPolicy() {
  return <LegalPage pageKey="politica-privacidad" />
}

export function Terms() {
  return <LegalPage pageKey="terminos" />
}

export function Returns() {
  return <LegalPage pageKey="cambios-devoluciones" />
}

export function DataPolicy() {
  return <LegalPage pageKey="tratamiento-datos" />
}

export function Warranty() {
  return <LegalPage pageKey="garantia" />
}