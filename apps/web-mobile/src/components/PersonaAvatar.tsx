import { useState } from 'react';

interface PersonaAvatarProps {
  slug: string;
  name: string;
  size?: 'md' | 'lg';
}

const RING_MAP: Record<string, string> = {
  'vedic-guru-aarav': '#C62828',
  'career-guide-dev': '#B45309',
  'positive-saathi': '#0F766E',
  'vastu-meera': '#9E1F1F',
  'kp-vivek': '#92400E',
  'lalkitab-raghav': '#B91C1C',
  'numerology-nandini': '#C2410C',
  'tarot-tara': '#7E22CE',
  'family-kavya': '#9F1239',
  'panchang-somesh': '#A16207',
  'student-rohan': '#0369A1',
  'prashna-ananya': '#86198F',
  'love-guru-aaruhi': '#E11D48',
  'reiki-shanti': '#0D9488',
  'fengshui-lin': '#047857',
  'horary-vikram': '#B45309',
  'nadi-siddharth': '#7C2D12',
};

function getInitials(name: string): string {
  const parts = name
    .replace(/^(Acharya|Pt\.|Dr\.|Guide)\s+/i, '')
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase();
}

/**
 * Renders real photorealistic portrait photos from `/avatars/<slug>.jpg`.
 * Clean luxury monogram fallback only when a photo file has not been added yet (zero cartoon SVGs).
 */
export function PersonaAvatar({ slug, name, size = 'lg' }: PersonaAvatarProps) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const ring = RING_MAP[slug] ?? '#C62828';
  const dim = size === 'md' ? 'h-12 w-12 text-xs' : 'h-16 w-16 text-base';

  return (
    <div
      className={`${dim} relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-gradient-to-br from-[#C62828] to-[#7F1D1D] font-bold tracking-wide text-amber-100 shadow-md`}
      style={{ borderColor: ring }}
      title={name}
    >
      {!photoFailed ? (
        <img
          src={`/avatars/${slug}.jpg`}
          alt={name}
          onError={() => setPhotoFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
