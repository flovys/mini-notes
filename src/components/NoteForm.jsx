import { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, FilePlus2, Plus } from 'lucide-react';
import { DEFAULT_NOTE_COLOR, NOTE_COLOR_PALETTE, isDarkNoteColor } from './NoteCard';

export const NOTE_FORM_CATEGORIES = ['Kuliah', 'Pribadi', 'Ide'];

/**
 * Form responsif untuk membuat catatan baru sesuai pedoman tipografi,
 * palet warna, input, dan tombol pada design.md.
 */
export default function NoteForm({
  onAddNote,
  isSubmitting: externalSubmitting = false,
  availableCategories = NOTE_FORM_CATEGORIES,
}) {
  const categories = useMemo(() => {
    const source =
      Array.isArray(availableCategories) && availableCategories.length > 0
        ? availableCategories
        : NOTE_FORM_CATEGORIES;
    const seen = new Set();
    const list = [];

    for (const item of source) {
      const trimmed = typeof item === 'string' ? item.trim() : '';
      if (!trimmed || trimmed.toLowerCase() === 'semua') continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(trimmed);
    }

    return list.length > 0 ? list : NOTE_FORM_CATEGORIES;
  }, [availableCategories]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [color, setColor] = useState(DEFAULT_NOTE_COLOR);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [internalSubmitting, setInternalSubmitting] = useState(false);
  const customCategoryInputRef = useRef(null);

  const isSubmitting = externalSubmitting || internalSubmitting;
  const selectedColorMeta =
    NOTE_COLOR_PALETTE.find((item) => item.value === color) ?? NOTE_COLOR_PALETTE[0];

  const validateForm = () => {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Judul catatan wajib diisi.';
    }

    if (isCustomCategory && !customCategory.trim()) {
      nextErrors.category = 'Nama kategori baru wajib diisi.';
    }

    if (!content.trim()) {
      nextErrors.content = 'Isi catatan tidak boleh kosong.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory(categories[0]);
    setIsCustomCategory(false);
    setCustomCategory('');
    setColor(DEFAULT_NOTE_COLOR);
    setErrors({});
    setSubmitError('');
  };

  const handleSelectExistingCategory = (item) => {
    setIsCustomCategory(false);
    setCategory(item);
    if (errors.category) {
      setErrors((prev) => ({ ...prev, category: undefined }));
    }
  };

  const handleEnableCustomCategory = () => {
    setIsCustomCategory(true);
    setTimeout(() => {
      customCategoryInputRef.current?.focus();
    }, 0);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    if (!validateForm()) {
      return;
    }

    let resolvedCategory = category;
    if (isCustomCategory) {
      const rawCustom = customCategory.trim();
      const matchedExisting = categories.find(
        (item) => item.toLowerCase() === rawCustom.toLowerCase()
      );
      resolvedCategory = matchedExisting ?? rawCustom;
    }

    const newNote = {
      title: title.trim(),
      content: content.trim(),
      category: resolvedCategory,
      color,
    };

    try {
      setInternalSubmitting(true);
      await onAddNote?.(newNote);
      resetForm();
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : 'Gagal menyimpan catatan. Silakan coba lagi.'
      );
    } finally {
      setInternalSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="note-form-heading"
      className="animate-fade-up mb-10 rounded-sm border border-surface/35 bg-neutral p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] md:p-8"
    >
      <div className="mb-6 flex flex-col gap-2 border-b border-surface/20 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1.5 flex items-center gap-2">
            <span className="inline-block h-px w-5 bg-secondary" aria-hidden="true" />
            <span className="font-sans text-[0.75rem] font-medium uppercase tracking-widest text-surface">
              Catatan Baru
            </span>
          </div>
          <h2 id="note-form-heading" className="font-display text-[1.5rem] font-semibold text-accent">
            Tulis Catatan
          </h2>
        </div>
        <p className="font-sans text-[0.875rem] text-surface">
          Kolom bertanda <span className="font-semibold text-accent">*</span> wajib diisi.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Judul Catatan */}
        <div>
          <label
            htmlFor="note-title"
            className="mb-2 block font-sans text-[0.875rem] font-medium text-accent"
          >
            Judul Catatan <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="note-title"
            name="title"
            type="text"
            required
            disabled={isSubmitting}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (errors.title && event.target.value.trim()) {
                setErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            placeholder="Contoh: Ringkasan Algoritma & Struktur Data"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'note-title-error' : undefined}
            className={`w-full rounded-sm border bg-neutral px-3.5 py-2.5 font-sans text-base text-accent placeholder:text-surface transition-colors duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral disabled:cursor-not-allowed disabled:bg-primary/50 ${
              errors.title
                ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                : 'border-surface/45 focus:border-accent'
            }`}
          />
          {errors.title && (
            <p id="note-title-error" className="mt-1.5 font-sans text-[0.875rem] text-[#B91C1C]">
              {errors.title}
            </p>
          )}
        </div>

        {/* Pilihan Kategori (Kategori Tersedia + Buat Kategori Sendiri) */}
        <div>
          <span
            id="note-category-label"
            className="mb-2 block font-sans text-[0.875rem] font-medium text-accent"
          >
            Kategori
          </span>

          <div
            role="group"
            aria-labelledby="note-category-label"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((item) => {
              const isSelected = !isCustomCategory && category === item;
              return (
                <button
                  key={item}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSelectExistingCategory(item)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-3.5 py-2 font-sans text-[0.875rem] transition-[background-color,border-color,color,transform] duration-200 ease-out active:-translate-y-px focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-accent bg-accent font-medium text-neutral'
                      : 'border-surface/45 bg-neutral font-normal text-tertiary hover:border-surface hover:bg-primary/60'
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />
                  )}
                  <span>{item}</span>
                </button>
              );
            })}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleEnableCustomCategory}
              aria-pressed={isCustomCategory}
              className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-3.5 py-2 font-sans text-[0.875rem] transition-[background-color,border-color,color,transform] duration-200 ease-out active:-translate-y-px focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral disabled:cursor-not-allowed disabled:opacity-60 ${
                isCustomCategory
                  ? 'border-accent bg-accent font-medium text-neutral'
                  : 'border-dashed border-surface/70 bg-primary/40 font-medium text-accent hover:border-accent hover:bg-primary/80'
              }`}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Buat Kategori</span>
            </button>
          </div>

          {isCustomCategory && (
            <div className="mt-3 max-w-md">
              <label
                htmlFor="note-custom-category"
                className="mb-1.5 block font-sans text-[0.75rem] font-medium uppercase tracking-wider text-surface"
              >
                Nama Kategori Baru <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                ref={customCategoryInputRef}
                id="note-custom-category"
                name="customCategory"
                type="text"
                disabled={isSubmitting}
                value={customCategory}
                onChange={(event) => {
                  setCustomCategory(event.target.value);
                  if (errors.category && event.target.value.trim()) {
                    setErrors((prev) => ({ ...prev, category: undefined }));
                  }
                }}
                placeholder="Contoh: Pekerjaan, Belanja, Proyek"
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'note-category-error' : undefined}
                className={`w-full rounded-sm border bg-neutral px-3.5 py-2 font-sans text-[0.875rem] text-accent placeholder:text-surface transition-colors duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral disabled:cursor-not-allowed disabled:bg-primary/50 ${
                  errors.category
                    ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                    : 'border-surface/45 focus:border-accent'
                }`}
              />
              {errors.category && (
                <p
                  id="note-category-error"
                  className="mt-1.5 font-sans text-[0.875rem] text-[#B91C1C]"
                >
                  {errors.category}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Isi Catatan */}
        <div>
          <label
            htmlFor="note-content"
            className="mb-2 block font-sans text-[0.875rem] font-medium text-accent"
          >
            Isi Catatan <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="note-content"
            name="content"
            rows={4}
            required
            disabled={isSubmitting}
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              if (errors.content && event.target.value.trim()) {
                setErrors((prev) => ({ ...prev, content: undefined }));
              }
            }}
            placeholder="Tuliskan poin penting, gagasan, atau catatan Anda di sini..."
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? 'note-content-error' : undefined}
            className={`w-full resize-y rounded-sm border bg-neutral px-3.5 py-2.5 font-sans text-base leading-[1.6] text-accent placeholder:text-surface transition-colors duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral disabled:cursor-not-allowed disabled:bg-primary/50 ${
              errors.content
                ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                : 'border-surface/45 focus:border-accent'
            }`}
          />
          {errors.content && (
            <p id="note-content-error" className="mt-1.5 font-sans text-[0.875rem] text-[#B91C1C]">
              {errors.content}
            </p>
          )}
        </div>

        {/* Pilihan Warna Kartu & Tombol Submit */}
        <div className="flex flex-col gap-5 border-t border-surface/20 pt-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span
                id="note-color-label"
                className="font-sans text-[0.875rem] font-medium text-accent"
              >
                Warna Kartu
              </span>
              <span className="font-mono text-[0.75rem] text-surface">
                {selectedColorMeta.label}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="note-color-label"
              className="flex flex-wrap items-center gap-2.5"
            >
              {NOTE_COLOR_PALETTE.map((swatch) => {
                const isSelected = color === swatch.value;
                const isDarkSwatch = isDarkNoteColor(swatch.value);

                return (
                  <button
                    key={swatch.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`Pilih warna ${swatch.label}`}
                    title={swatch.label}
                    disabled={isSubmitting}
                    onClick={() => setColor(swatch.value)}
                    style={{ backgroundColor: swatch.value }}
                    className={`flex h-9 w-9 items-center justify-center rounded-sm border transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral disabled:cursor-not-allowed disabled:opacity-60 ${
                      isSelected
                        ? 'border-accent ring-2 ring-accent ring-offset-2 ring-offset-neutral'
                        : 'border-surface/60'
                    }`}
                  >
                    {isSelected && (
                      <Check
                        className={`h-4 w-4 ${isDarkSwatch ? 'text-neutral' : 'text-accent'}`}
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-accent px-6 py-3 font-sans text-[0.875rem] font-semibold text-neutral transition-[background-color,transform,box-shadow,opacity] duration-200 ease-out hover:bg-tertiary hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)] active:-translate-y-px focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-neutral disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-accent disabled:hover:shadow-none md:w-auto"
            >
              <FilePlus2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Catatan'}</span>
            </button>
          </div>
        </div>

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-sm border border-[#B91C1C]/35 bg-[#B91C1C]/5 px-4 py-3 font-sans text-[0.875rem] text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}
      </form>
    </section>
  );
}
