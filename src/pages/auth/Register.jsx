import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import {
  UserPlus, Mail, LockKeyhole, Eye, EyeOff, ArrowLeft, Loader2,
  Check, AlertCircle, Palette, Truck, ShieldCheck,
} from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const perks = [
  { icon: Palette, text: 'Todo para pintar: pinturas, esmaltes, brochas y rodillos' },
  { icon: Truck, text: 'Envíos a Facatativá, Bojacá, Madrid, Mosquera, Funza y todo Colombia' },
  { icon: ShieldCheck, text: 'Compra más rápido y sigue cada pedido desde tu cuenta' },
]

/* Medidor orientativo: la única regla obligatoria sigue siendo 8 caracteres */
const strengthLevels = [
  { label: '', bar: 'bg-neutral-200', text: 'text-neutral-500' },
  { label: 'Débil', bar: 'bg-red-500', text: 'text-red-600' },
  { label: 'Aceptable', bar: 'bg-accent-500', text: 'text-accent-700' },
  { label: 'Buena', bar: 'bg-green-500', text: 'text-green-700' },
  { label: 'Excelente', bar: 'bg-green-600', text: 'text-green-700' },
]

function getStrength(pw) {
  if (!pw) return 0
  let score = 0
  if (pw.length >= 8) score++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++
  return Math.max(score, 1)
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }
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

