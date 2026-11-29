import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Compass, FlaskConical, FileText } from 'lucide-react';
import { LESSON_CONFIG } from '../config/lessonConfig';
import { DistributiveAreaVisualizer, MascotRaka } from './ExplorerVisuals';

interface HomeViewProps {
  onStartExpedition: () => void;
  onOpenConcepts: () => void;
  onOpenLabMaya: () => void;
  hasProgress: boolean;
  completedCount: number;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onStartExpedition,
  onOpenConcepts,
  onOpenLabMaya,
  hasProgress,
  completedCount,
}) => {
  const [bgImgError, setBgImgError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);

  return (
    <div className="space-y-8">
      {/* HERO BERANDA DENGAN BACKGROUND BENTUK ALJABAR & PROFIL AL-KHWARIZMI */}
      <section className="relative rounded-2xl overflow-hidden border border-[#D4DDD6] bg-[#EDF2EE]">
        {!bgImgError && (
          <img
            src="/src/assets/images/algebra_hero_background_1795925295049.jpg"
            alt="Latar belakang ilustrasi pegunungan dan simbol bentuk aljabar serta neraca keseimbangan"
            referrerPolicy="no-referrer"
            onError={() => setBgImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
          />
        )}
        {/* Scrim kontras terukur agar teks Cambria selalu tajam dan nyaman dibaca */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#F5F7F5]/95 via-[#F5F7F5]/88 to-[#F5F7F5]/70"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Kolom Kiri: Pengenalan Ekspedisi & CTA */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[#166534]">
                <span>{LESSON_CONFIG.meta.schoolName}</span>
                <span aria-hidden="true">·</span>
                <span>{LESSON_CONFIG.meta.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{LESSON_CONFIG.meta.gradePhase}</span>
                <span aria-hidden="true">·</span>
                <span>{LESSON_CONFIG.meta.duration}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#14241B] leading-tight">
                Ekspedisi Bentuk Aljabar di Lereng Pegunungan Argopuro
              </h1>

              <p className="text-base text-[#2F4438] leading-relaxed max-w-2xl">
                Media pembelajaran interaktif berbasis STEM dan Lab Maya yang mengajak siswa Kelas 7
                memahami unsur bentuk aljabar, sifat ekuivalen, serta pemodelan hasil panen kopi dan
                kentang di lereng pegunungan Panti secara menyeluruh.
              </p>

              {/* Tujuan Pembelajaran */}
              <div className="bg-white/90 border border-[#D4DDD6] rounded-xl p-4 sm:p-5 space-y-2">
                <h2 className="text-sm font-bold text-[#143628]">Tujuan Pembelajaran</h2>
                <ul className="space-y-1.5 text-sm text-[#2F4438]">
                  {LESSON_CONFIG.learningObjectives.map((tp) => (
                    <li key={tp}>{tp}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Maskot + Tombol Aksi Utama */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-white/85 border border-[#D4DDD6] rounded-xl p-3.5">
                <MascotRaka mood="happy" className="w-12 h-12 shrink-0" />
                <p className="text-xs sm:text-sm text-[#2F4438] leading-snug">
                  <strong className="text-[#143628]">Raka (Penjelajah Lereng):</strong>{' '}
                  {hasProgress
                    ? `Kamu sudah menyelesaikan ${completedCount} dari 9 tahap ekspedisi. Ayo lanjutkan atau pelajari konsep dasar terlebih dahulu!`
                    : 'Selamat datang! Sebelum mendaki jalur ekspedisi, kenali dulu Bapak Aljabar dan pelajari konsep dasarnya atau langsung mulai petualangan.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onStartExpedition}
                  className="min-h-[48px] px-6 py-3 bg-[#166534] hover:bg-[#14532D] text-white text-sm sm:text-base font-bold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <Compass className="w-5 h-5" aria-hidden="true" />
                  <span>{hasProgress ? 'Lanjutkan Ekspedisi Aljabar' : 'Mulai Ekspedisi Aljabar'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenConcepts}
                  className="min-h-[48px] px-5 py-3 bg-white hover:bg-[#EDF2EE] text-[#143628] border border-[#B8C7BD] text-sm sm:text-base font-bold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                  <span>Pelajari Konsep</span>
                </button>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Kartu Penemu Aljabar (Muhammad ibn Musa al-Khwarizmi) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex-1 bg-white/95 border border-[#D4DDD6] rounded-xl overflow-hidden flex flex-col">
              <div className="relative h-64 sm:h-72 lg:h-80 bg-gradient-to-br from-[#DCEBE0] to-[#B7CDBF] overflow-hidden">
                {!portraitError ? (
                  <img
                    src="/src/assets/images/alkhwarizmi_portrait_1795925295217.jpg"
                    alt="Potret ilustrasi Muhammad ibn Musa al-Khwarizmi, ilmuwan penemu dan peletak dasar ilmu Aljabar"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    className="w-full h-full object-cover object-top block"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#143628]">
                    <BookOpen className="w-10 h-10 mb-2" aria-hidden="true" />
                    <span className="font-bold text-base">Muhammad ibn Musa al-Khwarizmi</span>
                  </div>
                )}
                <div
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end px-4 pb-3"
                >
                  <div className="text-white">
                    <p className="text-xs text-white/85">Bapak &amp; Penemu Aljabar</p>
                    <p className="text-base font-bold leading-tight">
                      Muhammad ibn Musa al-Khwarizmi
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#166534]">
                    Sekitar 780 – 850 M · Baitul Hikmah
                  </p>
                  <p className="text-sm text-[#2F4438] leading-relaxed">
                    Matematikawan yang menulis kitab <em>Al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabalah</em>.
                    Kata <strong>&ldquo;Aljabar&rdquo;</strong> berasal dari istilah <em>al-jabr</em> yang berarti
                    <strong> pemulihan atau penyeimbangan</strong> — prinsip utama yang kita praktikkan di
                    Neraca Lab Maya untuk membandingkan dua bentuk yang ekuivalen.
                  </p>
                </div>
                <p className="text-xs text-[#4B6153] pt-2 border-t border-[#EDF2EE]">
                  Konteks lokal: {LESSON_CONFIG.meta.localContext}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RINGKASAN 3 PILAR EKSPEDISI */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#D4DDD6] rounded-xl p-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#166534] font-bold text-sm">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>01. Konsep &amp; Unsur Aljabar</span>
            </div>
            <p className="text-sm text-[#3F5347] leading-relaxed">
              Pahami perbedaan variabel, koefisien, konstanta, dan suku sejenis agar terhindar dari
              kekeliruan menjumlahkan keranjang dengan biji lepas.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenConcepts}
            className="text-left text-xs font-bold text-[#166534] hover:underline cursor-pointer pt-1"
          >
            Buka Halaman Konsep →
          </button>
        </div>

        <div className="bg-white border border-[#D4DDD6] rounded-xl p-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#166534] font-bold text-sm">
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
              <span>02. Lab Maya Neraca &amp; Grafik</span>
            </div>
            <p className="text-sm text-[#3F5347] leading-relaxed">
              Uji langsung keseimbangan sifat distributif dan rekam data muatan panen untuk diamati
              polanya dalam grafik fungsi linear.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLabMaya}
            className="text-left text-xs font-bold text-[#166534] hover:underline cursor-pointer pt-1"
          >
            Buka Lab Maya →
          </button>
        </div>

        <div className="bg-white border border-[#D4DDD6] rounded-xl p-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#166534] font-bold text-sm">
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>03. Pemecahan Masalah &amp; LKPD PDF</span>
            </div>
            <p className="text-sm text-[#3F5347] leading-relaxed">
              Selesaikan seluruh misi bertahap, raih lencana penjelajah, dan unduh hasil belajarmu
              menjadi berkas PDF lengkap siap kumpul.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartExpedition}
            className="text-left text-xs font-bold text-[#166534] hover:underline cursor-pointer pt-1"
          >
            Masuk ke Misi Ekspedisi →
          </button>
        </div>
      </section>
    </div>
  );
};

interface ConceptViewProps {
  onBackHome: () => void;
  onStartExpedition: () => void;
}

export const ConceptView: React.FC<ConceptViewProps> = ({
  onBackHome,
  onStartExpedition,
}) => {
  const [activeTab, setActiveTab] = useState<string>(LESSON_CONFIG.conceptCards[0].id);
  const [distK, setDistK] = useState<number>(2);
  const [distC, setDistC] = useState<number>(3);

  return (
    <div className="space-y-6">
      {/* Navigasi Kembali ke Beranda */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#D4DDD6] rounded-xl p-4">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[42px] px-4 py-2 bg-[#EDF2EE] hover:bg-[#DCE7DF] text-[#143628] rounded-lg text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </button>
        <div className="text-xs sm:text-sm text-[#4B6153]">
          Pusat Konsep · {LESSON_CONFIG.meta.topic} ({LESSON_CONFIG.meta.gradePhase})
        </div>
        <button
          type="button"
          onClick={onStartExpedition}
          className="min-h-[42px] px-4 py-2 bg-[#166534] hover:bg-[#14532D] text-white rounded-lg text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Mulai Ekspedisi</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Ringkasan Sejarah & Makna Aljabar */}
      <section className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#14241B]">
          Mengenal Konsep Dasar Bentuk Aljabar
        </h1>
        <p className="text-sm text-[#3F5347] leading-relaxed">
          Dalam matematika, <strong>bentuk aljabar</strong> adalah gabungan bilangan dan huruf (variabel)
          yang dihubungkan oleh operasi hitung. Melalui gagasan <em>al-jabr</em> (penyeimbangan) dan
          <em> al-muqabalah</em> (penyederhanaan suku sejenis) yang dipopulerkan oleh <strong>Al-Khwarizmi</strong>,
          kita dapat memodelkan ukuran yang belum diketahui — seperti berat 1 keranjang kopi di lereng Panti — secara tepat.
        </p>
      </section>

      {/* 4 Kartu Unsur Bentuk Aljabar */}
      <section className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#14241B]">
            1. Empat Unsur Utama Bentuk Aljabar
          </h2>
          <span className="font-math text-sm font-bold text-[#166534]">
            Contoh: 4x - 3y + 5
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Unsur bentuk aljabar">
          {LESSON_CONFIG.conceptCards.map((card) => (
            <button
              key={card.id}
              type="button"
              role="tab"
              aria-selected={activeTab === card.id}
              onClick={() => setActiveTab(card.id)}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-bold border transition-colors cursor-pointer ${
                activeTab === card.id
                  ? 'bg-[#166534] text-white border-[#166534]'
                  : 'bg-[#F5F7F5] text-[#14241B] border-[#D4DDD6] hover:bg-[#EDF2EE]'
              }`}
            >
              {card.term}
            </button>
          ))}
        </div>

        {LESSON_CONFIG.conceptCards
          .filter((c) => c.id === activeTab)
          .map((card) => (
            <div key={card.id} className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-[#143628]">{card.term}</h3>
                <span className="font-math text-sm font-bold text-[#0369A1]">
                  {card.symbolExample}
                </span>
              </div>
              <p className="text-sm text-[#14241B] leading-relaxed">{card.definition}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-[#D4DDD6] rounded-lg p-3.5">
                  <p className="text-xs font-bold text-[#166534] mb-1">Analogi Lereng Panti</p>
                  <p className="text-xs text-[#3F5347] leading-relaxed">{card.mountainAnalogy}</p>
                </div>
                <div className="bg-[#FFFBEB] border border-[#FCD34D] rounded-lg p-3.5">
                  <p className="text-xs font-bold text-[#92400E] mb-1">Hindari Miskonsepsi</p>
                  <p className="text-xs text-[#78350F] leading-relaxed">{card.cautionNote}</p>
                </div>
              </div>
            </div>
          ))}
      </section>

      {/* Simulator Mini Sifat Distributif & Bentuk Ekuivalen */}
      <section className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#14241B]">
          2. Bentuk Ekuivalen &amp; Sifat Distributif
        </h2>
        <p className="text-sm text-[#3F5347]">
          Dua bentuk aljabar disebut <strong>ekuivalen</strong> apabila nilainya selalu sama untuk setiap penggantian variabelnya.
          Coba geser nilai <span className="font-math font-bold">k</span> dan <span className="font-math font-bold">c</span> di bawah ini:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-3.5">
            <div className="flex justify-between text-xs font-bold mb-2">
              <label htmlFor="concept-k">Jumlah Paket (k)</label>
              <span className="font-math text-[#166534]">{distK} paket</span>
            </div>
            <input
              id="concept-k"
              type="range"
              min={1}
              max={4}
              value={distK}
              onChange={(e) => setDistK(Number(e.target.value))}
              className="w-full accent-[#166534] cursor-pointer"
            />
          </div>
          <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-3.5">
            <div className="flex justify-between text-xs font-bold mb-2">
              <label htmlFor="concept-c">Tambahan Konstan (c)</label>
              <span className="font-math text-[#B45309]">{distC} kg</span>
            </div>
            <input
              id="concept-c"
              type="range"
              min={1}
              max={6}
              value={distC}
              onChange={(e) => setDistC(Number(e.target.value))}
              className="w-full accent-[#D97706] cursor-pointer"
            />
          </div>
        </div>

        <DistributiveAreaVisualizer k={distK} c={distC} />
      </section>
    </div>
  );
};
