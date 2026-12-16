import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { Search, Eye, UserCheck, UserX, Loader2, X, AlertTriangle, Users as UsersIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import SEO from '../../components/seo/SEO'
import { adminUserService } from '../../services/admin'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

const COMPANY = 'ALEX Pinturas & Asociados S.A.S.'

const ROLE_LABELS = { admin: 'Administrador', manager: 'Manager', cashier: 'Cajero', user: 'Cliente' }
const ROLE_BADGE = {
  admin: 'bg-primary-900 text-white border-primary-900',
  manager: 'bg-primary-100 text-primary-800 border-primary-300',
  cashier: 'bg-accent-100 text-accent-800 border-accent-300',
  user: 'bg-neutral-100 text-neutral-700 border-neutral-200',
}
const ASSIGNABLE_ROLES = ['user', 'cashier', 'admin']

function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function pageWindow(current, total) {
  const size = Math.min(total, 5)
  return Array.from({ length: size }, (_, i) => {
    if (total <= 5 || current <= 3) return i + 1
    if (current >= total - 2) return total - 4 + i
    return current - 2 + i
  })
}

function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-center gap-2 border-t border-dark-border p-4">
      <button type="button" onClick={() => onChange(Math.max(1, page - 1))} disabled={page === 1} className="btn-secondary !min-h-[40px] px-3 py-2 text-sm" aria-label="Página anterior">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      {pageWindow(page, totalPages).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={page === n ? 'page' : undefined}
          className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors ${page === n ? 'bg-primary-900 text-white' : 'border border-dark-border bg-white text-neutral-700 hover:border-primary-900'}`}
        >
          {n}
        </button>
      ))}
      <button type="button" onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="btn-secondary !min-h-[40px] px-3 py-2 text-sm" aria-label="Página siguiente">
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  )
}

function Avatar({ user, size = 'h-10 w-10' }) {
  return (
    <div className={`${size} flex flex-shrink-0 items-center justify-center rounded-full bg-primary-900 text-sm font-bold text-accent-500`} aria-hidden="true">
      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
    </div>
  )
}

function RoleBadge({ role }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE[role] || ROLE_BADGE.user}`}>
      {ROLE_LABELS[role] || role}
    </span>
  )
}

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${active ? 'border-green-600/20 bg-green-600/10 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
      {active ? 'Activo' : 'Inactivo'}
    </span>
  )
}