function PasswordToggle({ shown, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black"
      aria-label={shown ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      aria-pressed={shown}
    >
      {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
    </button>
  )
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const strength = useMemo(() => getStrength(formData.password), [formData.password])
  const level = strengthLevels[strength]
  const passwordsMatch =
    formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword

  const validate = () => {
    const next = {}
    if (!formData.firstName.trim()) next.firstName = 'Escribe tu nombre'
    if (!formData.lastName.trim()) next.lastName = 'Escribe tu apellido'
    if (!formData.email.trim()) next.email = 'Escribe tu correo electrónico'
    else if (!EMAIL_RE.test(formData.email.trim())) next.email = 'Revisa el formato del correo (ej. tu@email.com)'
    if (!formData.password) next.password = 'Crea una contraseña'
    else if (formData.password.length < 8) next.password = 'Debe tener mínimo 8 caracteres'
    if (!formData.confirmPassword) next.confirmPassword = 'Repite tu contraseña'
    else if (formData.password !== formData.confirmPassword) next.confirmPassword = 'Las contraseñas no coinciden'
    if (!acceptTerms) next.acceptTerms = 'Debes aceptar los términos para crear tu cuenta'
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
      await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      })
      toast.success('¡Cuenta creada! Ya puedes comprar.')
      navigate('/cuenta', { replace: true })
    } catch (error) {
      console.error('Register error:', error)
      toast.error(error.response?.data?.error || 'No pudimos crear tu cuenta. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const inputClass = (name, extra = '') =>
    `input ${extra} ${errors[name] ? 'border-red-500 focus:ring-red-500/30' : ''}`

  return (
    <MotionConfig reducedMotion="user">
      <SEO
        title={`Crear cuenta | ${COMPANY}`}
        description={`Crea tu cuenta en ${COMPANY} para gestionar pedidos, direcciones y preferencias.`}
        noindex
      />

      <div className="flex min-h-screen bg-white lg:min-h-[calc(100vh-112px)]">
        {/* Panel visual — desde lg */}
        <div className="relative hidden overflow-hidden bg-primary-900 lg:block lg:w-1/2">
          <img
            src="/assets/images/register.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-950/90 via-primary-900/45 to-primary-900/15" />

          <div className="relative flex h-full flex-col justify-between p-8 xl:p-12">
            <Link
              to="/"
              className="inline-flex w-fit items-center gap-2 rounded-lg text-white/90 transition-colors hover:text-white"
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
                Crea tu cuenta y dale <span className="underline decoration-accent-500 decoration-4 underline-offset-[6px]">color</span> a tu próximo proyecto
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
          <div className="relative h-32 overflow-hidden bg-primary-900 sm:h-40 lg:hidden">
            <img
              src="/assets/images/register.webp"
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
            <motion.div variants={container} initial="hidden" animate="show" className="w-full max-w-md">
              <motion.div variants={item} className="mb-7 text-center lg:text-left">
                <div className="icon-tile mx-auto mb-4 lg:mx-0" aria-hidden="true">
                  <UserPlus className="h-5 w-5" />
                </div>
                <h1 className="mb-1.5 font-display text-3xl font-bold tracking-tight text-primary-900 sm:text-4xl">
                  Crea tu cuenta
                </h1>
                <p className="text-neutral-600">Solo toma un minuto. Los campos con * son obligatorios.</p>
              </motion.div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <motion.div variants={item} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="firstName" className="label">Nombre *</label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      value={formData.firstName}
                      onChange={handleChange}
                      className={inputClass('firstName')}
                      placeholder="Juan"
                      autoComplete="given-name"
                      aria-invalid={Boolean(errors.firstName)}
                      aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                      required
                    />
                    <FieldError id="firstName-error" message={errors.firstName} />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="label">Apellido *</label>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      value={formData.lastName}
                      onChange={handleChange}
                      className={inputClass('lastName')}
                      placeholder="Pérez"
                      autoComplete="family-name"
                      aria-invalid={Boolean(errors.lastName)}
                      aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                      required
                    />
                    <FieldError id="lastName-error" message={errors.lastName} />
                  </div>
                </motion.div>

                <motion.div variants={item}>
                  <label htmlFor="email" className="label">Correo electrónico *</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={inputClass('email', 'pl-12')}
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
                  <label htmlFor="password" className="label">Contraseña *</label>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      className={inputClass('password', 'pl-12 pr-14')}
                      placeholder="Mínimo 8 caracteres"
                      autoComplete="new-password"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'password-error' : 'password-strength'}
                      required
                    />
                    <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />
                  </div>
                  <FieldError id="password-error" message={errors.password} />

                  {formData.password && !errors.password && (
                    <div id="password-strength" className="mt-2" aria-live="polite">
                      <div className="flex gap-1.5" aria-hidden="true">
                        {[1, 2, 3, 4].map((n) => (
                          <span
                            key={n}
                            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${n <= strength ? level.bar : 'bg-neutral-200'}`}
                          />
                        ))}
                      </div>
                      <p className={`mt-1.5 text-xs font-medium ${level.text}`}>
                        Seguridad: {level.label}
                        {strength < 3 && <span className="font-normal text-neutral-500"> · combina mayúsculas, números y símbolos</span>}
                      </p>
                    </div>
                  )}
                </motion.div>

                <motion.div variants={item}>
                  <label htmlFor="confirmPassword" className="label">Confirmar contraseña *</label>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={inputClass('confirmPassword', 'pl-12 pr-14')}
                      placeholder="Repite tu contraseña"
                      autoComplete="new-password"
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                      required
                    />
                    <PasswordToggle shown={showConfirmPassword} onToggle={() => setShowConfirmPassword((v) => !v)} />
                  </div>
                  <FieldError id="confirmPassword-error" message={errors.confirmPassword} />
                  {passwordsMatch && !errors.confirmPassword && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-green-700" aria-live="polite">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Las contraseñas coinciden
                    </p>
                  )}
                </motion.div>

                <motion.div variants={item}>
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-neutral-700">
                    <input
                      id="acceptTerms"
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => {
                        setAcceptTerms(e.target.checked)
                        if (errors.acceptTerms) setErrors((prev) => ({ ...prev, acceptTerms: '' }))
                      }}
                      className="mt-0.5 h-5 w-5 flex-shrink-0 rounded border-neutral-300 text-primary-900 focus:ring-accent-500"
                      aria-invalid={Boolean(errors.acceptTerms)}
                      aria-describedby={errors.acceptTerms ? 'acceptTerms-error' : undefined}
                    />
                    <span>
                      Acepto los{' '}
                      <Link to="/terminos" target="_blank" rel="noopener noreferrer" className="font-medium text-black underline decoration-accent-500 decoration-2 underline-offset-4">
                        Términos y condiciones
                      </Link>{' '}
                      y la{' '}
                      <Link to="/politica-privacidad" target="_blank" rel="noopener noreferrer" className="font-medium text-black underline decoration-accent-500 decoration-2 underline-offset-4">
                        Política de privacidad
                      </Link>
                      .
                    </span>
                  </label>
                  <FieldError id="acceptTerms-error" message={errors.acceptTerms} />
                </motion.div>

                <motion.div variants={item}>
                  <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Creando tu cuenta…
                      </>
                    ) : (
                      'Crear cuenta'
                    )}
                  </button>
                </motion.div>
              </form>

              <motion.div variants={item} className="mt-7 border-t border-dark-border pt-6 text-center">
                <p className="text-sm text-neutral-600">
                  ¿Ya tienes cuenta?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-black underline decoration-accent-500 decoration-2 underline-offset-4 transition-colors hover:text-accent-700"
                  >
                    Inicia sesión
                  </Link>
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}