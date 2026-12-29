import { useState } from 'react';

interface PersonaAvatarProps {
  slug: string;
  name: string;
  size?: 'md' | 'lg';
}

interface AvatarStyle {
  bg1: string;
  bg2: string;
  ring: string;
  skin: string;
  hair: string;
  garment: string;
  accent: string;
  isFemale: boolean;
  glasses?: boolean;
  tilak?: boolean;
  motif: 'sun' | 'star' | 'lotus' | 'moon' | 'compass' | 'diamond';
}

const AVATAR_MAP: Record<string, AvatarStyle> = {
  'vedic-guru-aarav': { bg1: '#FFF5CC', bg2: '#FCD34D', ring: '#C62828', skin: '#D49A6A', hair: '#2C201C', garment: '#C62828', accent: '#F6B93B', isFemale: false, tilak: true, motif: 'sun' },
  'career-guide-dev': { bg1: '#FEF3C7', bg2: '#F59E0B', ring: '#9E1F1F', skin: '#C68652', hair: '#1F1B1A', garment: '#7C2D12', accent: '#FDE68A', isFemale: false, glasses: true, motif: 'compass' },
  'positive-saathi': { bg1: '#ECFDF5', bg2: '#A7F3D0', ring: '#0F766E', skin: '#DFAC82', hair: '#231917', garment: '#0F766E', accent: '#FCD34D', isFemale: true, motif: 'lotus' },
  'vastu-meera': { bg1: '#FFF1F2', bg2: '#FECDD3', ring: '#BE123C', skin: '#D9A074', hair: '#1E1615', garment: '#BE123C', accent: '#FBBF24', isFemale: true, motif: 'diamond' },
  'kp-vivek': { bg1: '#FFFBEB', bg2: '#FDE68A', ring: '#B45309', skin: '#CFA076', hair: '#6B7280', garment: '#92400E', accent: '#FEF3C7', isFemale: false, glasses: true, tilak: true, motif: 'star' },
  'lalkitab-raghav': { bg1: '#FEF2F2', bg2: '#FCA5A5', ring: '#B91C1C', skin: '#C98E60', hair: '#374151', garment: '#B91C1C', accent: '#FDE047', isFemale: false, tilak: true, motif: 'sun' },
  'numerology-nandini': { bg1: '#FFF7ED', bg2: '#FDBA74', ring: '#C2410C', skin: '#E0B08A', hair: '#271C19', garment: '#C2410C', accent: '#FEF08A', isFemale: true, motif: 'star' },
  'tarot-tara': { bg1: '#FAF5FF', bg2: '#D8B4FE', ring: '#7E22CE', skin: '#D7A176', hair: '#1C1420', garment: '#6B21A8', accent: '#FDE047', isFemale: true, motif: 'moon' },
  'family-kavya': { bg1: '#FFF1F2', bg2: '#FBCFE8', ring: '#9F1239', skin: '#E2B48E', hair: '#241816', garment: '#9F1239', accent: '#FDE68A', isFemale: true, motif: 'lotus' },
  'panchang-somesh': { bg1: '#FEFCE8', bg2: '#FDE047', ring: '#A16207', skin: '#C78E60', hair: '#4B5563', garment: '#A16207', accent: '#FFFDF2', isFemale: false, tilak: true, motif: 'sun' },
  'student-rohan': { bg1: '#F0F9FF', bg2: '#BAE6FD', ring: '#0369A1', skin: '#D39A6C', hair: '#1F2937', garment: '#0369A1', accent: '#FDE68A', isFemale: false, glasses: true, motif: 'compass' },
  'prashna-ananya': { bg1: '#FDF4FF', bg2: '#F0ABFC', ring: '#86198F', skin: '#DDA87D', hair: '#21171A', garment: '#86198F', accent: '#FEF08A', isFemale: true, motif: 'diamond' },
  'love-guru-aaruhi': { bg1: '#FFF1F2', bg2: '#FDA4AF', ring: '#E11D48', skin: '#E2B48E', hair: '#241816', garment: '#E11D48', accent: '#FDE68A', isFemale: true, motif: 'lotus' },
  'reiki-shanti': { bg1: '#F0FDFA', bg2: '#99F6E4', ring: '#0D9488', skin: '#DDA87D', hair: '#231917', garment: '#0D9488', accent: '#FEF08A', isFemale: true, motif: 'lotus' },
  'fengshui-lin': { bg1: '#ECFDF5', bg2: '#6EE7B7', ring: '#059669', skin: '#E7C1A0', hair: '#1E1B18', garment: '#047857', accent: '#FDE68A', isFemale: true, motif: 'compass' },
  'horary-vikram': { bg1: '#FFFBEB', bg2: '#FCD34D', ring: '#B45309', skin: '#C98E60', hair: '#2C201C', garment: '#92400E', accent: '#FEF3C7', isFemale: false, glasses: true, tilak: true, motif: 'star' },
  'nadi-siddharth': { bg1: '#FFF7ED', bg2: '#FDBA74', ring: '#9A3412', skin: '#C48A5A', hair: '#374151', garment: '#7C2D12', accent: '#FDE047', isFemale: false, tilak: true, motif: 'sun' },
};

const DEFAULT_STYLE: AvatarStyle = AVATAR_MAP['vedic-guru-aarav'];

