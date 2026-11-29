import React from 'react';

interface MascotProps {
  mood?: 'normal' | 'happy' | 'think';
  className?: string;
}

export const MascotRaka: React.FC<MascotProps> = ({ mood = 'normal', className = 'w-16 h-16' }) => {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Ilustrasi maskot Raka si Penjelajah"
    >
      {/* Latar lingkaran alam lembut */}
      <circle cx="60" cy="60" r="56" fill="#E6EFE8" stroke="#166534" strokeWidth="2.5" />
      {/* Siluet gunung kecil di latar */}
      <path d="M16 86 L42 54 L60 72 L82 48 L104 86 Z" fill="#C7DEC9" />
      {/* Tubuh / jaket penjelajah */}
      <path d="M30 106 C32 84, 88 84, 90 106 Z" fill="#166534" />
      <path d="M48 87 L60 104 L72 87 Z" fill="#F5F7F5" />
      {/* Pin kompas kecil */}
      <circle cx="76" cy="96" r="5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      {/* Leher & kepala */}
      <rect x="53" y="74" width="14" height="12" rx="5" fill="#E8B892" />
      <circle cx="60" cy="57" r="21" fill="#F2C6A0" stroke="#784B2A" strokeWidth="1.5" />
      {/* Topi rimba penjelajah */}
      <ellipse cx="60" cy="40" rx="31" ry="6.5" fill="#8C5A32" stroke="#5C3A1E" strokeWidth="1.5" />
      <path d="M40 39 C41 23, 79 23, 80 39 Z" fill="#A46B3E" stroke="#5C3A1E" strokeWidth="1.5" />
      <rect x="40" y="34.5" width="40" height="4" fill="#15803D" />
      {/* Mata */}
      <circle cx="52" cy="56" r="2.6" fill="#1F2937" />
      <circle cx="68" cy="56" r="2.6" fill="#1F2937" />
      {/* Ekspresi mulut */}
      {mood === 'happy' && (
        <path d="M51 64 Q60 72 69 64" fill="none" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {mood === 'normal' && (
        <path d="M53 65 Q60 69 67 65" fill="none" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {mood === 'think' && (
        <>
          <line x1="54" y1="66" x2="65" y2="65" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="88" cy="30" r="3" fill="#D97706" />
        </>
      )}
    </svg>
  );
};

export const MountainHeroVisual: React.FC = () => {
  return (
    <div className="relative w-full h-full min-h-[220px] rounded-xl overflow-hidden border border-[#D4DDD6] bg-gradient-to-br from-[#DCEBE0] to-[#9BB8A3]">
      <img
        src="/assets/aistudio/01kc1abw9fhx8js0y5e9dtx6e9_2f57bc79.webp"
        alt="Pemandangan punggungan pegunungan lereng Argopuro di pagi hari dengan hamparan awan"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover block"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-end justify-between px-4 pb-3"
        aria-hidden="true"
      >
        <span className="text-xs font-medium text-white/90">
          Jalur Lereng Pegunungan Argopuro
        </span>
        <span className="font-math text-xs font-semibold text-white bg-black/45 px-2.5 py-1 rounded-md">
          Model Muatan = 2x + 3 (kg)
        </span>
      </div>
    </div>
  );
};

interface DistributiveProps {
  k: number;
  c: number;
}

export const DistributiveAreaVisualizer: React.FC<DistributiveProps> = ({ k, c }) => {
  return (
    <div className="bg-white border border-[#D4DDD6] rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-sm font-semibold text-[#14241B]">
          Model Luas Sifat Distributif: <span className="font-math text-[#15803D]">{k}(x + {c})</span>
        </span>
        <span className="text-sm font-math font-semibold text-[#143628] tabular-nums">
          = {k}x + {k * c}
        </span>
      </div>

      <div className="space-y-2" role="img" aria-label={`Visualisasi ${k} baris masing-masing berisi x ditambah ${c}`}>
        {Array.from({ length: k }).map((_, rowIdx) => (
          <div key={rowIdx} className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-2 text-xs font-math text-[#4B6153] tabular-nums">
              Paket {rowIdx + 1}
            </div>
            <div className="col-span-6 bg-[#E6EFE8] border border-[#15803D] rounded-lg py-2 px-3 text-center text-sm font-math font-semibold text-[#143628]">
              x (1 keranjang)
            </div>
            <div className="col-span-4 bg-[#FEF3C7] border border-[#D97706] rounded-lg py-2 px-3 text-center text-sm font-math font-semibold text-[#92400E] tabular-nums">
              +{c} kg lepas
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-[#4B6153] leading-relaxed">
        Terlihat ada <strong className="text-[#14241B]">{k} kotak x</strong> dan{' '}
        <strong className="text-[#14241B]">{k} kelompok +{c} kg</strong> (total {k * c} kg). Jadi{' '}
        <span className="font-math font-semibold">{k}(x + {c}) = {k}x + {k * c}</span>, bukan{' '}
        <span className="line-through text-[#B91C1C] font-math">{k}x + {c}</span>.
      </p>
    </div>
  );
};

interface AlgebraScaleProps {
  mode: 'load' | 'equiv';
  a: number;
  x: number;
  c: number;
  equivVariant: 'correct' | 'misconception';
  maxSafeLoadKg: number;
}

export const AlgebraBalanceLab: React.FC<AlgebraScaleProps> = ({
  mode,
  a,
  x,
  c,
  equivVariant,
  maxSafeLoadKg,
}) => {
  const leftTotal = a * x + c;
  // Pada mode ekuivalensi: bandingkan kiri = a(x + c) = ax + ac, dengan kanan:
  // 'correct' = ax + ac (selalu seimbang), 'misconception' = ax + c (tidak seimbang jika a > 1 dan c > 0)
  const equivLeftTotal = a * (x + c);
  const equivRightTotal = equivVariant === 'correct' ? a * x + a * c : a * x + c;

  const leftVal = mode === 'load' ? leftTotal : equivLeftTotal;
  const rightVal = mode === 'load' ? maxSafeLoadKg : equivRightTotal;

  const diff = leftVal - rightVal;
  // Sudut miring dibatasi -12 hingga +12 derajat
  const tiltDeg = Math.max(-12, Math.min(12, -diff * 0.45));

  const isBalanced = diff === 0;
  const isOverLimit = mode === 'load' && leftVal > maxSafeLoadKg;

  return (
    <div className="bg-white border border-[#D4DDD6] rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h4 className="text-sm font-semibold text-[#14241B]">
          {mode === 'load'
            ? 'Visualisasi Neraca Muatan vs Batas Aman Jalur Lereng'
            : 'Visualisasi Uji Ekuivalensi Bentuk Aljabar'}
        </h4>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-md border tabular-nums ${
            mode === 'load'
              ? isOverLimit
                ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]'
                : 'bg-[#ECFDF5] text-[#166534] border-[#86EFAC]'
              : isBalanced
              ? 'bg-[#ECFDF5] text-[#166534] border-[#86EFAC]'
              : 'bg-[#FFFBEB] text-[#B45309] border-[#FCD34D]'
          }`}
        >
          {mode === 'load'
            ? isOverLimit
              ? `MELEBIHI BATAS (+${leftVal - maxSafeLoadKg} kg)`
              : `AMAN (${leftVal} kg ≤ ${maxSafeLoadKg} kg)`
            : isBalanced
            ? 'SEIMBANG / EKUIVALEN'
            : `TIDAK EKUIVALEN (Selisih ${Math.abs(diff)} kg)`}
        </span>
      </div>

      <svg
        viewBox="0 0 560 250"
        className="w-full h-auto bg-[#F7FAF7] rounded-lg border border-[#E2E8E3]"
        role="img"
        aria-label="Neraca Aljabar Interaktif"
      >
        {/* Alas & tiang timbangan */}
        <rect x="235" y="218" width="90" height="14" rx="4" fill="#374151" />
        <rect x="273" y="88" width="14" height="132" rx="3" fill="#4B5563" />
        <polygon points="280,72 268,92 292,92" fill="#166534" />

        {/* Lengan neraca yang berputar sesuai selisih berat */}
        <g transform={`translate(280, 86) rotate(${tiltDeg})`}>
          <rect x="-195" y="-5" width="390" height="10" rx="5" fill="#1F2937" />
          <circle cx="0" cy="0" r="8" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />

          {/* Tali & piringan KIRI */}
          <line x1="-165" y1="4" x2="-195" y2="74" stroke="#6B7280" strokeWidth="2" />
          <line x1="-165" y1="4" x2="-135" y2="74" stroke="#6B7280" strokeWidth="2" />
          <rect x="-228" y="74" width="126" height="10" rx="4" fill="#374151" />

          {/* Isi Piringan KIRI: Keranjang (x) + Lepas */}
          {Array.from({ length: a }).map((_, idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            const bx = -220 + col * 38;
            const by = 46 - row * 26;
            return (
              <g key={`left-b-${idx}`} transform={`translate(${bx}, ${by})`}>
                <rect width="32" height="24" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="1.4" />
                <text x="16" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold" fontFamily="Cambria, Caladea, Georgia, serif">
                  {x}
                </text>
              </g>
            );
          })}
          {c > 0 && (
            <g transform="translate(-142, 48)">
              <circle cx="14" cy="12" r="13" fill="#0369A1" stroke="#0C4A6E" strokeWidth="1.4" />
              <text x="14" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold" fontFamily="Cambria, Caladea, Georgia, serif">
                +{mode === 'load' ? c : `${a}×${c}`}
              </text>
            </g>
          )}

          {/* Tali & piringan KANAN */}
          <line x1="165" y1="4" x2="135" y2="74" stroke="#6B7280" strokeWidth="2" />
          <line x1="165" y1="4" x2="195" y2="74" stroke="#6B7280" strokeWidth="2" />
          <rect x="102" y="74" width="126" height="10" rx="4" fill="#374151" />

          {mode === 'load' ? (
            <g transform="translate(132, 34)">
              <rect width="66" height="38" rx="6" fill="#475569" stroke="#1E293B" strokeWidth="1.6" />
              <text x="33" y="17" textAnchor="middle" fill="#F8FAFC" fontSize="9" fontFamily="Cambria, Caladea, Georgia, serif">
                Batas Aman
              </text>
              <text x="33" y="31" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="bold" fontFamily="Cambria, Caladea, Georgia, serif">
                {maxSafeLoadKg} kg
              </text>
            </g>
          ) : (
            <g>
              {Array.from({ length: a }).map((_, idx) => {
                const col = idx % 3;
                const row = Math.floor(idx / 3);
                const bx = 110 + col * 38;
                const by = 46 - row * 26;
                return (
                  <g key={`right-b-${idx}`} transform={`translate(${bx}, ${by})`}>
                    <rect width="32" height="24" rx="4" fill="#15803D" stroke="#14532D" strokeWidth="1.4" />
                    <text x="16" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold" fontFamily="Cambria, Caladea, Georgia, serif">
                      {x}
                    </text>
                  </g>
                );
              })}
              {c > 0 && (
                <g transform="translate(186, 48)">
                  <circle cx="14" cy="12" r="13" fill="#0369A1" stroke="#0C4A6E" strokeWidth="1.4" />
                  <text x="14" y="16" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold" fontFamily="Cambria, Caladea, Georgia, serif">
                    +{equivVariant === 'correct' ? a * c : c}
                  </text>
                </g>
              )}
            </g>
          )}
        </g>

        {/* Ringkasan angka di bagian bawah SVG */}
        <text x="115" y="212" textAnchor="middle" fill="#14241B" fontSize="14.5" fontWeight="bold" fontFamily="Cambria, Caladea, Georgia, serif">
          {mode === 'load' ? `${a}x + ${c} = ${leftVal} kg` : `${a}(x + ${c}) = ${leftVal} kg`}
        </text>
        <text x="445" y="212" textAnchor="middle" fill="#14241B" fontSize="14.5" fontWeight="bold" fontFamily="Cambria, Caladea, Georgia, serif">
          {mode === 'load'
            ? `Batas = ${rightVal} kg`
            : `${a}x + ${equivVariant === 'correct' ? a * c : c} = ${rightVal} kg`}
        </text>
      </svg>
    </div>
  );
};
