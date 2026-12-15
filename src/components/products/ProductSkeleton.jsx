/*
 * Variantes:
 *  - default  → igual que <ProductCard /> normal (imagen cuadrada)
 *  - featured → igual que <ProductCard variant="featured" /> (imagen 4/3 + botones)
 *  - list     → fila horizontal
 */
export default function ProductSkeleton({ variant = 'default' }) {
  if (variant === 'list') {
    return (
      <article className="card flex gap-4 p-4" role="listitem" aria-busy="true" aria-label="Cargando producto">
        <div className="skeleton h-20 w-20 flex-shrink-0 rounded-lg sm:h-24 sm:w-24" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="skeleton h-3 w-1/4 rounded" aria-hidden="true" />
          <div className="skeleton h-4 w-3/4 rounded" aria-hidden="true" />
          <div className="skeleton h-4 w-1/2 rounded" aria-hidden="true" />
          <div className="skeleton h-5 w-1/3 rounded" aria-hidden="true" />
          <div className="skeleton h-4 w-1/4 rounded" aria-hidden="true" />
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="skeleton h-10 w-full rounded-lg sm:w-24" aria-hidden="true" />
            <div className="skeleton h-10 w-full rounded-lg sm:w-24" aria-hidden="true" />
            <div className="skeleton h-10 flex-1 rounded-lg" aria-hidden="true" />
          </div>
        </div>
      </article>
    )
  }

  if (variant === 'featured') {
    return (
      <article className="card" role="listitem" aria-busy="true" aria-label="Cargando producto">
        <div className="card-image skeleton aspect-[4/3]" aria-hidden="true" />
        <div className="space-y-2 p-3 sm:space-y-3 sm:p-4">
          <div className="skeleton h-3 w-20 rounded-full" aria-hidden="true" />
          <div className="skeleton h-4 w-3/4 rounded" aria-hidden="true" />
          <div className="skeleton h-4 w-1/2 rounded" aria-hidden="true" />
          <div className="flex items-baseline gap-3">
            <div className="skeleton h-5 w-1/4 rounded" aria-hidden="true" />
            <div className="skeleton h-3 w-1/5 rounded" aria-hidden="true" />
          </div>
          <div className="skeleton h-3 w-1/3 rounded-full" aria-hidden="true" />
          <div className="flex flex-col gap-2 border-t border-dark-border pt-3 sm:flex-row">
            <div className="skeleton h-10 flex-1 rounded-lg" aria-hidden="true" />
            <div className="skeleton h-10 w-full rounded-lg sm:w-24" aria-hidden="true" />
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="card" role="listitem" aria-busy="true" aria-label="Cargando producto">
      <div className="card-image skeleton aspect-square" aria-hidden="true" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-3 w-20 rounded-full" aria-hidden="true" />
        <div className="skeleton h-4 w-3/4 rounded" aria-hidden="true" />
        <div className="skeleton h-4 w-1/2 rounded" aria-hidden="true" />
        <div className="skeleton h-5 w-1/3 rounded" aria-hidden="true" />
        <div className="skeleton h-3 w-1/3 rounded-full" aria-hidden="true" />
        <div className="skeleton h-9 w-full rounded-lg lg:hidden" aria-hidden="true" />
      </div>
    </article>
  )
}