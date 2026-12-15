import { useEffect, useRef, useState } from 'react'
import { Search, Barcode, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'

export default function ProductSearch({
  searchQuery,
  onSearchChange,
  onBarcodeSubmit,
  searchResults,
  searchLoading,
  searchPagination,
  onPageChange,
  onAddProduct,
}) {
  const [barcodeInput, setBarcodeInput] = useState('')
  const barcodeRef = useRef(null)
  const barcodeTimer = useRef(null)

  useEffect(() => () => clearTimeout(barcodeTimer.current), [])

  const submitBarcode = (value) => {
    const code = value.trim()
    if (!code) return
    clearTimeout(barcodeTimer.current)
    onBarcodeSubmit(code)
    setBarcodeInput('')
    barcodeRef.current?.focus()
  }

  /* Los lectores escriben muy rápido: si el campo queda quieto 300 ms, se envía solo */
  const handleBarcodeInput = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '')
    setBarcodeInput(value)
    clearTimeout(barcodeTimer.current)
    if (value.length >= 3) {
      barcodeTimer.current = setTimeout(() => submitBarcode(value), 300)
    }
  }

  const clearSearch = () => onSearchChange({ target: { value: '' } })

  /* Enter con un único resultado lo agrega al carrito */
  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchResults.length === 1 && !searchLoading) {
      e.preventDefault()
      onAddProduct?.(searchResults[0])
    }
  }

  const trimmedLength = searchQuery.trim().length
  const count = searchResults.length

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {/* Lector de código de barras */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submitBarcode(barcodeInput)
          }}
          className="relative"
        >
          <label htmlFor="pos-barcode" className="sr-only">Código de barras</label>
          <Barcode className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
          <input
            id="pos-barcode"
            ref={barcodeRef}
            type="text"
            inputMode="numeric"
            value={barcodeInput}
            onChange={handleBarcodeInput}
            placeholder="Escanear código de barras"
            className="w-full rounded-xl border-2 border-dark-border bg-white py-3 pl-12 pr-14 text-primary-900 transition-colors placeholder:text-neutral-500 focus:border-primary-900 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
            autoComplete="off"
            autoFocus
          />
          <button
            type="submit"
            disabled={!barcodeInput.trim()}
            className="absolute right-2 top-1/2 min-h-[36px] -translate-y-1/2 rounded-lg px-3 text-sm font-semibold text-primary-900 transition-colors hover:bg-accent-100 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            Ir
          </button>
        </form>

        {/* Búsqueda por texto */}
        <div className="relative">
          <label htmlFor="pos-search" className="sr-only">Buscar producto</label>
          {searchLoading ? (
            <Loader2 className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-primary-900" aria-hidden="true" />
          ) : (
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
          )}
          <input
            id="pos-search"
            type="search"
            value={searchQuery}
            onChange={onSearchChange}
            onKeyDown={handleSearchKeyDown}
            placeholder="Buscar por nombre o categoría"
            className="w-full rounded-xl border border-dark-border bg-white py-3 pl-12 pr-12 text-primary-900 transition-colors placeholder:text-neutral-500 focus:border-primary-900 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
            autoComplete="off"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-black"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Resumen y paginación */}
      <div aria-live="polite" className="min-h-[1.5rem]">
        {trimmedLength === 1 && (
          <p className="text-sm text-neutral-500">Escribe al menos 2 letras para buscar.</p>
        )}

        {trimmedLength >= 2 && !searchLoading && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-600">
            <span>
              {count === 0
                ? 'No encontramos productos con esa búsqueda'
                : `${count} producto${count !== 1 ? 's' : ''} encontrado${count !== 1 ? 's' : ''}`}
              {count === 1 && <span className="ml-2 text-neutral-500">· Enter para agregarlo</span>}
            </span>

            {searchPagination.totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPageChange(searchPagination.page - 1)}
                  disabled={searchPagination.page <= 1}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-dark-border bg-white transition-colors hover:border-primary-900 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="px-1 tabular-nums">
                  {searchPagination.page} / {searchPagination.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => onPageChange(searchPagination.page + 1)}
                  disabled={searchPagination.page >= searchPagination.totalPages}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-dark-border bg-white transition-colors hover:border-primary-900 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}