export default function AdminUsers() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [pendingRole, setPendingRole] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDeactivate, setConfirmDeactivate] = useState(null)
  const [togglingId, setTogglingId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const seq = useRef(0)

  const debouncedSearch = useDebounced(search)

  useEffect(() => {
    const id = ++seq.current
    const load = async () => {
      setLoading(true)
      setError(false)
      try {
        const params = { page: currentPage, limit: 20, ...(role && { role }), ...(debouncedSearch.trim() && { search: debouncedSearch.trim() }) }
        const data = await adminUserService.getAll(params)
        if (id !== seq.current) return
        setUsers(data.users || [])
        setTotalPages(data.pagination?.totalPages || 1)
        setTotal(data.pagination?.total ?? null)
      } catch (err) {
        if (id !== seq.current) return
        console.error('Fetch users error:', err)
        setError(true)
        toast.error('No pudimos cargar los usuarios', { id: 'users-error' })
      } finally {
        if (id === seq.current) setLoading(false)
      }
    }
    load()
  }, [currentPage, role, debouncedSearch, reloadKey])

  const isSelf = (user) => me?.id !== undefined && String(me.id) === String(user.id)

  const closeModal = () => setSelectedUser(null)

  useEffect(() => {
    if (!selectedUser) return undefined
    const onKey = (e) => { if (e.key === 'Escape' && !saving) closeModal() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selectedUser, saving])

  const openUser = (user) => {
    setSelectedUser(user)
    setPendingRole(user.role)
  }

  const applyToggle = async (user) => {
    setTogglingId(user.id)
    try {
      await adminUserService.toggleStatus(user.id)
      toast.success(`Usuario ${user.isActive ? 'desactivado' : 'activado'}`)
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u)))
      setSelectedUser((prev) => (prev && prev.id === user.id ? { ...prev, isActive: !prev.isActive } : prev))
    } catch (err) {
      console.error('Toggle user status error:', err)
      toast.error('No pudimos actualizar el usuario')
    } finally {
      setTogglingId(null)
      setConfirmDeactivate(null)
    }
  }

  const handleToggleStatus = (user) => {
    if (isSelf(user)) {
      toast.error('No puedes desactivar tu propia cuenta')
      return
    }
    if (user.isActive) setConfirmDeactivate(user)
    else applyToggle(user)
  }

  const handleSaveRole = async () => {
    if (!selectedUser || pendingRole === selectedUser.role) return
    setSaving(true)
    try {
      await adminUserService.changeRole(selectedUser.id, pendingRole)
      toast.success(`Rol cambiado a ${ROLE_LABELS[pendingRole]?.toLowerCase() || pendingRole}`)
      setUsers((prev) => prev.map((u) => (u.id === selectedUser.id ? { ...u, role: pendingRole } : u)))
      setSelectedUser((prev) => ({ ...prev, role: pendingRole }))
    } catch (err) {
      console.error('Change role error:', err)
      toast.error(err.response?.data?.error || 'No pudimos cambiar el rol')
    } finally {
      setSaving(false)
    }
  }

  const roleOptions = ASSIGNABLE_ROLES.includes(selectedUser?.role) || !selectedUser ? ASSIGNABLE_ROLES : [selectedUser.role, ...ASSIGNABLE_ROLES]

  const actionButtons = (user) => (
    <div className="flex items-center justify-end gap-1">
      <button type="button" onClick={() => openUser(user)} className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black" aria-label={`Ver detalle de ${user.email}`}>
        <Eye className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => handleToggleStatus(user)}
        disabled={togglingId === user.id || isSelf(user)}
        title={isSelf(user) ? 'No puedes desactivar tu propia cuenta' : undefined}
        className={`flex h-10 w-10 items-center justify-center rounded-lg text-neutral-600 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${user.isActive ? 'hover:bg-red-50 hover:text-red-600' : 'hover:bg-accent-100 hover:text-accent-800'}`}
        aria-label={`${user.isActive ? 'Desactivar' : 'Activar'} ${user.email}`}
      >
        {togglingId === user.id ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : user.isActive ? <UserX className="h-5 w-5" aria-hidden="true" /> : <UserCheck className="h-5 w-5" aria-hidden="true" />}
      </button>
    </div>
  )

  return (
    <MotionConfig reducedMotion="user">
      <SEO title={`Usuarios | ${COMPANY} Admin`} description={`Gestiona los usuarios de ${COMPANY}.`} noindex />

      <div className="min-w-0 space-y-6">
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <span className="eyebrow mb-2">Panel administrativo</span>
          <h1 className="font-display text-2xl font-bold text-primary-900 sm:text-3xl">Usuarios</h1>
          <p className="mt-1 text-neutral-600">
            Gestiona cuentas, roles y permisos{total !== null && <> · <strong className="text-primary-900">{total}</strong> en total</>}
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }} className="surface p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="user-search" className="sr-only">Buscar usuarios</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
              <input
                id="user-search"
                type="search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
                placeholder="Buscar por nombre, correo o teléfono"
                className="input pl-11"
              />
            </div>
            <div>
              <label htmlFor="user-role" className="sr-only">Filtrar por rol</label>
              <select id="user-role" value={role} onChange={(e) => { setRole(e.target.value); setCurrentPage(1) }} className="input sm:w-56">
                <option value="">Todos los roles</option>
                <option value="admin">Administradores</option>
                <option value="cashier">Cajeros</option>
                <option value="user">Clientes</option>
              </select>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="surface overflow-hidden">
          {loading ? (
            <div className="space-y-3 p-5" aria-busy="true" aria-label="Cargando usuarios">
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : error ? (
            <div className="px-4 py-16 text-center">
              <p className="mb-4 text-neutral-700">No pudimos cargar los usuarios.</p>
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn-outline">Reintentar</button>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <div className="icon-tile mb-4 h-14 w-14" aria-hidden="true"><UsersIcon className="h-6 w-6" /></div>
              <h2 className="font-display text-xl font-bold text-primary-900">No encontramos usuarios</h2>
              <p className="mt-1 text-sm text-neutral-600">Prueba con otra búsqueda o cambia el filtro de rol.</p>
            </div>
          ) : (
            <>
              {/* Tabla (md+) */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-dark-border bg-neutral-100/70 text-left text-xs uppercase tracking-wide text-neutral-600">
                      <th scope="col" className="px-6 py-3.5 font-medium">Usuario</th>
                      <th scope="col" className="px-6 py-3.5 font-medium">Correo</th>
                      <th scope="col" className="px-6 py-3.5 font-medium">Rol</th>
                      <th scope="col" className="px-6 py-3.5 font-medium">Estado</th>
                      <th scope="col" className="px-6 py-3.5 font-medium">Registro</th>
                      <th scope="col" className="px-6 py-3.5 text-right font-medium">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, index) => (
                      <motion.tr
                        key={user.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.02 }}
                        className="border-b border-dark-border last:border-0 hover:bg-neutral-100/50"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar user={user} />
                            <div className="min-w-0">
                              <p className="font-medium text-primary-900">
                                {user.firstName} {user.lastName}
                                {isSelf(user) && <span className="ml-2 rounded-full bg-accent-100 px-2 py-0.5 text-xs font-semibold text-accent-800">Tú</span>}
                              </p>
                              <p className="text-xs text-neutral-500">{user.phone || 'Sin teléfono'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-xs truncate px-6 py-3.5 text-neutral-700">{user.email}</td>
                        <td className="px-6 py-3.5"><RoleBadge role={user.role} /></td>
                        <td className="px-6 py-3.5"><StatusBadge active={user.isActive} /></td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-neutral-600">{formatDate(user.createdAt)}</td>
                        <td className="px-6 py-3.5">{actionButtons(user)}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Tarjetas (móvil) */}
              <ul className="divide-y divide-dark-border md:hidden">
                {users.map((user) => (
                  <li key={user.id} className="flex items-center gap-3 p-4">
                    <Avatar user={user} size="h-11 w-11" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-primary-900">
                        {user.firstName} {user.lastName}{isSelf(user) && <span className="ml-2 text-xs font-semibold text-accent-700">(Tú)</span>}
                      </p>
                      <p className="truncate text-xs text-neutral-600">{user.email}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <RoleBadge role={user.role} />
                        <StatusBadge active={user.isActive} />
                      </div>
                    </div>
                    {actionButtons(user)}
                  </li>
                ))}
              </ul>
            </>
          )}

          <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
        </motion.div>
      </div>

      {/* Detalle */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) closeModal() }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="w-full max-w-md rounded-2xl bg-white shadow-card-hover"
            >
              <div className="flex items-start justify-between gap-4 border-b border-dark-border p-5">
                <div className="flex items-center gap-3">
                  <Avatar user={selectedUser} size="h-12 w-12" />
                  <div>
                    <h2 id="user-modal-title" className="font-display text-lg font-bold text-primary-900">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </h2>
                    <div className="mt-1 flex gap-1.5"><RoleBadge role={selectedUser.role} /><StatusBadge active={selectedUser.isActive} /></div>
                  </div>
                </div>
                <button type="button" onClick={closeModal} className="-mr-2 -mt-1 flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-black" aria-label="Cerrar">
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <dl className="space-y-3 text-sm">
                  <div><dt className="text-neutral-500">Correo</dt><dd className="break-all font-medium text-primary-900">{selectedUser.email}</dd></div>
                  <div><dt className="text-neutral-500">Teléfono</dt><dd className="font-medium text-primary-900">{selectedUser.phone || 'No registrado'}</dd></div>
                  <div><dt className="text-neutral-500">Registro</dt><dd className="font-medium text-primary-900">{formatDate(selectedUser.createdAt)}</dd></div>
                </dl>

                <div>
                  <label htmlFor="user-role-edit" className="label">Rol</label>
                  <div className="flex gap-2">
                    <select
                      id="user-role-edit"
                      value={pendingRole}
                      onChange={(e) => setPendingRole(e.target.value)}
                      className="input"
                      disabled={saving || isSelf(selectedUser)}
                    >
                      {roleOptions.map((r) => <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={handleSaveRole}
                      disabled={saving || pendingRole === selectedUser.role || isSelf(selectedUser)}
                      className="btn-primary flex-shrink-0 px-5"
                    >
                      {saving ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : 'Guardar'}
                    </button>
                  </div>
                  {isSelf(selectedUser) && <p className="mt-1.5 text-xs text-neutral-500">No puedes cambiar tu propio rol.</p>}
                  {pendingRole === 'admin' && selectedUser.role !== 'admin' && (
                    <p role="alert" className="mt-2 flex items-start gap-2 rounded-lg bg-accent-50 p-3 text-xs text-primary-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      Un administrador tiene acceso total: productos, pedidos, usuarios y configuración.
                    </p>
                  )}
                  {pendingRole === 'cashier' && selectedUser.role !== 'cashier' && (
                    <p className="mt-2 text-xs text-neutral-600">El cajero solo accede al módulo de Caja (POS).</p>
                  )}
                </div>

                <div className="flex justify-end border-t border-dark-border pt-4">
                  <button type="button" onClick={closeModal} className="btn-secondary">Cerrar</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmar desactivación */}
      <AnimatePresence>
        {confirmDeactivate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-primary-950/60 p-4 backdrop-blur-sm"
            onMouseDown={(e) => { if (e.target === e.currentTarget) setConfirmDeactivate(null) }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="deactivate-title"
          >
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card-hover">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600" aria-hidden="true"><UserX className="h-5 w-5" /></div>
              <h2 id="deactivate-title" className="mb-2 font-display text-xl font-bold text-primary-900">¿Desactivar usuario?</h2>
              <p className="mb-6 text-sm text-neutral-600">
                <strong className="font-medium text-primary-900">{confirmDeactivate.firstName} {confirmDeactivate.lastName}</strong> ya no podrá iniciar sesión. Puedes reactivarlo cuando quieras.
              </p>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setConfirmDeactivate(null)} className="btn-secondary" autoFocus>Cancelar</button>
                <button type="button" onClick={() => applyToggle(confirmDeactivate)} disabled={togglingId === confirmDeactivate.id} className="btn bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600">
                  {togglingId === confirmDeactivate.id && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Desactivar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}