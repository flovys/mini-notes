import { BookMarked, Search, X } from 'lucide-react';

export const NOTE_CATEGORIES = ['Semua', 'Kuliah', 'Pribadi', 'Ide'];

/**
 * Navbar responsif untuk Mini Notes berisi identitas brand,
 * pencarian real-time, dan filter kategori catatan.
 */
export default function Navbar({
  searchQuery = '',
  onSearchChange,
  selectedCategory = 'Semua',
  onCategoryChange,
  onBrandClick,
  categories = NOTE_CATEGORIES,
}) {
  const categoryList =
    Array.isArray(categories) && categories.length > 0 ? categories : NOTE_CATEGORIES;
  return (
    <header className="sticky top-0 z-[100] border-b border-surface/25 bg-primary/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between md:gap-6">
        {/* Logo & Judul */}
        <div className="flex items-center justify-between gap-4">
          <a
            href="#top"
            onClick={() => onBrandClick?.()}
            className="group inline-flex items-center gap-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-primary"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-secondary/50 bg-neutral text-accent shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-transform duration-200 ease-out group-hover:-translate-y-0.5">
              <BookMarked className="h-5 w-5 text-secondary" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-display text-xl font-bold tracking-tight text-accent leading-none">
                Mini Notes
              </span>
              <span className="mt-1 font-sans text-[0.75rem] font-medium uppercase tracking-wider text-surface">
                Arsip Catatan
              </span>
            </div>
          </a>
        </div>

        {/* Pencarian Real-Time & Filter Kategori */}
        <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end md:gap-4">
          {/* Input Pencarian */}
          <div className="relative w-full md:max-w-xs">
            <label htmlFor="notes-search" className="sr-only">
              Cari catatan
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id="notes-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange?.(event.target.value)}
              placeholder="Cari judul atau isi catatan..."
              className="w-full rounded-sm border border-surface/40 bg-neutral py-2.5 pl-9 pr-9 font-sans text-[0.875rem] text-accent placeholder:text-surface transition-colors duration-200 ease-out focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-surface transition-colors duration-200 hover:text-accent focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filter Kategori */}
          <nav aria-label="Filter kategori catatan" className="flex flex-wrap items-center gap-2">
            {categoryList.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange?.(category)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-[0.875rem] transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out active:-translate-y-px focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-primary ${
                    isActive
                      ? 'border border-accent bg-accent font-medium text-neutral shadow-[0_2px_12px_rgba(0,0,0,0.06)]'
                      : 'border border-surface/40 bg-neutral/85 font-normal text-tertiary hover:border-surface hover:bg-neutral'
                  }`}
                >
                  {isActive && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-secondary"
                      aria-hidden="true"
                    />
                  )}
                  <span>{category}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
