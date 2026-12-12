import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, FileText, RefreshCw, SearchX } from 'lucide-react';
import Navbar from './components/Navbar';
import { fetchNotes } from './services/notesApi';

/**
 * Memformat ISO timestamp menjadi tanggal singkat yang mudah dibaca.
 * @param {string} value
 * @returns {string}
 */
function formatNoteDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Kerangka utama aplikasi Mini Notes.
 * Mengelola state catatan, status pemuatan, pencarian, dan filter kategori.
 */
export default function App() {
  const [notes, setNotes] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'empty' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const loadNotes = useCallback(async (signalRef) => {
    setStatus('loading');
    setErrorMessage('');

    try {
      const data = await fetchNotes();
      if (signalRef?.cancelled) return;

      setNotes(data);
      setStatus(data.length === 0 ? 'empty' : 'success');
    } catch (error) {
      if (signalRef?.cancelled) return;

      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Terjadi kesalahan saat mengambil data catatan.'
      );
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const signalRef = { cancelled: false };
    loadNotes(signalRef);

    return () => {
      signalRef.cancelled = true;
    };
  }, [loadNotes]);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesCategory =
        selectedCategory === 'Semua' || note.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!query) return true;
      const title = String(note.title ?? '').toLowerCase();
      const content = String(note.content ?? '').toLowerCase();
      return title.includes(query) || content.includes(query);
    });
  }, [notes, searchQuery, selectedCategory]);

  const hasActiveFilter = selectedCategory !== 'Semua' || searchQuery.trim() !== '';

  const handleResetFilters = () => {
    setSelectedCategory('Semua');
    setSearchQuery('');
  };

  return (
    <div id="top" className="min-h-[100dvh] bg-primary text-tertiary flex flex-col">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-8 md:py-12">
        {/* Header Ringkas Bagian Catatan */}
        <section className="mb-8 flex flex-col gap-4 border-b border-surface/25 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-block h-px w-6 bg-secondary" aria-hidden="true" />
              <span className="font-sans text-[0.75rem] font-medium uppercase tracking-widest text-surface">
                Ruang Catatan Pribadi
              </span>
            </div>
            <h1 className="font-display text-[2.25rem] font-bold leading-tight text-accent">
              Koleksi Catatan
            </h1>
            <p className="mt-2 max-w-[72ch] font-sans text-base leading-[1.6] text-tertiary/85">
              Kelola ringkasan kuliah, refleksi pribadi, dan gagasan cepat dalam satu ruang yang
              terstruktur.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-sm border border-surface/35 bg-neutral px-3.5 py-2 font-mono text-[0.875rem] text-tertiary shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
              {status === 'loading'
                ? 'Memuat...'
                : `${filteredNotes.length} dari ${notes.length} catatan`}
            </span>
          </div>
        </section>

        {/* Status: Loading (Skeleton Shimmer, tanpa circular spinner) */}
        {status === 'loading' && (
          <section
            aria-label="Memuat daftar catatan"
            aria-busy="true"
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-sm border border-surface/25 bg-neutral p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="skeleton-shimmer h-5 w-20 rounded-sm" />
                  <div className="skeleton-shimmer h-4 w-24 rounded-sm" />
                </div>
                <div className="skeleton-shimmer mb-3 h-7 w-3/4 rounded-sm" />
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-full rounded-sm" />
                  <div className="skeleton-shimmer h-4 w-5/6 rounded-sm" />
                  <div className="skeleton-shimmer h-4 w-2/3 rounded-sm" />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Status: Error */}
        {status === 'error' && (
          <section
            role="alert"
            className="animate-fade-up mx-auto max-w-xl rounded-sm border border-surface/35 bg-neutral p-8 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-secondary/40 bg-primary text-accent">
              <AlertCircle className="h-6 w-6 text-secondary" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="font-display text-[1.5rem] font-semibold text-accent">
              Gagal Memuat Catatan
            </h2>
            <p className="mt-2 font-sans text-[0.875rem] leading-[1.6] text-surface">
              {errorMessage}
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => loadNotes()}
                className="inline-flex items-center gap-2 rounded-sm bg-accent px-5 py-3 font-sans text-[0.875rem] font-semibold text-neutral transition-[background-color,transform,box-shadow] duration-200 ease-out hover:bg-tertiary hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:-translate-y-px focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral"
              >
                <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
            </div>
          </section>
        )}

        {/* Status: Empty (Belum ada data sama sekali) */}
        {status === 'empty' && (
          <section className="animate-fade-up mx-auto max-w-xl rounded-sm border border-surface/35 bg-neutral p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-secondary/40 bg-primary text-accent">
              <FileText className="h-6 w-6 text-secondary" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="font-display text-[1.5rem] font-semibold text-accent">
              Belum Ada Catatan
            </h2>
            <p className="mt-2 font-sans text-[0.875rem] leading-[1.6] text-surface">
              Arsip catatan Anda masih kosong. Muat ulang data atau tambahkan catatan pertama Anda.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => loadNotes()}
                className="inline-flex items-center gap-2 rounded-sm border-[1.5px] border-surface px-5 py-2.5 font-sans text-[0.875rem] font-medium text-accent transition-[background-color,border-color,transform] duration-200 ease-out hover:border-accent hover:bg-primary/60 active:-translate-y-px focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral"
              >
                <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Muat Ulang</span>
              </button>
            </div>
          </section>
        )}

        {/* Status: Success tetapi hasil filter/pencarian kosong */}
        {status === 'success' && filteredNotes.length === 0 && (
          <section className="animate-fade-up mx-auto max-w-xl rounded-sm border border-surface/35 bg-neutral p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-secondary/40 bg-primary text-accent">
              <SearchX className="h-6 w-6 text-secondary" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="font-display text-[1.5rem] font-semibold text-accent">
              Catatan Tidak Ditemukan
            </h2>
            <p className="mt-2 font-sans text-[0.875rem] leading-[1.6] text-surface">
              Tidak ada catatan yang sesuai dengan pencarian atau kategori yang dipilih.
            </p>
            {hasActiveFilter && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-2 rounded-sm bg-accent px-5 py-3 font-sans text-[0.875rem] font-semibold text-neutral transition-[background-color,transform,box-shadow] duration-200 ease-out hover:bg-tertiary active:-translate-y-px focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral"
                >
                  <span>Reset Filter</span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* Status: Success dengan daftar catatan */}
        {status === 'success' && filteredNotes.length > 0 && (
          <section
            aria-label="Daftar catatan"
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {filteredNotes.map((note, index) => (
              <article
                key={note.id ?? `${note.title}-${index}`}
                style={{ animationDelay: `${Math.min(index, 8) * 80}ms` }}
                className="animate-fade-up group relative flex flex-col justify-between rounded-sm border border-surface/30 bg-neutral p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-[box-shadow,border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary/60 hover:shadow-[0_6px_20px_rgba(0,0,0,0.09)]"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-secondary/40 bg-primary px-2.5 py-1 font-sans text-[0.75rem] font-medium uppercase tracking-wider text-accent">
                      {note.color && (
                        <span
                          className="h-2 w-2 rounded-full border border-surface/40"
                          style={{ backgroundColor: note.color }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{note.category || 'Umum'}</span>
                    </span>

                    <time
                      dateTime={note.createdAt}
                      className="inline-flex items-center gap-1.5 font-mono text-[0.75rem] text-surface"
                    >
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{formatNoteDate(note.createdAt)}</span>
                    </time>
                  </div>

                  <h2 className="font-display text-[1.5rem] font-semibold leading-snug text-accent">
                    {note.title || 'Tanpa Judul'}
                  </h2>

                  <p className="mt-2.5 max-w-[72ch] whitespace-pre-line font-sans text-base leading-[1.6] text-tertiary/90">
                    {note.content}
                  </p>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
