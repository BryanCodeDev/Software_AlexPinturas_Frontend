import { useState, useRef, Fragment } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import {
  BookOpen, BarChart3, Package, Tag, ShoppingCart,
  Users, Globe, Settings, HelpCircle, DollarSign, Store, Search, X,
  ChevronDown, ChevronLeft, ChevronRight,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'

const sections = [
  {
    id: 'overview',
    title: `¿Qué es ${COMPANY}?`,
    icon: <Package className="h-4 w-4" />,
    content: `${COMPANY} es un sistema integral de e-commerce y punto de venta para la venta de productos de ferretería y pintura. Permite administrar el catálogo de productos, órdenes, inventario, caja registradora POS, pagos en línea, facturación electrónica y reportes de negocio.

El sistema opera con **dos canales de venta**:
- **Tienda Online**: clientes navegan, agregan al carrito y pagan vía Mercado Pago.
- **Punto de Venta (POS)**: cajeros gestionan ventas en tienda física con caja registradora, en efectivo o tarjeta POS.

**Partes principales:**
1. **Portal público**: catálogo, carrito y checkout para clientes.
2. **Panel administrativo**: dashboard, productos, categorías, órdenes, usuarios, configuración.
3. **Módulo POS**: caja registradora, búsqueda de productos, carrito, pago y recibos — accesible para admins y cashiers.`,
  },
  {
    id: 'roles',
    title: 'Roles y Permisos',
    icon: <Users className="h-4 w-4" />,
    content: `El sistema maneja **cuatro roles** con distintos niveles de acceso:

### Administrador
- Acceso total al sistema
- Gestiona productos, categorías, órdenes, usuarios y configuración
- Ve todos los reportes y estadísticas
- Puede abrir/cerrar cualquier caja del POS
- Accede al módulo POS y al manual de ayuda

### Cajero (Cashier)
- Accede exclusivamente al módulo POS en <code>/admin/caja</code>
- Abre su propia caja con monto inicial
- Procesa ventas en efectivo o tarjeta POS
- Cierra su caja al final del turno (el sistema calcula la diferencia)
- Ve reportes diarios y el historial de su caja
- NO puede acceder al resto del panel administrativo

### Cliente (User)
- Navega la tienda online, agrega al carrito y paga
- Ve su historial de pedidos y detalles
- Edita su perfil (nombre, email, teléfono, dirección)

### Manager
- Rol reservado para futuras funciones de gestión de equipo
- Acceso limitado de administración`,
  },
  {
    id: 'dashboard',
    title: 'Dashboard / Resumen',
    icon: <BarChart3 className="h-4 w-4" />,
    content: `El dashboard muestra las métricas clave del negocio en un periodo seleccionado (por defecto, últimos 30 días).

**KPIs principales:**
- **Ventas totales**: suma de todos los ingresos (online + POS)
- **Ventas de hoy**: ingresos del día actual
- **Ventas del mes**: ingresos del mes en curso
- **Pedidos totales**: cantidad de órdenes creadas
- **Pedidos pendientes**: órdenes esperando pago o confirmación
- **Productos / Usuarios**: conteo de registros activos
- **Stock bajo**: productos que han cruzado el stock mínimo

**Comparativa Online vs POS:**
- Gráfica de barras con ventas por canal
- Gráfica de métodos de pago
- Efectivo en caja del día
- Ticket promedio

**Estado de pedidos:** gráfica circular de órdenes pagadas vs pendientes.

**Productos más vendidos:** top 5 productos por ingresos.`,
  },
  {
    id: 'pos',
    title: 'Módulo POS (Caja)',
    icon: <Store className="h-4 w-4" />,
    content: `El POS es el módulo para operar la tienda física. Se accede desde <code>/admin/caja</code> y requiere rol admin o cashier.

**Flujo de una venta POS:**
1. **Abrir caja**: el cajero ingresa el monto inicial (float). Se crea un registro de caja con <code>status='open'</code>.
2. **Buscar producto**: usa la barra de búsqueda o escanea el código de barras. La cuadrícula muestra productos con stock disponible.
3. **Agregar al carrito**: cada clic suma una unidad (respetando el stock máximo).
4. **Procesar pago**: elige efectivo o tarjeta POS y completa la transacción.
5. **Recibo**: se genera y puede imprimirse.

**Métodos de pago:**
- **Efectivo**: el cajero ingresa el monto recibido; el sistema valida que cubra el total y calcula el cambio.
- **Tarjeta POS**: la venta se registra; el cobro físico se realiza en el terminal de la tienda.

**Cierre de caja:**
- El cajero ingresa el monto físico de cierre
- El sistema calcula <code>expected = apertura + ventas</code> y <code>diferencia = cierre - esperado</code>
- Se guarda el cierre y la caja queda <code>status='closed'</code>

**Nota:** las ventas POS descuentan stock transaccionalmente. Si el stock es insuficiente, la venta se rechaza y se muestra un error.`,
  },
  {
    id: 'online-store',
    title: 'Tienda Online',
    icon: <Globe className="h-4 w-4" />,
    content: `La tienda online es la tienda pública donde los clientes navegan y compran.

**Navegación:**
- Categorías y filtros (precio, marca, rating)
- Página de producto con galería de imágenes, stock y botón de agregar al carrito
- Carrito persistente (localStorage para invitados, BD para usuarios)

**Checkout:**
1. El cliente revisa su carrito
2. Ingresa datos de envío (nombre, email, teléfono, dirección, ciudad, documento)
3. El sistema calcula el costo de envío según la zona de envío configurada para la ciudad
4. Se crea la orden (<code>channel='online'</code>, <code>status='pending'</code>) dentro de una transacción
4. El cliente es redirigido a Mercado Pago para pagar
5. Al confirmar el pago, la orden pasa a <code>status='paid'</code> y se genera la factura

**Seguimiento:** el cliente ve el estado de su pedido en <code>/cuenta/pedido/:id</code>.`,
  },
  {
    id: 'products',
    title: 'Gestión de Productos',
    icon: <Package className="h-4 w-4" />,
    content: `Los productos son el núcleo del catálogo. Cada producto pertenece a una categoría y opcionalmente a una marca.

**Campos de un producto:**
- **Nombre y slug**: identificador interno y URL
- **SKU y barcode**: códigos únicos (el barcode se usa en el POS)
- **Precio**: <code>price</code> (precio de venta) y <code>original_price</code> (precio base para calcular descuentos)
- **Stock**: cantidad disponible; <code>min_stock</code> define el umbral de alerta
- **Costo** (<code>cost_price</code>): precio de adquisición (solo admin)
- **Imágenes**: galería subida a Cloudinary
- **Estado**: <code>is_active</code> (visible), <code>is_featured</code> (destacado)

**Descuentos:**
- Si <code>original_price > price</code>, se muestra el porcentaje de descuento y el precio tachado
- El cálculo es automático; no se configura un porcentaje manual

**Acciones (solo admin):**
- Crear, editar y eliminar productos (borrado lógico)
- Subir y reordenar imágenes
- Establecer imagen principal

**Alertas:**
- El dashboard muestra productos con <code>stock <= min_stock</code>`,
  },
  {
    id: 'categories',
    title: 'Categorías',
    icon: <Tag className="h-4 w-4" />,
    content: `Las categorías organizan los productos en grupos. Pueden ser anidadas (categorías padre e hijas).

**Campos:**
- Nombre y slug (único)
- Descripción e imagen
- Estado (activo/inactivo)

**Reglas:**
- Una categoría con productos activos no se puede eliminar (falla la operación)
- Las categorías inactivas no aparecen en la tienda pública`,
  },
  {
    id: 'orders',
    title: 'Gestión de Pedidos',
    icon: <ShoppingCart className="h-4 w-4" />,
    content: `Las órdenes representan las compras de clientes. Cada orden tiene un channel (<code>online</code> o <code>pos</code>).

### Estados de una orden
- **pending**: Recién creada, esperando pago o confirmación
- **paid**: Pago confirmado
- **preparing**: En preparación para envío
- **shipped**: Enviada
- **delivered**: Entregada al cliente
- **cancelled**: Cancelada
- **refunded**: Reembolsada

### Transacción de creación
Cuando se crea una orden (online o POS), el backend:
1. Verifica y descuenta stock de cada producto (<code>FOR UPDATE</code>)
2. Inserta la orden con número único
3. Inserta los <code>order_items</code>
4. Registra el <code>order_status_history</code>
5. Si algo falla, hace rollback de toda la transacción

### Estados de pago
- **pending**: Pago iniciado pero no confirmado
- **approved**: Pago confirmado
- **rejected**: Pago rechazado

### Panel admin
- Lista todas las órdenes con paginación y filtro por estado
- Cambia el estado de una orden (y registra quién lo hizo en el historial)
- Ve el detalle con items, historial y factura`,
  },
  {
    id: 'users',
    title: 'Gestión de Usuarios',
    icon: <Users className="h-4 w-4" />,
    content: `Los usuarios son las personas que usan el sistema.

**Roles disponibles:** admin, user, cashier, manager

**Campos:**
- Nombre, email (único), teléfono, dirección, avatar
- Estado (activo/inactivo)
- Fecha de creación y última actualización

**Acciones (solo admin):**
- Listar, buscar y filtrar usuarios
- Ver detalle de un usuario
- Cambiar el rol de un usuario (admin ↔ user ↔ cashier)
- Activar/desactivar usuarios (borrado lógico)`,
  },
  {
    id: 'payments',
    title: 'Pagos y Facturación',
    icon: <DollarSign className="h-4 w-4" />,
    content: `### Mercado Pago (online)
Cuando un cliente completa el checkout, el sistema crea una preferencia de Mercado Pago y redirige al cliente a <code>init_point</code>. El cliente paga y es redirigido de vuelta al sitio (success/pending/failure).

El webhook (<code>POST /api/payments/webhook</code>) recibe notificaciones de Mercado Pago:
- Busca el <code>payment_id</code> en la tabla <code>payments</code>
- Actualiza <code>orders.payment_status</code> y <code>order_status_history</code>

El frontend sondea <code>GET /api/payments/status/:orderId</code> para mostrar el estado actual.

### POS
- **Efectivo (contra entrega)**: el cajero ingresa el monto recibido; el cambio se calcula y guarda en <code>notes</code>
- **Tarjeta (Mercado Pago)**: la venta se registra como <code>payment_method='mercadopago'</code> y el cobro se procesa vía API de Mercado Pago; el estado inicial es <code>pending</code> y pasa a <code>approved</code> al confirmarse el pago vía webhook`,
  },
  {
    id: 'settings',
    title: 'Configuración del Sitio',
    icon: <Settings className="h-4 w-4" />,
    content: `La configuración permite definir los datos del negocio y el entorno.

**Campos configurables (admin):**
- Nombre, dirección, teléfono, WhatsApp, email, redes sociales (Instagram, Facebook, TikTok)
- Logo del sitio (subido a Cloudinary)
- Zonas de envío: costo por ciudad (ej: Mosquera = $0, Madrid = $5.000)
- Variables de entorno (backend .env): DB, JWT, Cloudinary, Mercado Pago, email

**Cómo acceder:**
Solo administradores pueden acceder a la configuración desde el dashboard, botón "Configuración".

**Efecto:** los cambios (nombre, logo, redes) se reflejan inmediatamente en la tienda pública.`,
  },
  {
    id: 'faq',
    title: 'Preguntas Frecuentes',
    icon: <HelpCircle className="h-4 w-4" />,
    content: `**P: ¿Cómo abro la caja del POS?**
R: Desde el dashboard o el sidebar, ve a Caja (<code>/admin/caja</code>). Si no hay caja abierta, el sistema abre el modal automáticamente. Ingresa el monto inicial y confirma.

**P: ¿Puede un cajero acceder al panel completo?**
R: No. El cajero (rol cashier) solo accede a <code>/admin/caja</code>. Si intenta entrar a otras rutas de <code>/admin</code>, es redirigido a la página principal.

**P: ¿Qué pasa si cierro la caja con menos dinero del esperado?**
R: El sistema calcula la diferencia (<code>difference = cierre - esperado</code>) y la muestra en el reporte de cajas. Si hay faltante, se registra como valor negativo.

**P: ¿Cómo escaneo un código de barras?**
R: En la pantalla de Caja, escribe o escanea el código de barras en el campo superior. Si el código coincide con un producto, se agrega al carrito. Los escáneres USB funcionan como teclado.

**P: ¿Se puede vender sin abrir caja?**
R: No. El endpoint <code>POST /api/pos/sale</code> verifica que exista una caja abierta para el usuario. Si no, responde con error 400.

**P: ¿Cómo imprimo un recibo?**
R: Después de completar una venta, haz clic en "Imprimir" en la pantalla del recibo. También puedes acceder al recibo desde <code>GET /api/pos/sale/:id/receipt</code>.

**P: ¿Cómo veo los reportes del POS?**
R: Los administradores ven un botón "Reportes" en la pantalla de Caja. Los cajeros ven reportes diarios. Los reportes incluyen: ventas por canal, métodos de pago, cajas recientes y efectivo del día.

**P: ¿Qué pasa si el pago de Mercado Pago falla?**
R: La orden queda en <code>payment_status='rejected'</code> o <code>'cancelled'</code>, el stock se restaura automáticamente y el pedido se puede pagar de nuevo.

**P: ¿Cómo cambio el rol de un usuario?**
R: Solo el admin puede hacerlo. Desde <code>/admin/usuarios</code>, abre el menú de un usuario y selecciona "Cambiar rol".

**P: ¿Puedo eliminar un producto con ventas?**
R: Sí, pero se hace un borrado lógico (<code>deleted_at</code>). El producto desaparece de la tienda pero sus órdenes e históricos se conservan.`,
  },
]

/* ─────────── Render de texto (mini-markdown) ─────────── */

/* Soporta **negrita** y <code>código</code>. Antes los <code> se veían como texto literal. */
const INLINE_RE = /(\*\*.+?\*\*|<code>.+?<\/code>)/g

function renderInline(text) {
  return text.split(INLINE_RE).filter(Boolean).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i} className="font-semibold text-primary-900">{renderInline(part.slice(2, -2))}</strong>
    }
    if (part.startsWith('<code>') && part.endsWith('</code>')) {
      return (
        <code key={i} className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[0.85em] text-primary-900">
          {part.slice(6, -7)}
        </code>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

function renderMarkdown(content) {
  const blocks = []
  let listBuffer = []
  let listType = null

  const flushList = () => {
    if (listBuffer.length === 0) return
    const Tag = listType === 'ol' ? 'ol' : 'ul'
    blocks.push(
      <Tag key={`list-${blocks.length}`} className={`${listType === 'ol' ? 'list-decimal' : 'list-disc'} my-3 space-y-1.5 pl-5 text-neutral-700 marker:text-accent-700`}>
        {listBuffer.map((item, i) => <li key={i}>{renderInline(item)}</li>)}
      </Tag>
    )
    listBuffer = []
    listType = null
  }

  content.split('\n').forEach((line, idx) => {
    const trimmed = line.trim()
    if (trimmed.startsWith('### ')) {
      flushList()
      blocks.push(<h4 key={idx} className="mb-2 mt-6 font-display text-lg font-semibold text-primary-900 first:mt-0">{trimmed.slice(4)}</h4>)
      return
    }
    const numbered = trimmed.match(/^(\d+)\.\s(.*)/)
    if (numbered) {
      if (listType && listType !== 'ol') flushList()
      listType = 'ol'
      listBuffer.push(numbered[2])
      return
    }
    if (trimmed.startsWith('- ')) {
      if (listType && listType !== 'ul') flushList()
      listType = 'ul'
      listBuffer.push(trimmed.slice(2))
      return
    }
    flushList()
    if (trimmed === '') return
    blocks.push(<p key={idx} className="mb-3 leading-relaxed text-neutral-700">{renderInline(trimmed)}</p>)
  })
  flushList()
  return blocks
}

/* Las preguntas frecuentes vienen como "**P: ...**\nR: ..." separadas por línea en blanco */
function parseFaq(content) {
  return content
    .split('\n\n')
    .map((block) => {
      const match = block.match(/^\*\*P:\s*(.+?)\*\*\nR:\s*([\s\S]+)$/)
      return match ? { q: match[1], a: match[2] } : null
    })
    .filter(Boolean)
}

function FaqList({ content }) {
  const [openIndex, setOpenIndex] = useState(0)
  const items = parseFaq(content)
  return (
    <ul className="space-y-2">
      {items.map((item, index) => {
        const open = openIndex === index
        return (
          <li key={item.q} className="overflow-hidden rounded-xl border border-dark-border bg-white">
            <button
              type="button"
              onClick={() => setOpenIndex(open ? -1 : index)}
              aria-expanded={open}
              className="flex min-h-[52px] w-full items-center justify-between gap-4 px-4 py-3 text-left font-medium text-primary-900 transition-colors hover:bg-neutral-100/60"
            >
              <span>{item.q}</span>
              <ChevronDown className={`h-5 w-5 flex-shrink-0 text-neutral-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <p className="border-t border-dark-border px-4 py-3 leading-relaxed text-neutral-700">{renderInline(item.a)}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}

function sectionIcon(id) {
  const icons = {
    overview: Package, roles: Users, dashboard: BarChart3, pos: Store, 'online-store': Globe,
    products: Package, categories: Tag, orders: ShoppingCart, users: Users, payments: DollarSign,
    settings: Settings, faq: HelpCircle,
  }
  const Icon = icons[id] || BookOpen
  return <Icon className="h-6 w-6" aria-hidden="true" />
}

const initialSection = () => {
  if (typeof window === 'undefined') return 'overview'
  const hash = window.location.hash.replace('#', '')
  return sections.some((s) => s.id === hash) ? hash : 'overview'
}

const Help = () => {
  const [activeSection, setActiveSection] = useState(initialSection)
  const [searchQuery, setSearchQuery] = useState('')
  const contentRef = useRef(null)

  const query = searchQuery.trim().toLowerCase()
  const filteredSections = query
    ? sections.filter((s) => s.title.toLowerCase().includes(query) || s.content.toLowerCase().includes(query))
    : sections

  const activeContent = filteredSections.find((s) => s.id === activeSection) || filteredSections[0] || null
  const activeIndex = activeContent ? sections.findIndex((s) => s.id === activeContent.id) : -1
  const prev = activeIndex > 0 ? sections[activeIndex - 1] : null
  const next = activeIndex >= 0 && activeIndex < sections.length - 1 ? sections[activeIndex + 1] : null

  const goTo = (id) => {
    setActiveSection(id)
    window.history.replaceState(null, '', `#${id}`)
    if (window.innerWidth < 1024) {
      setTimeout(() => contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`Ayuda | ${COMPANY} Admin`}
        description={`Manual del sistema ${COMPANY}: roles, POS, tienda online, pagos y configuración.`}
        noindex
      />

      <div className="min-w-0 space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow mb-2">Manual de uso</span>
            <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Guía del sistema</h1>
            <p className="mt-1 text-neutral-600">Roles, POS, tienda online y administración de {COMPANY}.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <label htmlFor="help-search" className="sr-only">Buscar en el manual</label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
            <input
              id="help-search"
              type="search"
              placeholder="Buscar en el manual…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 pr-10"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-black" aria-label="Limpiar búsqueda">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-4">
          <aside className="min-w-0 lg:col-span-1">
            <nav aria-label="Secciones del manual" className="surface p-2 sm:p-3 lg:sticky lg:top-6">
              <ul className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
                {filteredSections.map((section) => {
                  const isActive = activeContent?.id === section.id
                  return (
                    <li key={section.id} className="flex-shrink-0 lg:flex-shrink">
                      <button
                        type="button"
                        onClick={() => goTo(section.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[44px] w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors lg:whitespace-normal ${
                          isActive ? 'bg-accent-100 text-primary-900' : 'text-neutral-700 hover:bg-neutral-100 hover:text-black'
                        }`}
                      >
                        <span className={`flex-shrink-0 ${isActive ? 'text-primary-900' : 'text-neutral-500'}`}>{section.icon}</span>
                        <span className="text-left">{section.title}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              {filteredSections.length === 0 && (
                <p className="px-3 py-4 text-center text-sm text-neutral-500">Sin resultados para “{searchQuery}”</p>
              )}
            </nav>
            {query && filteredSections.length > 0 && (
              <p className="mt-2 px-1 text-xs text-neutral-500" aria-live="polite">
                {filteredSections.length} {filteredSections.length === 1 ? 'sección coincide' : 'secciones coinciden'}
              </p>
            )}
          </aside>

          <div className="min-w-0 lg:col-span-3" ref={contentRef}>
            <AnimatePresence mode="wait">
              {activeContent ? (
                <motion.article
                  key={activeContent.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="surface min-w-0 p-5 sm:p-8"
                >
                  <header className="mb-6 flex items-center gap-4 border-b border-dark-border pb-5">
                    <span className="icon-tile h-12 w-12" aria-hidden="true">{sectionIcon(activeContent.id)}</span>
                    <h2 className="font-display text-xl font-bold text-primary-900 sm:text-2xl">{activeContent.title}</h2>
                  </header>

                  <div className="text-[0.95rem]">
                    {activeContent.id === 'faq' ? <FaqList content={activeContent.content} /> : renderMarkdown(activeContent.content)}
                  </div>

                  <footer className="mt-8 flex flex-col gap-3 border-t border-dark-border pt-5 sm:flex-row sm:justify-between">
                    {prev ? (
                      <button type="button" onClick={() => goTo(prev.id)} className="btn-secondary justify-start text-left">
                        <ChevronLeft className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                        <span className="truncate">{prev.title}</span>
                      </button>
                    ) : <span />}
                    {next && (
                      <button type="button" onClick={() => goTo(next.id)} className="btn-secondary justify-end text-right">
                        <span className="truncate">{next.title}</span>
                        <ChevronRight className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      </button>
                    )}
                  </footer>
                </motion.article>
              ) : (
                <div className="surface px-4 py-16 text-center">
                  <p className="text-neutral-600">No encontramos nada para “{searchQuery}”.</p>
                  <button type="button" onClick={() => setSearchQuery('')} className="btn-outline mt-4">Ver todo el manual</button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}

export default Help