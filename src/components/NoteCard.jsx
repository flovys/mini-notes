import { Calendar } from 'lucide-react';

export const DEFAULT_NOTE_COLOR = '#FFFFFF';

export const NOTE_COLOR_PALETTE = [
  { value: '#FFFFFF', label: 'Putih Netral' },
  { value: '#F5F0E8', label: 'Krem Hangat' },
  { value: '#EDE4D3', label: 'Gading Lembut' },
  { value: '#E8DFC8', label: 'Sampanye' },
  { value: '#D8C3A5', label: 'Latte Pasir' },
  { value: '#C9A84C', label: 'Emas Aksen' },
  { value: '#D5DDD0', label: 'Sage Lembut' },
  { value: '#D6DFE8', label: 'Biru Kabut' },
  { value: '#E6D5D2', label: 'Mawar Pudar' },
  { value: '#8B8680', label: 'Abu Hangat' },
  { value: '#333333', label: 'Abu Gelap' },
  { value: '#1A1A1A', label: 'Arang Pekat' },
];

/**
 * Menghitung relative luminance warna hex untuk menyesuaikan kontras teks kartu.
 * @param {string} hexColor
 * @returns {number} Nilai luminance antara 0 dan 1.
 */
function getRelativeLuminance(hexColor) {
  if (typeof hexColor !== 'string') return 1;
  const cleaned = hexColor.trim().replace(/^#/, '');
  const fullHex =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;

  if (!/^[0-9a-fA-F]{6}$/.test(fullHex)) return 1;

  const [r, g, b] = [0, 2, 4].map((offset) => {
    const channel = parseInt(fullHex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Menentukan apakah warna latar belakang tergolong gelap sehingga membutuhkan teks terang.
 * @param {string} hexColor
 * @returns {boolean}
 */
export function isDarkNoteColor(hexColor) {
  return getRelativeLuminance(hexColor) <= 0.18;
}

/**
 * Memformat ISO timestamp menjadi tanggal berbahasa Indonesia yang rapi.
 * @param {string} value
 * @returns {string}
 */
function formatNoteDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Menentukan token gaya kartu berdasarkan tingkat kecerahan warna latar belakang.
 * @param {string} cardColor
 */
function getCardToneStyles(cardColor) {
  const luminance = getRelativeLuminance(cardColor);
  const isDark = luminance <= 0.18;
  const isMediumTone = !isDark && luminance < 0.6;
  const isTintedLight = !isDark && luminance >= 0.6 && luminance < 0.92;

  if (isDark) {
    return {
      cardClass: 'border-secondary/40 hover:border-secondary',
      badgeClass: 'border-secondary/60 bg-neutral/10 text-primary',
      dateClass: 'text-primary/80',
      titleClass: 'text-neutral',
      contentClass: 'text-primary/90',
    };
  }

  if (isMediumTone) {
    return {
      cardClass: 'border-accent/25 hover:border-accent/60',
      badgeClass: 'border-accent/25 bg-primary/90 text-accent',
      dateClass: 'text-accent/85',
      titleClass: 'text-accent',
      contentClass: 'text-accent/90',
    };
  }

  return {
    cardClass: isTintedLight
      ? 'border-surface/45 hover:border-secondary/75'
      : 'border-surface/30 hover:border-secondary/65',
    badgeClass: isTintedLight
      ? 'border-secondary/45 bg-neutral/90 text-accent'
      : 'border-secondary/40 bg-primary text-accent',
    dateClass: isTintedLight ? 'text-tertiary/80' : 'text-surface',
    titleClass: 'text-accent',
    contentClass: 'text-tertiary/90',
  };
}

/**
 * Kartu catatan individual mengikuti spesifikasi kartu, tipografi, dan elevasi pada design.md.
 */
export default function NoteCard({ note, index = 0 }) {
  const cardColor =
    typeof note?.color === 'string' && note.color.trim()
      ? note.color.trim()
      : DEFAULT_NOTE_COLOR;

  const tone = getCardToneStyles(cardColor);

  return (
    <article
      style={{
        backgroundColor: cardColor,
        animationDelay: `${Math.min(index, 8) * 80}ms`,
      }}
      className={`animate-fade-up group relative flex h-full flex-col justify-between rounded-sm border p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-[box-shadow,border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(0,0,0,0.09)] ${tone.cardClass}`}
    >
      <div>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-sans text-[0.75rem] font-medium uppercase tracking-wider ${tone.badgeClass}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />
            <span>{note?.category || 'Umum'}</span>
          </span>

          <time
            dateTime={note?.createdAt}
            className={`inline-flex items-center gap-1.5 font-mono text-[0.75rem] ${tone.dateClass}`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{formatNoteDate(note?.createdAt)}</span>
          </time>
        </div>

        <h2 className={`font-display text-[1.5rem] font-semibold leading-snug ${tone.titleClass}`}>
          {note?.title || 'Tanpa Judul'}
        </h2>

        <p
          className={`mt-2.5 max-w-[72ch] whitespace-pre-line font-sans text-base leading-[1.6] ${tone.contentClass}`}
        >
          {note?.content}
        </p>
      </div>
    </article>
  );
}