export function PersonaAvatar({ slug, name, size = 'lg' }: PersonaAvatarProps) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const s = AVATAR_MAP[slug] ?? DEFAULT_STYLE;
  const dim = size === 'md' ? 'h-12 w-12' : 'h-16 w-16';
  const gid = `av-${slug}`;

  if (!photoFailed) {
    return (
      <div
        className={`${dim} relative shrink-0 overflow-hidden rounded-full border-2 bg-white shadow-md`}
        style={{ borderColor: s.ring }}
        title={name}
      >
        <img
          src={`/avatars/${slug}.jpg`}
          alt={name}
          onError={() => setPhotoFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dim} shrink-0 overflow-hidden rounded-full border-2 bg-white shadow-md`}
      style={{ borderColor: s.ring }}
      title={name}
    >
      <svg viewBox="0 0 96 96" className="h-full w-full" aria-label={name}>
        <defs>
          <radialGradient id={gid} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor={s.bg1} />
            <stop offset="100%" stopColor={s.bg2} />
          </radialGradient>
        </defs>

        {/* Warm cosmic backdrop */}
        <rect width="96" height="96" fill={`url(#${gid})`} />
        <circle cx="48" cy="48" r="42" fill="none" stroke={s.ring} strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 3" />

        {/* Subtle zodiac halo motif behind head */}
        {s.motif === 'sun' && (
          <g stroke={s.accent} strokeWidth="2" opacity="0.65">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="48" y1="8" x2="48" y2="16" transform={`rotate(${a} 48 44)`} />
            ))}
          </g>
        )}
        {s.motif === 'star' && (
          <g fill={s.accent} opacity="0.85">
            <circle cx="18" cy="24" r="2.2" />
            <circle cx="78" cy="22" r="2.5" />
            <circle cx="24" cy="14" r="1.4" />
            <circle cx="72" cy="36" r="1.6" />
          </g>
        )}
        {s.motif === 'moon' && (
          <path d="M74 16 A9 9 0 1 0 80 30 A7 7 0 1 1 74 16 Z" fill={s.accent} opacity="0.85" />
        )}
        {(s.motif === 'lotus' || s.motif === 'compass' || s.motif === 'diamond') && (
          <circle cx="48" cy="40" r="30" fill="none" stroke={s.accent} strokeOpacity="0.5" strokeWidth="2" />
        )}

        {/* Shoulders / traditional attire */}
        <path
          d="M16 96 C18 72, 32 64, 48 64 C64 64, 78 72, 80 96 Z"
          fill={s.garment}
        />
        {/* Shawl / collar accent */}
        <path d="M36 66 L48 80 L60 66" fill="none" stroke={s.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Hair back for female portraits */}
        {s.isFemale && (
          <path d="M27 42 C25 22, 36 16, 48 16 C60 16, 71 22, 69 42 L72 68 C66 72, 58 70, 56 64 L40 64 C38 70, 30 72, 24 68 Z" fill={s.hair} />
        )}

        {/* Neck */}
        <rect x="42" y="56" width="12" height="12" rx="5" fill={s.skin} />

        {/* Head */}
        <ellipse cx="48" cy="42" rx="16.5" ry="19" fill={s.skin} />

        {/* Hair crown */}
        <path
          d={
            s.isFemale
              ? 'M31 39 C31 24, 39 19, 48 19 C57 19, 65 24, 65 39 C60 32, 54 29, 48 29 C42 29, 36 32, 31 39 Z'
              : 'M31 38 C30 22, 38 18, 48 18 C58 18, 66 22, 65 38 C63 31, 56 26, 48 26 C40 26, 33 31, 31 38 Z'
          }
          fill={s.hair}
        />

        {/* Eyes */}
        <circle cx="42" cy="41.5" r="2" fill="#1F1614" />
        <circle cx="54" cy="41.5" r="2" fill="#1F1614" />
        <circle cx="42.7" cy="40.8" r="0.6" fill="#FFFFFF" />
        <circle cx="54.7" cy="40.8" r="0.6" fill="#FFFFFF" />

        {/* Gentle eyebrows */}
        <path d="M38 37 Q42 35.5 45.5 37" fill="none" stroke={s.hair} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M50.5 37 Q54 35.5 58 37" fill="none" stroke={s.hair} strokeWidth="1.6" strokeLinecap="round" />

        {/* Spectacles */}
        {s.glasses && (
          <g fill="none" stroke="#3F2E28" strokeWidth="1.6">
            <rect x="37" y="38.5" width="9.5" height="6.5" rx="2.5" />
            <rect x="49.5" y="38.5" width="9.5" height="6.5" rx="2.5" />
            <line x1="46.5" y1="41.5" x2="49.5" y2="41.5" />
          </g>
        )}

        {/* Traditional subtle bindi or tilak */}
        {s.isFemale && <circle cx="48" cy="34.5" r="1.8" fill="#C62828" />}
        {s.tilak && (
          <g>
            <line x1="48" y1="30.5" x2="48" y2="36.5" stroke="#C62828" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="48" cy="34.5" r="1.2" fill="#FDE047" />
          </g>
        )}

        {/* Subtle warm smile */}
        <path d="M43.5 50 Q48 53.5 52.5 50" fill="none" stroke="#7A3E32" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}
