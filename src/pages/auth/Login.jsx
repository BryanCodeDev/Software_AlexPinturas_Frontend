import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import {
  LockKeyhole, Mail, Eye, EyeOff, ArrowLeft, Loader2,
  Palette, Truck, ShieldCheck, AlertCircle,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const perks = [
  { icon: Palette, text: 'Pinturas, esmaltes, brochas, rodillos y ferretería' },
  { icon: Truck, text: 'Envíos a Facatativá, Bojacá, Madrid, Mosquera, Funza y todo Colombia' },
  { icon: ShieldCheck, text: 'Sigue tus pedidos y guarda tus datos de envío' },
]

/* Solo rutas internas: evita redirecciones raras desde ?redirect= */
const safeRedirect = (value) =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : '/cuenta'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } }
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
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

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const redirect = safeRedirect(new URLSearchParams(location.search).get('redirect'))

  const validate = () => {
    const next = {}
    if (!formData.email.trim()) next.email = 'Escribe tu correo electrónico'
    else if (!EMAIL_RE.test(formData.email.trim())) next.email = 'Revisa el formato del correo (ej. tu@email.com)'
    if (!formData.password) next.password = 'Escribe tu contraseña'
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    const newErrors = validate()
    setErrors(newErrors)

    const firstInvalid = Object.keys(newErrors)[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    setLoading(true)
    try {
      const data = await login(formData.email.trim(), formData.password)
      toast.success('¡Qué bueno verte de nuevo!')
      const destination = data.user?.role === 'admin' ? '/admin' : redirect
      navigate(destination, { replace: true })
    } catch (error) {
      console.error('Login error:', error)
      toast.error(error.response?.data?.error || 'No pudimos iniciar sesión. Revisa tus datos e inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleCaps = (e) => setCapsLock(e.getModifierState?.('CapsLock') || false)

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`Iniciar sesión | ${COMPANY}`}
        description={`Accede a tu cuenta de ${COMPANY} para gestionar pedidos, direcciones y preferencias.`}
        noindex
      />

      <div className="flex min-h-screen bg-white lg:min-h-[calc(100vh-112px)]">
        {/* Panel visual — desde lg */}
        <div className="relative hidden overflow-hidden bg-primary-900 lg:block lg:w-1/2">
          <img
            src="/assets/images/login.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-950/90 via-primary-900/45 to-primary-900/15" />

          <div className="relative flex h-full flex-col justify-between p-8 xl:p-12">
            <Link
              to="/"
              className="inline-flex w-fit items-center gap-2 rounded-lg text-white/90 transition-colors hover:text-white focus-visible:outline-white"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              Volver al inicio
            </Link>

            <div className="max-w-md">
              <span className="mb-4 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-accent-500">
                <span className="h-px w-8 bg-accent-500" aria-hidden="true" />
                {COMPANY}
              </span>
              <h2 className="mb-6 font-display text-3xl font-bold leading-tight text-white text-balance xl:text-4xl">
                Transforma tus espacios con los <span className="underline decoration-accent-500 decoration-4 underline-offset-[6px]">mejores colores</span>
              </h2>
              <ul className="space-y-3">
                {perks.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3 text-sm text-white/80 xl:text-base">
                    <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent-500 backdrop-blur-sm">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Panel del formulario */}
        <div className="flex w-full flex-col lg:w-1/2">
          {/* Mini hero móvil/tablet */}
          <div className="relative h-36 overflow-hidden bg-primary-900 sm:h-44 lg:hidden">
            <img
              src="/assets/images/login.webp"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-950/85 via-primary-900/30 to-primary-900/10" />
            <Link
              to="/"
              className="absolute left-4 top-4 inline-flex min-h-[44px] items-center gap-2 text-sm text-white/90 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Volver al inicio
            </Link>
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-accent-500">
              <span className="h-px w-6 bg-accent-500" aria-hidden="true" />
              {COMPANY}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center px-4 py-8 sm:py-10 lg:px-10 xl:px-16">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="w-full max-w-md"
            >
              <motion.div variants={item} className="mb-8 text-center lg:text-left">
                <div className="icon-tile mx-auto mb-4 lg:mx-0" aria-hidden="true">
                  <LockKeyhole className="h-5 w-5" />
                </div>
                <h1 className="mb-1.5 font-display text-3xl font-bold tracking-tight text-primary-900 sm:text-4xl">
                  Bienvenido de nuevo
                </h1>
                <p className="text-neutral-600">Inicia sesión para ver tus pedidos y comprar más rápido.</p>
              </motion.div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <motion.div variants={item}>
                  <label htmlFor="email" className="label">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`input pl-12 ${errors.email ? 'border-red-500 focus:ring-red-500/30' : ''}`}
                      placeholder="tu@email.com"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      required
                    />
                  </div>
                  <FieldError id="email-error" message={errors.email} />
                </motion.div>

                <motion.div variants={item}>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="password" className="label !mb-0">Contraseña</label>
                    <Link
                      to="/recuperar-password"
                      className="text-sm font-medium text-neutral-700 underline decoration-accent-500 decoration-2 underline-offset-4 transition-colors hover:text-black"
                    >
                      ¿Olvidaste tu contraseña?
                    </Link>
                  </div>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      onKeyUp={handleCaps}
                      onKeyDown={handleCaps}
                      onBlur={() => setCapsLock(false)}
                      className={`input pl-12 pr-14 ${errors.password ? 'border-red-500 focus:ring-red-500/30' : ''}`}
                      placeholder="Tu contraseña"
                      autoComplete="current-password"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'password-error' : capsLock ? 'caps-hint' : undefined}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black"
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <FieldError id="password-error" message={errors.password} />
                  {capsLock && !errors.password && (
                    <p id="caps-hint" className="mt-1.5 text-sm text-accent-700">
                      Tienes las mayúsculas activadas.
                    </p>
                  )}
                </motion.div>

                <motion.div variants={item}>
                  <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Iniciando sesión…
                      </>
                    ) : (
                      'Iniciar sesión'
                    )}
                  </button>
                </motion.div>
              </form>

              <motion.div variants={item} className="mt-8 border-t border-dark-border pt-6 text-center">
                <p className="text-sm text-neutral-600">
                  ¿Aún no tienes cuenta?{' '}
                  <Link
                    to="/registro"
                    className="font-semibold text-black underline decoration-accent-500 decoration-2 underline-offset-4 transition-colors hover:text-accent-700"
                  >
                    Regístrate gratis
                  </Link>
                </p>
                <p className="mt-3 text-xs text-neutral-500">
                  Al iniciar sesión aceptas nuestros{' '}
                  <Link to="/terminos" className="underline hover:text-black">Términos y condiciones</Link>.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}