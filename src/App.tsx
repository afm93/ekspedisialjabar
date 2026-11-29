import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  FileCode2,
  FlaskConical,
  HelpCircle,
  Info,
  RotateCcw,
  Volume2,
  VolumeX,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Map as MapIcon,
  X,
  ArrowLeft,
  Home,
} from 'lucide-react';
import { LESSON_CONFIG } from './config/lessonConfig';
import {
  AlgebraBalanceLab,
  DistributiveAreaVisualizer,
  MascotRaka,
  MountainHeroVisual,
} from './components/ExplorerVisuals';
import { HomeView, ConceptView } from './components/HomeAndConceptViews';
import { LinearChartCanvas, LinearChartHandle } from './components/LinearChartCanvas';
import { exportWorkbookToPdf, LabRecord, StudentWorkbookState } from './utils/pdfExport';
import { playTone } from './utils/sound';

const STORAGE_KEY = 'smpn2panti_aljabar_lkpd_v2';

function createInitialState(): StudentWorkbookState {
  const today = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  return {
    studentName: '',
    studentClass: 'VII A',
    studentAbsen: '',
    dateStr: today,
    m1Question: '',
    m1Hypothesis: '',
    m2MatchingDone: {},
    m2SummaryNote: '',
    m3VarBebas: '',
    m3VarTerikat: '',
    m3VarKontrol: '',
    m3Observation: '',
    labRecords: [],
    m4CalcAnswer: '',
    m4PatternNote: '',
    m5ModelExpr: '',
    m5Reason: '',
    m5Prediction: '',
    m6HypothesisCheck: '',
    m6DailyLink: '',
    m6Reflection: '',
    m7Answers: {},
    m7Checked: false,
    m7Score: 0,
    points: 0,
    completedMissions: [],
  };
}

function loadSavedState(): StudentWorkbookState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<StudentWorkbookState>;
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<StudentWorkbookState>(() => loadSavedState());
  const [viewMode, setViewMode] = useState<'beranda' | 'konsep' | 'ekspedisi'>('beranda');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const [fontScale, setFontScale] = useState<'1' | '1.12' | '1.25'>('1');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [showMapModal, setShowMapModal] = useState<boolean>(false);
  const [showTeacherModal, setShowTeacherModal] = useState<boolean>(false);
  const [showRefsModal, setShowRefsModal] = useState<boolean>(false);

  // State interaktif Misi 1 & 2
  const [m1QuickGuess, setM1QuickGuess] = useState<string>('');
  const [activeConceptTab, setActiveConceptTab] = useState<string>(LESSON_CONFIG.conceptCards[0].id);
  const [distK, setDistK] = useState<number>(2);
  const [distC, setDistC] = useState<number>(3);
  const [matchFeedback, setMatchFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [hintLevel, setHintLevel] = useState<Record<string, number>>({});

  // State Lab Maya Misi 3
  const [labMode, setLabMode] = useState<'load' | 'equiv'>('load');
  const [simA, setSimA] = useState<number>(LESSON_CONFIG.simulation.aDefault);
  const [simX, setSimX] = useState<number>(LESSON_CONFIG.simulation.xDefault);
  const [simC, setSimC] = useState<number>(LESSON_CONFIG.simulation.cDefault);
  const [equivVariant, setEquivVariant] = useState<'correct' | 'misconception'>('correct');
  const [labNoteInput, setLabNoteInput] = useState<string>('');
  const [justRecordedId, setJustRecordedId] = useState<number | null>(null);

  // State Misi 4
  const [m4CheckFeedback, setM4CheckFeedback] = useState<string | null>(null);

  const chartRef = useRef<LinearChartHandle | null>(null);
  const mainContainerRef = useRef<HTMLElement | null>(null);

  // Simpan otomatis ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika storage penuh atau diblokir
    }
  }, [state]);

  // Terapkan skala font ke :root
  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-scale', fontScale);
  }, [fontScale]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const maxUnlockedStep = useMemo(() => {
    if (state.completedMissions.length === 0) return 0;
    const maxDone = Math.max(...state.completedMissions);
    return Math.min(8, maxDone + 1);
  }, [state.completedMissions]);

  const unlockedBadges = useMemo(() => {
    return LESSON_CONFIG.missions
      .filter((m) => state.completedMissions.includes(m.id))
      .map((m) => m.badgeName);
  }, [state.completedMissions]);

  const explorerLevel = useMemo(() => {
    const count = state.completedMissions.length;
    if (count >= 8) return 'Navigator Utama Argopuro';
    if (count >= 5) return 'Penjelajah Tangguh';
    if (count >= 2) return 'Perintis Lereng';
    return 'Penjelajah Pemula';
  }, [state.completedMissions.length]);

  const allRequiredForPdfReady = useMemo(() => {
    return (
      state.studentName.trim().length >= 2 &&
      state.labRecords.length >= 3 &&
      state.m7Checked &&
      state.completedMissions.includes(7)
    );
  }, [state.studentName, state.labRecords.length, state.m7Checked, state.completedMissions]);

  const currentMissionMeta = LESSON_CONFIG.missions[currentStep] || LESSON_CONFIG.missions[0];

  const updateField = <K extends keyof StudentWorkbookState>(
    key: K,
    value: StudentWorkbookState[K]
  ) => {
    setValidationMsg(null);
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const toggleHint = (itemId: string) => {
    playTone('hint', muted);
    setHintLevel((prev) => ({
      ...prev,
      [itemId]: Math.min(2, (prev[itemId] || 0) + 1),
    }));
  };

  const handleMatchChoice = (itemId: string, choice: 'sejenis' | 'tak-sejenis') => {
    const item = LESSON_CONFIG.matchingItems.find((i) => i.id === itemId);
    if (!item) return;
    const ok = item.correctCategory === choice;
    if (ok) {
      playTone('success', muted);
      setMatchFeedback((prev) => ({ ...prev, [itemId]: { ok: true, msg: `Tepat! ${item.explanation}` } }));
      setState((prev) => {
        const already = prev.m2MatchingDone[itemId] === choice;
        return {
          ...prev,
          m2MatchingDone: { ...prev.m2MatchingDone, [itemId]: choice },
          points: already ? prev.points : prev.points + 10,
        };
      });
    } else {
      playTone('error', muted);
      setMatchFeedback((prev) => ({
        ...prev,
        [itemId]: {
          ok: false,
          msg: 'Belum tepat. Coba klik tombol Petunjuk di samping untuk melihat alasannya.',
        },
      }));
    }
  };

  const handleRecordLabData = () => {
    const total = simA * simX + simC;
    const distLabel = `${simA}(x + ${simC}) vs ${simA}x + ${simA * simC}`;
    const newId = Date.now();
    const record: LabRecord = {
      id: newId,
      a: simA,
      x: simX,
      c: simC,
      total,
      distLabel,
      note:
        labNoteInput.trim() ||
        (total > LESSON_CONFIG.simulation.maxSafeLoadKg
          ? 'Melebihi batas aman 60 kg'
          : 'Aman di jalur lereng'),
    };
    playTone('record', muted);
    setJustRecordedId(newId);
    setTimeout(() => setJustRecordedId(null), 900);
    setState((prev) => ({
      ...prev,
      labRecords: [...prev.labRecords, record],
      points: prev.points + 10,
    }));
    setLabNoteInput('');
    notify(`Data simulasi #${state.labRecords.length + 1} (${simA}x + ${simC} = ${total} kg) terekam.`);
  };

  const handleCheckM4Calc = () => {
    const cleaned = state.m4CalcAnswer.replace(/[^0-9]/g, '');
    if (cleaned === '41') {
      playTone('success', muted);
      setM4CheckFeedback('Benar! 4(9) + 5 = 36 + 5 = 41 kg. Kamu sudah mahir menyubstitusi nilai ke bentuk aljabar.');
    } else {
      playTone('error', muted);
      setM4CheckFeedback('Belum tepat. Ingat: T = a·x + c dengan a = 4, x = 9, dan c = 5. Hitung 4 × 9 + 5.');
    }
  };

  const handleEvaluateM7 = () => {
    let correctCount = 0;
    for (const q of LESSON_CONFIG.evalQuestions) {
      const ans = (state.m7Answers[q.id] || '').trim();
      if (q.type === 'mcq') {
        if (ans === q.correctAnswer) correctCount++;
      } else {
        const norm = ans.replace(/\s+/g, '').toLowerCase();
        const accepted = q.acceptableNormalized || [q.correctAnswer.toLowerCase()];
        if (accepted.includes(norm)) correctCount++;
      }
    }
    const score = Math.round((correctCount / LESSON_CONFIG.evalQuestions.length) * 100);
    playTone(score >= 60 ? 'badge' : 'hint', muted);
    setState((prev) => ({
      ...prev,
      m7Checked: true,
      m7Score: score,
      points: prev.m7Checked ? prev.points : prev.points + score,
    }));
    notify(`Evaluasi diperiksa! Skor kamu: ${score} / 100.`);
  };

  const validateStep = (step: number): string | null => {
    if (step === 0) {
      if (state.studentName.trim().length < 2) {
        return 'Tuliskan nama lengkapmu terlebih dahulu (minimal 2 huruf).';
      }
      if (!state.studentAbsen.trim()) {
        return 'Isi nomor absenmu agar tercatat di LKPD.';
      }
    } else if (step === 1) {
      if (state.m1Question.trim().length < 8) {
        return 'Tuliskan minimal 1 pertanyaan penyelidikanmu sendiri (minimal 8 karakter).';
      }
      if (state.m1Hypothesis.trim().length < 8) {
        return 'Tuliskan dugaan awalmu tentang penjumlahan keranjang kopi dan biji lepas.';
      }
    } else if (step === 2) {
      if (Object.keys(state.m2MatchingDone).length < 3) {
        return 'Selesaikan minimal 3 pasangan Pilah Suku Sejenis sebelum melanjutkan.';
      }
      if (state.m2SummaryNote.trim().length < 6) {
        return 'Tuliskan ringkasan singkat perbedaan suku sejenis dan konstanta.';
      }
    } else if (step === 3) {
      if (state.labRecords.length < 3) {
        return `Kamu baru merekam ${state.labRecords.length} data simulasi. Rekam minimal 3 percobaan di Lab Maya.`;
      }
      if (
        state.m3VarBebas.trim().length < 3 ||
        state.m3VarTerikat.trim().length < 3 ||
        state.m3VarKontrol.trim().length < 3
      ) {
        return 'Lengkapi isian Variabel Bebas, Variabel Terikat, dan Variabel Kontrol.';
      }
      if (state.m3Observation.trim().length < 8) {
        return 'Tuliskan catatan pengamatanmu dari hasil simulasi Lab Maya.';
      }
    } else if (step === 4) {
      if (!state.m4CalcAnswer.trim()) {
        return 'Isi jawaban perhitungan substitusi untuk T = 4x + 5 saat x = 9 kg.';
      }
      if (state.m4PatternNote.trim().length < 8) {
        return 'Tuliskan interpretasimu tentang pola garis grafik saat jumlah keranjang berubah.';
      }
    } else if (step === 5) {
      if (state.m5ModelExpr.trim().length < 3) {
        return 'Tuliskan model bentuk aljabar rancangan paket angkut.';
      }
      if (state.m5Reason.trim().length < 8 || state.m5Prediction.trim().length < 4) {
        return 'Lengkapi alasan rancangan dan prediksi total berat muatan (dalam kg).';
      }
    } else if (step === 6) {
      if (
        state.m6HypothesisCheck.trim().length < 8 ||
        state.m6DailyLink.trim().length < 8 ||
        state.m6Reflection.trim().length < 6
      ) {
        return 'Lengkapi kesimpulan terhadap dugaan awal, kaitan sehari-hari, dan refleksi diri.';
      }
    } else if (step === 7) {
      const answeredCount = LESSON_CONFIG.evalQuestions.filter(
        (q) => (state.m7Answers[q.id] || '').trim().length > 0
      ).length;
      if (answeredCount < LESSON_CONFIG.evalQuestions.length) {
        return 'Jawab seluruh 5 soal evaluasi terlebih dahulu.';
      }
      if (!state.m7Checked) {
        return 'Klik tombol "Periksa Jawaban Evaluasi" untuk melihat skor dan pembahasan sebelum ke Rekap PDF.';
      }
    }
    return null;
  };

  const goNextStep = () => {
    const err = validateStep(currentStep);
    if (err) {
      playTone('error', muted);
      setValidationMsg(err);
      return;
    }

    playTone('badge', muted);
    setValidationMsg(null);
    setState((prev) => {
      const alreadyDone = prev.completedMissions.includes(currentStep);
      const nextCompleted = alreadyDone
        ? prev.completedMissions
        : [...prev.completedMissions, currentStep];
      const nextCompletedFinal =
        currentStep === 7 && !nextCompleted.includes(8)
          ? [...nextCompleted, 8]
          : nextCompleted;
      return {
        ...prev,
        completedMissions: nextCompletedFinal,
        points: alreadyDone ? prev.points : prev.points + 25,
      };
    });

    const nextStep = Math.min(8, currentStep + 1);
    setCurrentStep(nextStep);
    notify(`Lencana "${currentMissionMeta.badgeName}" diraih!`);
    mainContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goPrevStep = () => {
    setValidationMsg(null);
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const handleExportPdf = () => {
    if (!allRequiredForPdfReady) {
      playTone('error', muted);
      setValidationMsg(
        'Untuk mengunduh PDF lengkap, pastikan Nama Siswa, minimal 3 Data Simulasi Lab Maya, dan Evaluasi (Misi 7) sudah diselesaikan.'
      );
      return;
    }
    const chartUrl = chartRef.current?.getDataUrl() || null;
    exportWorkbookToPdf(state, chartUrl, explorerLevel, unlockedBadges);
    playTone('success', muted);
    notify('File PDF LKPD berhasil dibuat dan diunduh!');
  };

  const handleConfirmReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan
    }
    setState(createInitialState());
    setCurrentStep(0);
    setMatchFeedback({});
    setHintLevel({});
    setM4CheckFeedback(null);
    setValidationMsg(null);
    setShowResetModal(false);
    notify('Data ekspedisi telah diatur ulang dari awal.');
  };

  const goHome = () => {
    setValidationMsg(null);
    setViewMode('beranda');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterExpedition = (targetStep?: number) => {
    setValidationMsg(null);
    if (typeof targetStep === 'number') {
      setCurrentStep(targetStep);
    } else {
      setCurrentStep(state.completedMissions.length > 0 ? maxUnlockedStep : 0);
    }
    setViewMode('ekspedisi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressPct = Math.round((state.completedMissions.length / 9) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F5] text-[#14241B]">
      {/* TOP BAR CONTRACT: 3 zona — Brand wordmark, nav links (Beranda, Konsep, dll), 1 primary CTA */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#D4DDD6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-8">
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              goHome();
            }}
            className="font-display text-lg font-bold tracking-tight text-[#143628] whitespace-nowrap shrink-0"
          >
            Ekspedisi Aljabar
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B6153]">
            <button
              type="button"
              onClick={goHome}
              className={`hover:text-[#143628] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'beranda' ? 'text-[#166534] font-bold underline' : ''
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => {
                setValidationMsg(null);
                setViewMode('konsep');
              }}
              className={`hover:text-[#143628] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'konsep' ? 'text-[#166534] font-bold underline' : ''
              }`}
            >
              Konsep
            </button>
            <button
              type="button"
              onClick={() => setShowMapModal(true)}
              className="hover:text-[#143628] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Peta Misi
            </button>
            <button
              type="button"
              onClick={() => enterExpedition(3)}
              className={`hover:text-[#143628] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'ekspedisi' && currentStep === 3 ? 'text-[#166534] font-bold underline' : ''
              }`}
            >
              Lab Maya
            </button>
            <button
              type="button"
              onClick={() => setShowTeacherModal(true)}
              className="hover:text-[#143628] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Panduan Guru
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {viewMode === 'ekspedisi' ? (
              <button
                type="button"
                onClick={() => {
                  if (allRequiredForPdfReady) {
                    handleExportPdf();
                  } else {
                    setCurrentStep(8);
                    notify('Lengkapi misi hingga Evaluasi agar tombol unduh PDF aktif penuh.');
                  }
                }}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#166534] rounded-lg hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Unduh PDF</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => enterExpedition()}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#166534] rounded-lg hover:bg-[#14532D] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Mulai Ekspedisi</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MENU MOBILE CEPAT (non-sticky agar tidak memakan tinggi layar HP) */}
      <div className="md:hidden bg-white border-b border-[#D4DDD6] px-4 py-2 flex items-center gap-3 overflow-x-auto text-xs font-semibold text-[#4B6153]">
        <button
          type="button"
          onClick={goHome}
          className={`whitespace-nowrap shrink-0 py-1 ${viewMode === 'beranda' ? 'text-[#166534] underline' : ''}`}
        >
          Beranda
        </button>
        <button
          type="button"
          onClick={() => {
            setValidationMsg(null);
            setViewMode('konsep');
          }}
          className={`whitespace-nowrap shrink-0 py-1 ${viewMode === 'konsep' ? 'text-[#166534] underline' : ''}`}
        >
          Konsep
        </button>
        <button
          type="button"
          onClick={() => setShowMapModal(true)}
          className="whitespace-nowrap shrink-0 py-1"
        >
          Peta Misi
        </button>
        <button
          type="button"
          onClick={() => enterExpedition(3)}
          className={`whitespace-nowrap shrink-0 py-1 ${viewMode === 'ekspedisi' && currentStep === 3 ? 'text-[#166534] underline' : ''}`}
        >
          Lab Maya
        </button>
        <button
          type="button"
          onClick={() => setShowTeacherModal(true)}
          className="whitespace-nowrap shrink-0 py-1"
        >
          Guru
        </button>
      </div>

      {/* WORKSPACE UTILITY & STEPPER BAR (tampil saat di mode Ekspedisi) */}
      {viewMode === 'ekspedisi' && (
      <div id="top" className="bg-[#EDF2EE] border-b border-[#D4DDD6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 space-y-3">
          {/* Baris 1: Identitas singkat & kontrol aksesibilitas */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#3F5347]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={goHome}
                className="px-2.5 py-1 bg-white border border-[#B8C7BD] rounded-md text-xs font-semibold text-[#143628] hover:bg-[#F5F7F5] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Beranda</span>
              </button>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#143628]">{LESSON_CONFIG.meta.schoolName}</span>
              <span aria-hidden="true">·</span>
              <span>{LESSON_CONFIG.meta.gradePhase}</span>
              <span aria-hidden="true">·</span>
              <span>{LESSON_CONFIG.meta.topic}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-[#166534]">
                {state.points} poin ({progressPct}% selesai)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              {/* Pengatur Ukuran Font */}
              <div className="inline-flex items-center bg-white border border-[#D4DDD6] rounded-md p-0.5" role="group" aria-label="Ukuran huruf">
                {[
                  { label: 'A', val: '1' as const, title: 'Huruf Normal' },
                  { label: 'A+', val: '1.12' as const, title: 'Huruf Besar' },
                  { label: 'A++', val: '1.25' as const, title: 'Huruf Ekstra Besar' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    title={opt.title}
                    onClick={() => setFontScale(opt.val)}
                    className={`px-2 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                      fontScale === opt.val
                        ? 'bg-[#166534] text-white'
                        : 'text-[#4B6153] hover:text-[#14241B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Tombol Suara */}
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="px-2.5 py-1.5 bg-white border border-[#D4DDD6] rounded-md text-xs font-medium text-[#14241B] hover:bg-[#F5F7F5] inline-flex items-center gap-1.5 cursor-pointer"
                aria-label={muted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
              </button>

              {/* Tombol Mulai Ulang */}
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="px-2.5 py-1.5 bg-white border border-[#D4DDD6] rounded-md text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mulai Ulang</span>
              </button>
            </div>
          </div>

          {/* Stepper Horizontal Responsif */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Tahapan Misi">
            {LESSON_CONFIG.missions.map((m) => {
              const isActive = currentStep === m.id;
              const isDone = state.completedMissions.includes(m.id);
              const isLocked = m.id > maxUnlockedStep && !isDone;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  disabled={isLocked}
                  onClick={() => {
                    setValidationMsg(null);
                    setCurrentStep(m.id);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors border ${
                    isActive
                      ? 'bg-[#166534] text-white border-[#166534]'
                      : isDone
                      ? 'bg-white text-[#166534] border-[#86EFAC] hover:bg-[#ECFDF5] cursor-pointer'
                      : isLocked
                      ? 'bg-[#E5EBE7] text-[#7D8F83] border-transparent cursor-not-allowed opacity-70'
                      : 'bg-white text-[#14241B] border-[#D4DDD6] hover:bg-[#F5F7F5] cursor-pointer'
                  }`}
                >
                  <span className="tabular-nums">{m.id}.</span>
                  <span>{m.shortTitle}</span>
                  {isDone && !isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-40 max-w-sm bg-[#143628] text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* KONTEN UTAMA */}
      <main ref={mainContainerRef} className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {viewMode === 'beranda' && (
          <HomeView
            onStartExpedition={() => enterExpedition()}
            onOpenConcepts={() => {
              setValidationMsg(null);
              setViewMode('konsep');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenLabMaya={() => enterExpedition(3)}
            hasProgress={state.completedMissions.length > 0 || state.studentName.trim().length > 0}
            completedCount={state.completedMissions.length}
          />
        )}

        {viewMode === 'konsep' && (
          <ConceptView
            onBackHome={goHome}
            onStartExpedition={() => enterExpedition()}
          />
        )}

        {viewMode === 'ekspedisi' && (
        <>
        {/* Banner Dialog Maskot Raka */}
        <section className="bg-white border border-[#D4DDD6] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <MascotRaka
            mood={currentStep === 8 || state.m7Checked ? 'happy' : currentStep === 3 ? 'think' : 'normal'}
            className="w-16 h-16 shrink-0"
          />
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B6153]">
              <span className="font-semibold text-[#166534]">{LESSON_CONFIG.meta.mascotName}</span>
              <span aria-hidden="true">·</span>
              <span>{currentMissionMeta.tpTag}</span>
              <span aria-hidden="true">·</span>
              <span>Lencana: {currentMissionMeta.badgeName}</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#14241B]">
              {currentMissionMeta.title}
            </h1>
            <p className="text-sm text-[#3F5347] leading-relaxed">{currentMissionMeta.mascotTip}</p>
          </div>
        </section>

        {/* PESAN VALIDASI RAMAH */}
        {validationMsg && (
          <div
            role="alert"
            className="bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] rounded-xl p-4 text-sm font-medium flex items-start gap-2.5"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationMsg}</span>
          </div>
        )}

        {/* ==================== TAHAP 0: PEMBUKA & IDENTITAS ==================== */}
        {currentStep === 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#4B6153] mb-1">
                  {LESSON_CONFIG.meta.schoolName} · {LESSON_CONFIG.meta.subject} · {LESSON_CONFIG.meta.duration}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14241B]">
                  Petualangan Bentuk Aljabar di Lereng Argopuro
                </h2>
                <p className="mt-2 text-sm text-[#3F5347] leading-relaxed">
                  Selamat datang di jalur pendakian dan perkebunan kopi Kecamatan Panti. Kamu akan membantu warga
                  lereng gunung menghitung muatan panen menggunakan kekuatan <strong className="text-[#143628]">Bentuk Aljabar</strong> dan
                  mengujinya secara langsung di <strong className="text-[#143628]">Lab Maya</strong>.
                </p>
              </div>

              <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#143628]">Tujuan Pembelajaran</h3>
                <ul className="space-y-1.5 text-sm text-[#3F5347]">
                  {LESSON_CONFIG.learningObjectives.map((tp) => (
                    <li key={tp}>{tp}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 pt-1">
                <h3 className="text-base font-semibold text-[#14241B]">Isi Identitas Penjelajah</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studentName" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                      Nama Lengkap Siswa *
                    </label>
                    <input
                      id="studentName"
                      type="text"
                      value={state.studentName}
                      onChange={(e) => updateField('studentName', e.target.value)}
                      placeholder="Contoh: Ahmad Maulana"
                      className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm text-[#14241B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="studentClass" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                      Kelas *
                    </label>
                    <select
                      id="studentClass"
                      value={state.studentClass}
                      onChange={(e) => updateField('studentClass', e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm text-[#14241B]"
                    >
                      {LESSON_CONFIG.classes.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="studentAbsen" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                      Nomor Absen *
                    </label>
                    <input
                      id="studentAbsen"
                      type="number"
                      min={1}
                      max={45}
                      value={state.studentAbsen}
                      onChange={(e) => updateField('studentAbsen', e.target.value)}
                      placeholder="Contoh: 14"
                      className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm text-[#14241B] tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="dateStr" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                      Tanggal (Otomatis)
                    </label>
                    <input
                      id="dateStr"
                      type="text"
                      value={state.dateStr}
                      readOnly
                      className="w-full min-h-[44px] px-3.5 py-2 bg-[#EDF2EE] border border-[#D4DDD6] rounded-lg text-sm text-[#3F5347]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="flex-1">
                <MountainHeroVisual />
              </div>
              <div className="bg-white border border-[#D4DDD6] rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#143628]">Konteks Lokal Ekspedisi</h3>
                <p className="text-xs text-[#3F5347] leading-relaxed">
                  {LESSON_CONFIG.meta.localContext}. Semua hasil pengisian dan eksperimenmu akan otomatis
                  tersimpan di perangkat ini dan bisa diunduh menjadi <strong>LKPD PDF</strong> di akhir misi.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MISI 1: TEMUKAN MASALAH ==================== */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#14241B]">
                Fenomena Pagi di Pasar Lereng Panti
              </h2>
              <p className="text-sm text-[#3F5347] leading-relaxed">
                Pagi berkabut di kaki Gunung Argopuro, <strong>Pak Slamet</strong> dan <strong>Bu Halimah</strong> menimbang
                hasil panen kopi robusta yang baru diturunkan dari kebun. Ada <strong>2 keranjang bambu penuh</strong> yang
                berat tiap keranjangnya sama (belum ditimbang sehingga disebut <span className="font-math font-semibold">x kg</span>),
                ditambah <strong>3 kg biji kopi lepas</strong> di dalam kantong plastik.
              </p>

              <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-4 space-y-3">
                <p className="text-sm italic text-[#143628]">
                  &ldquo;Cak, rong keranjang kopi ditambah telung kilo biji lepas iku opo dadi 5 keranjang (5x)?&rdquo; — tanya warga yang melihat di tepi pasar.
                </p>
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#3F5347]">
                    Uji Pendapatmu Sekilas (Pilih satu):
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'sama', label: 'Ya, langsung menjadi 5x kg' },
                      { id: 'beda', label: 'Tidak, tetap ditulis 2x + 3 kg' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setM1QuickGuess(opt.id);
                          playTone(opt.id === 'beda' ? 'success' : 'hint', muted);
                        }}
                        className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                          m1QuickGuess === opt.id
                            ? 'bg-[#166534] text-white border-[#166534]'
                            : 'bg-white text-[#14241B] border-[#B8C7BD] hover:bg-[#EDF2EE]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {m1QuickGuess === 'sama' && (
                    <p className="text-xs text-[#B45309] font-medium">
                      Petunjuk Raka: Hati-hati! 3 kg itu biji kopi lepas, bukan 3 keranjang penuh. Berat 1 keranjang (x) bisa saja 8 kg atau 12 kg!
                    </p>
                  )}
                  {m1QuickGuess === 'beda' && (
                    <p className="text-xs text-[#166534] font-medium">
                      Tepat! Karena isi keranjang (x) belum diketahui dan satuannya berbeda dengan biji lepas (3 kg), keduanya ditulis 2x + 3.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="m1Question" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                    1. Tuliskan pertanyaanmu sendiri tentang masalah panen di atas *
                  </label>
                  <textarea
                    id="m1Question"
                    rows={3}
                    value={state.m1Question}
                    onChange={(e) => updateField('m1Question', e.target.value)}
                    placeholder="Contoh: Mengapa angka 2 pada keranjang dan angka 3 pada biji lepas tidak boleh langsung dijumlahkan menjadi 5?"
                    className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm text-[#14241B]"
                  />
                </div>
                <div>
                  <label htmlFor="m1Hypothesis" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                    2. Dugaan Awal (Hipotesis) kamu sebelum masuk Lab Maya *
                  </label>
                  <textarea
                    id="m1Hypothesis"
                    rows={3}
                    value={state.m1Hypothesis}
                    onChange={(e) => updateField('m1Hypothesis', e.target.value)}
                    placeholder="Contoh: Menurutku 2x + 3 tidak sama dengan 5x karena x adalah berat keranjang yang nilainya bisa berubah..."
                    className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm text-[#14241B]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MISI 2: PELAJARI KONSEP ==================== */}
        {currentStep === 2 && (
          <div className="space-y-6">
            {/* Bagian A: Kartu Interaktif Unsur Aljabar */}
            <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#14241B]">
                  A. Mengenal 4 Unsur Bentuk Aljabar
                </h2>
                <span className="text-xs font-math text-[#166534] font-semibold">
                  Contoh Acuan: 4x - 3y + 5
                </span>
              </div>

              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih unsur aljabar">
                {LESSON_CONFIG.conceptCards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    role="tab"
                    aria-selected={activeConceptTab === card.id}
                    onClick={() => setActiveConceptTab(card.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      activeConceptTab === card.id
                        ? 'bg-[#166534] text-white border-[#166534]'
                        : 'bg-[#F5F7F5] text-[#14241B] border-[#D4DDD6] hover:bg-[#EDF2EE]'
                    }`}
                  >
                    {card.term}
                  </button>
                ))}
              </div>

              {LESSON_CONFIG.conceptCards
                .filter((c) => c.id === activeConceptTab)
                .map((card) => (
                  <div key={card.id} className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-xl p-5 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#143628]">{card.term}</h3>
                      <span className="font-math text-sm font-semibold text-[#0369A1]">
                        {card.symbolExample}
                      </span>
                    </div>
                    <p className="text-sm text-[#14241B] leading-relaxed">{card.definition}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <div className="bg-white border border-[#D4DDD6] rounded-lg p-3">
                        <p className="text-xs font-semibold text-[#166534] mb-1">Konteks Lereng Panti</p>
                        <p className="text-xs text-[#3F5347] leading-relaxed">{card.mountainAnalogy}</p>
                      </div>
                      <div className="bg-[#FFFBEB] border border-[#FCD34D] rounded-lg p-3">
                        <p className="text-xs font-semibold text-[#92400E] mb-1">Waspada Miskonsepsi</p>
                        <p className="text-xs text-[#78350F] leading-relaxed">{card.cautionNote}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Bagian B: Visual Sifat Distributif & Bentuk Ekuivalen */}
            <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#14241B]">
                B. Eksplorasi Bentuk Ekuivalen & Sifat Distributif
              </h2>
              <p className="text-sm text-[#3F5347]">
                Geser jumlah paket (<span className="font-math font-semibold">k</span>) dan berat kopi lepas tiap paket (<span className="font-math font-semibold">c</span>) untuk melihat mengapa <span className="font-math font-semibold">k(x + c)</span> selalu ekuivalen dengan <span className="font-math font-semibold">kx + kc</span>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-3.5">
                  <div className="flex justify-between text-xs font-semibold text-[#14241B] mb-2">
                    <label htmlFor="slider-dist-k">Jumlah Paket (k)</label>
                    <span className="font-math tabular-nums text-[#166534]">{distK} paket</span>
                  </div>
                  <input
                    id="slider-dist-k"
                    type="range"
                    min={1}
                    max={4}
                    step={1}
                    value={distK}
                    onChange={(e) => setDistK(Number(e.target.value))}
                    className="w-full accent-[#166534] cursor-pointer"
                  />
                </div>
                <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-3.5">
                  <div className="flex justify-between text-xs font-semibold text-[#14241B] mb-2">
                    <label htmlFor="slider-dist-c">Biji Lepas per Paket (c)</label>
                    <span className="font-math tabular-nums text-[#B45309]">{distC} kg</span>
                  </div>
                  <input
                    id="slider-dist-c"
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={distC}
                    onChange={(e) => setDistC(Number(e.target.value))}
                    className="w-full accent-[#D97706] cursor-pointer"
                  />
                </div>
              </div>

              <DistributiveAreaVisualizer k={distK} c={distC} />
            </div>

            {/* Bagian C: Aktivitas Pilah Suku Sejenis */}
            <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#14241B]">
                  C. Pilah Pasangan Suku Sejenis vs Tak Sejenis
                </h2>
                <span className="text-xs font-semibold text-[#166534] tabular-nums">
                  Selesai: {Object.keys(state.m2MatchingDone).length} / {LESSON_CONFIG.matchingItems.length}
                </span>
              </div>

              <div className="space-y-3">
                {LESSON_CONFIG.matchingItems.map((item) => {
                  const chosen = state.m2MatchingDone[item.id];
                  const fb = matchFeedback[item.id];
                  const hLvl = hintLevel[item.id] || 0;
                  return (
                    <div key={item.id} className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-math text-base font-bold text-[#14241B]">{item.prompt}</span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleMatchChoice(item.id, 'sejenis')}
                            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              chosen === 'sejenis'
                                ? 'bg-[#166534] text-white border-[#166534]'
                                : 'bg-white text-[#14241B] border-[#B8C7BD] hover:bg-[#EDF2EE]'
                            }`}
                          >
                            Suku Sejenis
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMatchChoice(item.id, 'tak-sejenis')}
                            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              chosen === 'tak-sejenis'
                                ? 'bg-[#166534] text-white border-[#166534]'
                                : 'bg-white text-[#14241B] border-[#B8C7BD] hover:bg-[#EDF2EE]'
                            }`}
                          >
                            Tak Sejenis
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleHint(item.id)}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-[#D4DDD6] text-[#4B6153] hover:text-[#14241B] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Petunjuk</span>
                          </button>
                        </div>
                      </div>

                      {hLvl >= 1 && (
                        <p className="text-xs text-[#0369A1]">
                          <strong>Petunjuk 1:</strong> {item.hint1}
                        </p>
                      )}
                      {hLvl >= 2 && (
                        <p className="text-xs text-[#0369A1]">
                          <strong>Petunjuk 2:</strong> {item.hint2}
                        </p>
                      )}
                      {fb && (
                        <p className={`text-xs font-medium ${fb.ok ? 'text-[#166534]' : 'text-[#B45309]'}`}>
                          {fb.msg}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <label htmlFor="m2SummaryNote" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                  Ringkasanmu: Kapan dua suku boleh dijumlahkan atau dikurangkan? *
                </label>
                <textarea
                  id="m2SummaryNote"
                  rows={2}
                  value={state.m2SummaryNote}
                  onChange={(e) => updateField('m2SummaryNote', e.target.value)}
                  placeholder="Tuliskan kesimpulan singkatmu di sini..."
                  className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm text-[#14241B]"
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== MISI 3: LAB MAYA ==================== */}
        {currentStep === 3 && (
          <div className="space-y-6">
            {/* Kontrol & Kanvas Lab Maya (Two-Zone Sandbox Layout) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Kiri: Visual Neraca */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white border border-[#D4DDD6] rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#4B6153]">Pilih Mode Eksperimen:</span>
                    <div className="inline-flex bg-[#EDF2EE] p-1 rounded-lg border border-[#D4DDD6]">
                      <button
                        type="button"
                        onClick={() => setLabMode('load')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          labMode === 'load' ? 'bg-white text-[#143628] shadow-sm' : 'text-[#4B6153]'
                        }`}
                      >
                        1. Timbangan Muatan
                      </button>
                      <button
                        type="button"
                        onClick={() => setLabMode('equiv')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          labMode === 'equiv' ? 'bg-white text-[#143628] shadow-sm' : 'text-[#4B6153]'
                        }`}
                      >
                        2. Uji Ekuivalensi
                      </button>
                    </div>
                  </div>

                  {labMode === 'equiv' && (
                    <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#14241B]">
                        Bandingkan <span className="font-math font-bold">{simA}(x + {simC})</span> di kiri dengan sisi kanan:
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEquivVariant('correct')}
                          className={`px-3 py-1.5 rounded-md text-xs font-math font-semibold border cursor-pointer ${
                            equivVariant === 'correct'
                              ? 'bg-[#166534] text-white border-[#166534]'
                              : 'bg-white text-[#14241B] border-[#B8C7BD]'
                          }`}
                        >
                          {simA}x + {simA * simC}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEquivVariant('misconception')}
                          className={`px-3 py-1.5 rounded-md text-xs font-math font-semibold border cursor-pointer ${
                            equivVariant === 'misconception'
                              ? 'bg-[#B45309] text-white border-[#B45309]'
                              : 'bg-white text-[#14241B] border-[#B8C7BD]'
                          }`}
                        >
                          {simA}x + {simC}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <AlgebraBalanceLab
                  mode={labMode}
                  a={simA}
                  x={simX}
                  c={simC}
                  equivVariant={equivVariant}
                  maxSafeLoadKg={LESSON_CONFIG.simulation.maxSafeLoadKg}
                />

                {/* Asumsi Simulasi terlihat oleh siswa */}
                <div className="bg-[#EDF2EE] border border-[#D4DDD6] rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#143628]">
                    <Info className="w-4 h-4" aria-hidden="true" />
                    <span>Asumsi & Batasan Simulasi</span>
                  </div>
                  <ul className="list-disc pl-5 text-xs text-[#3F5347] space-y-1">
                    {LESSON_CONFIG.simulation.assumptions.map((asmp) => (
                      <li key={asmp}>{asmp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Kanan: Panel Kontrol Variabel & Rekam Data */}
              <div className="lg:col-span-5 bg-white border border-[#D4DDD6] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#14241B]">Panel Variabel Lab Maya</h2>
                  <span className="font-math text-sm font-bold text-[#166534] tabular-nums">
                    T = {simA}({simX}) + {simC} = {simA * simX + simC} kg
                  </span>
                </div>

                {/* Slider x */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="lab-x">Berat per Keranjang (x)</label>
                    <span className="font-math tabular-nums text-[#166534]">{simX} kg/keranjang</span>
                  </div>
                  <input
                    id="lab-x"
                    type="range"
                    min={LESSON_CONFIG.simulation.xMin}
                    max={LESSON_CONFIG.simulation.xMax}
                    step={LESSON_CONFIG.simulation.xStep}
                    value={simX}
                    onChange={(e) => setSimX(Number(e.target.value))}
                    className="w-full accent-[#166534] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#4B6153] tabular-nums">
                    <span>{LESSON_CONFIG.simulation.xMin} kg</span>
                    <span>{LESSON_CONFIG.simulation.xMax} kg</span>
                  </div>
                </div>

                {/* Slider a */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="lab-a">Jumlah Keranjang (Koefisien a)</label>
                    <span className="font-math tabular-nums text-[#B45309]">{simA} keranjang</span>
                  </div>
                  <input
                    id="lab-a"
                    type="range"
                    min={LESSON_CONFIG.simulation.aMin}
                    max={LESSON_CONFIG.simulation.aMax}
                    step={1}
                    value={simA}
                    onChange={(e) => setSimA(Number(e.target.value))}
                    className="w-full accent-[#D97706] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#4B6153] tabular-nums">
                    <span>{LESSON_CONFIG.simulation.aMin} keranjang</span>
                    <span>{LESSON_CONFIG.simulation.aMax} keranjang</span>
                  </div>
                </div>

                {/* Slider c */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <label htmlFor="lab-c">Biji Lepas (Konstanta c)</label>
                    <span className="font-math tabular-nums text-[#0369A1]">{simC} kg</span>
                  </div>
                  <input
                    id="lab-c"
                    type="range"
                    min={LESSON_CONFIG.simulation.cMin}
                    max={LESSON_CONFIG.simulation.cMax}
                    step={1}
                    value={simC}
                    onChange={(e) => setSimC(Number(e.target.value))}
                    className="w-full accent-[#0369A1] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#4B6153] tabular-nums">
                    <span>{LESSON_CONFIG.simulation.cMin} kg</span>
                    <span>{LESSON_CONFIG.simulation.cMax} kg</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="lab-note" className="block text-xs font-semibold text-[#3F5347] mb-1">
                    Catatan Singkat Percobaan (Opsional)
                  </label>
                  <input
                    id="lab-note"
                    type="text"
                    value={labNoteInput}
                    onChange={(e) => setLabNoteInput(e.target.value)}
                    placeholder="Misal: Uji 3 keranjang berat sedang"
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#B8C7BD] rounded-lg text-xs text-[#14241B]"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleRecordLabData}
                    className="flex-1 min-h-[46px] px-4 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FlaskConical className="w-4 h-4" aria-hidden="true" />
                    <span>Rekam Data ({state.labRecords.length}/3 min.)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimA(LESSON_CONFIG.simulation.aDefault);
                      setSimX(LESSON_CONFIG.simulation.xDefault);
                      setSimC(LESSON_CONFIG.simulation.cDefault);
                    }}
                    className="min-h-[46px] px-3.5 py-2.5 bg-[#F5F7F5] hover:bg-[#EDF2EE] border border-[#D4DDD6] text-xs font-semibold text-[#14241B] rounded-lg cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Tabel Data Simulasi */}
            <div className="bg-white border border-[#D4DDD6] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#14241B]">
                  Tabel Rekaman Eksperimen (Data Simulasi)
                </h3>
                <span className="text-xs text-[#4B6153] tabular-nums">
                  {state.labRecords.length} percobaan terekam (minimal 3 percobaan)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-[#D4DDD6] bg-[#F5F7F5] text-[#143628]">
                      <th className="py-2.5 px-3 font-semibold">No</th>
                      <th className="py-2.5 px-3 font-semibold">Keranjang (a)</th>
                      <th className="py-2.5 px-3 font-semibold">Isi x (kg)</th>
                      <th className="py-2.5 px-3 font-semibold">Lepas c (kg)</th>
                      <th className="py-2.5 px-3 font-semibold">Total T (kg)</th>
                      <th className="py-2.5 px-3 font-semibold">Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.labRecords.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-5 px-3 text-center text-[#4B6153]">
                          Belum ada data simulasi. Atur slider di atas lalu tekan tombol &ldquo;Rekam Data&rdquo; minimal 3 kali.
                        </td>
                      </tr>
                    ) : (
                      state.labRecords.map((rec, idx) => (
                        <tr
                          key={rec.id}
                          className={`border-b border-[#EDF2EE] transition-colors ${
                            justRecordedId === rec.id ? 'bg-[#ECFDF5]' : 'bg-white'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-math">{idx + 1}</td>
                          <td className="py-2.5 px-3 font-math">{rec.a} keranjang</td>
                          <td className="py-2.5 px-3 font-math">{rec.x} kg</td>
                          <td className="py-2.5 px-3 font-math">{rec.c} kg</td>
                          <td className="py-2.5 px-3 font-math font-semibold text-[#166534]">{rec.total} kg</td>
                          <td className="py-2.5 px-3 text-[#3F5347]">{rec.note}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Identifikasi Variabel & Catatan Pengamatan */}
            <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-[#14241B]">Identifikasi Variabel Percobaan *</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="m3VarBebas" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                    Variabel Bebas (yang kamu ubah) *
                  </label>
                  <input
                    id="m3VarBebas"
                    type="text"
                    value={state.m3VarBebas}
                    onChange={(e) => updateField('m3VarBebas', e.target.value)}
                    placeholder="Contoh: Berat isi per keranjang (x)"
                    className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m3VarTerikat" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                    Variabel Terikat (hasil terukur) *
                  </label>
                  <input
                    id="m3VarTerikat"
                    type="text"
                    value={state.m3VarTerikat}
                    onChange={(e) => updateField('m3VarTerikat', e.target.value)}
                    placeholder="Contoh: Total berat muatan T (kg)"
                    className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m3VarKontrol" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                    Variabel Kontrol (dibuat tetap) *
                  </label>
                  <input
                    id="m3VarKontrol"
                    type="text"
                    value={state.m3VarKontrol}
                    onChange={(e) => updateField('m3VarKontrol', e.target.value)}
                    placeholder="Contoh: Berat wadah kosong diabaikan"
                    className="w-full min-h-[44px] px-3 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="m3Observation" className="block text-xs font-semibold text-[#3F5347] mb-1.5">
                  Catatan Pengamatan (Apakah a(x + c) selalu seimbang dengan ax + ac untuk semua nilai x?) *
                </label>
                <textarea
                  id="m3Observation"
                  rows={2}
                  value={state.m3Observation}
                  onChange={(e) => updateField('m3Observation', e.target.value)}
                  placeholder="Tuliskan hasil pengamatanmu dari Uji Ekuivalensi dan Timbangan Muatan..."
                  className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== MISI 4: OLAH DATA & GRAFIK ==================== */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <LinearChartCanvas
                  ref={chartRef}
                  records={state.labRecords}
                  activeA={simA}
                  activeC={simC}
                  maxSafeLoadKg={LESSON_CONFIG.simulation.maxSafeLoadKg}
                />
              </div>

              <div className="lg:col-span-5 bg-white border border-[#D4DDD6] rounded-xl p-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#14241B]">
                  Ubah Garis Model & Hitung Data
                </h2>
                <p className="text-xs text-[#3F5347] leading-relaxed">
                  Geser koefisien <span className="font-math font-semibold">a</span> dan konstanta{' '}
                  <span className="font-math font-semibold">c</span> untuk melihat bagaimana garis hijau{' '}
                  <span className="font-math font-semibold">T = {simA}x + {simC}</span> bergerak terhadap titik Data Simulasi kamu.
                </p>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <label htmlFor="m4-a">Koefisien a (Jumlah Keranjang)</label>
                      <span className="font-math tabular-nums text-[#166534]">{simA}</span>
                    </div>
                    <input
                      id="m4-a"
                      type="range"
                      min={1}
                      max={6}
                      value={simA}
                      onChange={(e) => setSimA(Number(e.target.value))}
                      className="w-full accent-[#166534] cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <label htmlFor="m4-c">Konstanta c (Biji Lepas)</label>
                      <span className="font-math tabular-nums text-[#0369A1]">{simC} kg</span>
                    </div>
                    <input
                      id="m4-c"
                      type="range"
                      min={0}
                      max={10}
                      value={simC}
                      onChange={(e) => setSimC(Number(e.target.value))}
                      className="w-full accent-[#0369A1] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-4 space-y-2.5">
                  <label htmlFor="m4CalcAnswer" className="block text-xs font-semibold text-[#14241B]">
                    Latihan Hitung Substitusi: Jika modelnya <span className="font-math">T = 4x + 5</span> dan berat 1 keranjang{' '}
                    <span className="font-math">x = 9 kg</span>, berapa total muatan T (dalam kg)? *
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="m4CalcAnswer"
                      type="text"
                      value={state.m4CalcAnswer}
                      onChange={(e) => updateField('m4CalcAnswer', e.target.value)}
                      placeholder="Contoh: 41 kg"
                      className="flex-1 min-h-[42px] px-3 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={handleCheckM4Calc}
                      className="min-h-[42px] px-3.5 py-2 bg-[#166534] hover:bg-[#14532D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Cek
                    </button>
                  </div>
                  {m4CheckFeedback && (
                    <p className="text-xs font-medium text-[#143628]">{m4CheckFeedback}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#D4DDD6] rounded-xl p-6">
              <label htmlFor="m4PatternNote" className="block text-sm font-semibold text-[#14241B] mb-2">
                Interpretasi Pola Grafik: Apa pengaruh bertambahnya koefisien (a) terhadap kemiringan garis pada grafik? *
              </label>
              <textarea
                id="m4PatternNote"
                rows={3}
                value={state.m4PatternNote}
                onChange={(e) => updateField('m4PatternNote', e.target.value)}
                placeholder="Contoh: Semakin besar koefisien a, garis grafik semakin curam/terjal karena setiap kenaikan 1 kg pada x menambah total berat lebih cepat..."
                className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm"
              />
            </div>
          </div>
        )}

        {/* ==================== MISI 5: RANCANG SOLUSI ==================== */}
        {currentStep === 5 && (
          <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#14241B]">
                Tantangan Rekayasa Muatan Jalur Terjal Panti
              </h2>
              <p className="text-sm text-[#3F5347] leading-relaxed">
                Menjelang sore, <strong>Pak Slamet</strong> dan <strong>Bu Halimah</strong> menyiapkan pengiriman turun lereng.
                Mereka mengemas <strong>2 paket identik</strong> (masing-masing berisi <span className="font-math font-semibold">1 keranjang kopi (x) + 4 kg kopi lepas</span>),
                lalu menambahkan <strong>1 keranjang kopi ekstra (x)</strong>, namun mengambil <strong>2 kg kopi lepas</strong> untuk cicip kualitas.
                Gerobak hanya aman membawa maksimal <strong className="text-[#B45309]">60 kg</strong>.
              </p>
            </div>

            <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-4 text-sm text-[#143628] space-y-1">
              <p className="font-semibold">Panduan Langkah Pemodelan:</p>
              <p className="text-xs text-[#3F5347]">
                1) Susun ekspresi awalnya: <span className="font-math font-semibold">2(x + 4) + x - 2</span>.{' '}
                2) Sederhanakan menggunakan sifat distributif dan suku sejenis.{' '}
                3) Tentukan batas atau contoh berat <span className="font-math font-semibold">x</span> agar total muatan ≤ 60 kg.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="m5ModelExpr" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                  1. Tuliskan bentuk aljabar paling sederhana dari muatan total *
                </label>
                <input
                  id="m5ModelExpr"
                  type="text"
                  value={state.m5ModelExpr}
                  onChange={(e) => updateField('m5ModelExpr', e.target.value)}
                  placeholder="Contoh: 3x + 6"
                  className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm font-math"
                />
              </div>
              <div>
                <label htmlFor="m5Prediction" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                  2. Prediksi total muatan jika x = 12 kg (aman atau tidak?) *
                </label>
                <input
                  id="m5Prediction"
                  type="text"
                  value={state.m5Prediction}
                  onChange={(e) => updateField('m5Prediction', e.target.value)}
                  placeholder="Contoh: 3(12) + 6 = 42 kg (Aman)"
                  className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="m5Reason" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                3. Alasan Matematis & Saranmu untuk Pak Slamet agar gerobak tetap aman *
              </label>
              <textarea
                id="m5Reason"
                rows={3}
                value={state.m5Reason}
                onChange={(e) => updateField('m5Reason', e.target.value)}
                placeholder="Jelaskan cara menyederhanakan 2(x + 4) + x - 2 dan berapa isi maksimal x tiap keranjang agar tidak lewat 60 kg..."
                className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm"
              />
            </div>
          </div>
        )}

        {/* ==================== MISI 6: SIMPULKAN & REFLEKSI ==================== */}
        {currentStep === 6 && (
          <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-5">
            <div className="bg-[#EDF2EE] border border-[#D4DDD6] rounded-lg p-4 space-y-1">
              <p className="text-xs font-semibold text-[#143628]">Mengingat Kembali Dugaan Awalmu di Misi 1:</p>
              <p className="text-sm italic text-[#3F5347]">
                &ldquo;{state.m1Hypothesis || '(Belum diisi)'}&rdquo;
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="m6HypothesisCheck" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                  1. Kesimpulan terhadap Dugaan Awal (Apakah dugaan awalmu terbukti? Jelaskan mengapa 2x + 3 ≠ 5x) *
                </label>
                <textarea
                  id="m6HypothesisCheck"
                  rows={3}
                  value={state.m6HypothesisCheck}
                  onChange={(e) => updateField('m6HypothesisCheck', e.target.value)}
                  placeholder="Tuliskan kesimpulanmu berdasarkan pembuktian Lab Maya..."
                  className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                />
              </div>

              <div>
                <label htmlFor="m6DailyLink" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                  2. Contoh penerapan bentuk aljabar di kehidupan sehari-hari sekitar Panti / keluargamu *
                </label>
                <textarea
                  id="m6DailyLink"
                  rows={2}
                  value={state.m6DailyLink}
                  onChange={(e) => updateField('m6DailyLink', e.target.value)}
                  placeholder="Contoh: Menghitung belanjaan di warung, menakar pupuk per petak sawah, atau ongkos kirim hasil kebun..."
                  className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                />
              </div>

              <div>
                <label htmlFor="m6Reflection" className="block text-sm font-semibold text-[#14241B] mb-1.5">
                  3. Refleksi Diri: Bagian mana yang paling kamu kuasai dan bagian mana yang masih ingin dilatih? *
                </label>
                <textarea
                  id="m6Reflection"
                  rows={2}
                  value={state.m6Reflection}
                  onChange={(e) => updateField('m6Reflection', e.target.value)}
                  placeholder="Tuliskan refleksi jujurmu di sini..."
                  className="w-full p-3 bg-white border border-[#B8C7BD] rounded-lg text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== MISI 7: EVALUASI ==================== */}
        {currentStep === 7 && (
          <div className="space-y-5">
            {LESSON_CONFIG.evalQuestions.map((q, idx) => {
              const userAns = state.m7Answers[q.id] || '';
              const hLvl = hintLevel[q.id] || 0;
              const isCorrect =
                q.type === 'mcq'
                  ? userAns === q.correctAnswer
                  : (q.acceptableNormalized || [q.correctAnswer]).includes(
                      userAns.replace(/\s+/g, '').toLowerCase()
                    );

              return (
                <div key={q.id} className="bg-white border border-[#D4DDD6] rounded-xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#166534]">
                      Soal {idx + 1} · {q.tpRef}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleHint(q.id)}
                      className="text-xs font-medium text-[#4B6153] hover:text-[#14241B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Lihat Petunjuk</span>
                    </button>
                  </div>

                  <p className="text-sm sm:text-base font-medium text-[#14241B] leading-relaxed">{q.question}</p>

                  {q.type === 'mcq' && q.options ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setValidationMsg(null);
                            setState((prev) => ({
                              ...prev,
                              m7Answers: { ...prev.m7Answers, [q.id]: opt },
                            }));
                          }}
                          className={`min-h-[44px] px-4 py-2.5 text-left text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                            userAns === opt
                              ? 'bg-[#166534] text-white border-[#166534]'
                              : 'bg-[#F5F7F5] text-[#14241B] border-[#D4DDD6] hover:bg-[#EDF2EE]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={userAns}
                      onChange={(e) => {
                        setValidationMsg(null);
                        setState((prev) => ({
                          ...prev,
                          m7Answers: { ...prev.m7Answers, [q.id]: e.target.value },
                        }));
                      }}
                      placeholder="Ketik jawaban singkat (contoh: 4x+5)"
                      className="w-full sm:max-w-xs min-h-[44px] px-3.5 py-2 bg-white border border-[#B8C7BD] rounded-lg text-sm font-math"
                    />
                  )}

                  {hLvl >= 1 && (
                    <p className="text-xs text-[#0369A1]">
                      <strong>Petunjuk 1:</strong> {q.hint1}
                    </p>
                  )}
                  {hLvl >= 2 && (
                    <p className="text-xs text-[#0369A1]">
                      <strong>Petunjuk 2:</strong> {q.hint2}
                    </p>
                  )}

                  {state.m7Checked && (
                    <div
                      className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                        isCorrect
                          ? 'bg-[#ECFDF5] border-[#86EFAC] text-[#14532D]'
                          : 'bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]'
                      }`}
                    >
                      <p className="font-bold mb-1">
                        {isCorrect ? 'BENAR — Kerja Bagus!' : `PERLU PENGUATAN — Kunci Jawaban: ${q.correctAnswer}`}
                      </p>
                      <p>{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="bg-white border border-[#D4DDD6] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#14241B]">
                  {state.m7Checked
                    ? `Skor Evaluasi Kamu: ${state.m7Score} / 100`
                    : 'Sudah selesai menjawab ke-5 soal?'}
                </p>
                <p className="text-xs text-[#4B6153]">
                  Klik tombol di samping untuk memeriksa jawaban dan membuka pembahasan lengkap.
                </p>
              </div>
              <button
                type="button"
                onClick={handleEvaluateM7}
                className="min-h-[46px] px-5 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Periksa Jawaban Evaluasi
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAHAP 8: REKAP, LENCANA, & PDF ==================== */}
        {currentStep === 8 && (
          <div className="space-y-6">
            <div className="bg-white border border-[#D4DDD6] rounded-xl p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#EDF2EE]">
                <div>
                  <p className="text-xs font-semibold text-[#166534]">Rekap Hasil Ekspedisi</p>
                  <h2 className="font-display text-2xl font-bold text-[#14241B]">
                    {state.studentName || 'Penjelajah'} ({state.studentClass} · Absen {state.studentAbsen || '-'})
                  </h2>
                  <p className="text-sm text-[#3F5347] mt-1">
                    Level Penjelajah: <strong className="text-[#143628]">{explorerLevel}</strong> · Total Poin:{' '}
                    <strong className="tabular-nums">{state.points}</strong> · Skor Evaluasi:{' '}
                    <strong className="tabular-nums">{state.m7Score}/100</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={!allRequiredForPdfReady}
                  className={`min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                    allRequiredForPdfReady
                      ? 'bg-[#166534] hover:bg-[#14532D] text-white cursor-pointer'
                      : 'bg-[#E5EBE7] text-[#6B7C71] cursor-not-allowed'
                  }`}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Unduh LKPD PDF</span>
                </button>
              </div>

              {!allRequiredForPdfReady && (
                <div className="bg-[#FFFBEB] border border-[#FCD34D] rounded-lg p-3.5 text-xs text-[#78350F]">
                  Tombol Unduh PDF aktif otomatis setelah Nama Siswa diisi, minimal 3 Data Simulasi direkam di Misi 3, dan Evaluasi Misi 7 diperiksa.
                </div>
              )}

              {/* Daftar Lencana */}
              <div>
                <h3 className="text-sm font-bold text-[#14241B] mb-3">Koleksi Lencana Misi ({unlockedBadges.length}/9)</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {LESSON_CONFIG.missions.map((m) => {
                    const earned = state.completedMissions.includes(m.id);
                    return (
                      <div
                        key={m.id}
                        className={`p-3 rounded-lg border text-center space-y-1 ${
                          earned
                            ? 'bg-[#ECFDF5] border-[#86EFAC] text-[#14532D]'
                            : 'bg-[#F5F7F5] border-[#D4DDD6] text-[#7D8F83]'
                        }`}
                      >
                        <Award className={`w-5 h-5 mx-auto ${earned ? 'text-[#166534]' : 'text-[#9CA3AF]'}`} aria-hidden="true" />
                        <p className="text-xs font-semibold leading-tight">{m.badgeName}</p>
                        <p className="text-[11px]">{earned ? 'Diraih' : 'Terkunci'}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Render canvas di Tahap 8 agar dataURL grafik selalu tersedia untuk ekspor PDF */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#14241B]">Lampiran Grafik Simulasi untuk PDF</h3>
                <LinearChartCanvas
                  ref={chartRef}
                  records={state.labRecords}
                  activeA={simA}
                  activeC={simC}
                  maxSafeLoadKg={LESSON_CONFIG.simulation.maxSafeLoadKg}
                />
              </div>

              {/* Fakta Sains & Sumber Rujukan */}
              <div className="bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg p-4 space-y-2">
                <h3 className="text-sm font-bold text-[#143628]">Fakta Sains & Sumber Rujukan</h3>
                <ul className="list-disc pl-5 text-xs text-[#3F5347] space-y-1">
                  {LESSON_CONFIG.references.map((refItem) => (
                    <li key={refItem}>{refItem}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* NAVIGASI BAWAH ANTAR MISI */}
        <div className="flex items-center justify-between gap-4 pt-2 pb-6">
          <button
            type="button"
            onClick={goPrevStep}
            disabled={currentStep === 0}
            className={`min-h-[46px] px-4 py-2.5 rounded-lg text-sm font-semibold border inline-flex items-center gap-1.5 ${
              currentStep === 0
                ? 'bg-[#EDF2EE] text-[#9CA3AF] border-transparent cursor-not-allowed'
                : 'bg-white text-[#14241B] border-[#B8C7BD] hover:bg-[#EDF2EE] cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          {currentStep < 8 ? (
            <button
              type="button"
              onClick={goNextStep}
              className="min-h-[46px] px-5 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{currentStep === 7 ? 'Selesai & Buka Rekap PDF' : 'Simpan & Lanjut Misi'}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowTeacherModal(true)}
              className="min-h-[46px] px-4 py-2.5 bg-white border border-[#B8C7BD] hover:bg-[#EDF2EE] text-[#14241B] rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <FileCode2 className="w-4 h-4" aria-hidden="true" />
              <span>Unduh Versi HTML Mandiri (Guru)</span>
            </button>
          )}
        </div>
        </>
        )}
      </main>

      {/* FOOTER SEDERHANA */}
      <footer className="bg-white border-t border-[#D4DDD6] py-4 px-4 sm:px-6 text-xs text-[#4B6153]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            {LESSON_CONFIG.meta.schoolName} · {LESSON_CONFIG.meta.appTitle}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowRefsModal(true)}
              className="hover:underline cursor-pointer"
            >
              Sumber Rujukan
            </button>
            <button
              type="button"
              onClick={() => setShowTeacherModal(true)}
              className="hover:underline cursor-pointer"
            >
              Panduan Guru & HTML Mandiri
            </button>
          </div>
        </div>
      </footer>

      {/* MODAL KONFIRMASI MULAI ULANG */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-[#D4DDD6]">
            <h2 className="font-display text-lg font-bold text-[#14241B]">Mulai Ulang Ekspedisi?</h2>
            <p className="text-sm text-[#3F5347]">
              Seluruh jawaban, catatan, dan tabel data simulasi yang sudah kamu isi di perangkat ini akan dihapus dan kembali ke Pos Awal.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="min-h-[42px] px-4 py-2 bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg text-sm font-semibold text-[#14241B] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[42px] px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg text-sm font-semibold text-white cursor-pointer"
              >
                Ya, Hapus & Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PETA MISI */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 border border-[#D4DDD6]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#14241B] flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#166534]" aria-hidden="true" />
                <span>Peta Perjalanan Ekspedisi Aljabar</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="p-2 rounded-lg hover:bg-[#EDF2EE] cursor-pointer"
                aria-label="Tutup peta misi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {LESSON_CONFIG.missions.map((m) => {
                const isDone = state.completedMissions.includes(m.id);
                const isLocked = m.id > maxUnlockedStep && !isDone;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      setViewMode('ekspedisi');
                      setCurrentStep(m.id);
                      setShowMapModal(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-lg border flex items-center justify-between gap-3 ${
                      currentStep === m.id
                        ? 'bg-[#ECFDF5] border-[#166534]'
                        : isLocked
                        ? 'bg-[#F5F7F5] border-[#E5EBE7] opacity-60 cursor-not-allowed'
                        : 'bg-white border-[#D4DDD6] hover:bg-[#F5F7F5] cursor-pointer'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-[#14241B]">{m.title}</p>
                      <p className="text-xs text-[#4B6153]">
                        {m.tpTag} · Lencana: {m.badgeName}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#166534] shrink-0">
                      {isDone ? 'Selesai' : isLocked ? 'Terkunci' : 'Buka'}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-[#EDF2EE] flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  setShowMapModal(false);
                  goHome();
                }}
                className="min-h-[40px] px-3.5 py-2 bg-[#EDF2EE] hover:bg-[#DCE7DF] rounded-lg text-xs font-semibold text-[#143628] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </button>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="min-h-[40px] px-4 py-2 bg-white border border-[#D4DDD6] rounded-lg text-xs font-semibold text-[#14241B] cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FAKTA SAINS & RUJUKAN */}
      {showRefsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 border border-[#D4DDD6]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#14241B] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#166534]" aria-hidden="true" />
                <span>Fakta Sains & Sumber Rujukan</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowRefsModal(false)}
                className="p-2 rounded-lg hover:bg-[#EDF2EE] cursor-pointer"
                aria-label="Tutup sumber rujukan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm text-[#3F5347] space-y-3">
              <p>
                Seluruh simulasi di media ini menggunakan model matematis linear <span className="font-math font-semibold">T = a·x + c</span> dengan satuan berat konsisten (kilogram) dan mengikuti materi Kurikulum Merdeka Fase D.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs">
                {LESSON_CONFIG.references.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PANDUAN GURU & UNDUH FILE HTML MANDIRI */}
      {showTeacherModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 border border-[#D4DDD6]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#14241B]">
                Panduan Singkat Guru & File HTML Mandiri
              </h2>
              <button
                type="button"
                onClick={() => setShowTeacherModal(false)}
                className="p-2 rounded-lg hover:bg-[#EDF2EE] cursor-pointer"
                aria-label="Tutup panduan guru"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-[#3F5347] leading-relaxed">
              <p>
                <strong>1. Mengganti Konten & Parameter:</strong> Pada versi file HTML mandiri, seluruh identitas sekolah, konteks lokal, soal evaluasi, dan rentang slider berada di satu objek <span className="font-math">CONFIG</span> di bagian paling atas skrip sehingga mudah diedit memakai Notepad/VS Code.
              </p>
              <p>
                <strong>2. Menjalankan & Membagikan ke Siswa:</strong> Unduh file tunggal <span className="font-math">.html</span> di bawah ini lalu bagikan lewat WhatsApp Group kelas, Google Classroom, atau salin ke HP/komputer lab. Setelah dibuka pertama kali di browser (Chrome/Edge), seluruh aktivitas berjalan ringan.
              </p>
              <p>
                <strong>3. Mengumpulkan Tugas:</strong> Di Pos Akhir (Tahap 8), siswa menekan tombol <strong>Unduh LKPD PDF</strong> sehingga menghasilkan file <span className="font-math">LKPD_Bentuk_Aljabar_[NamaSiswa].pdf</span> berisi seluruh jawaban, tabel data simulasi, grafik canvas, dan skor evaluasi.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF2EE]">
              <a
                href="/LKPD_Bentuk_Aljabar_SMPN2Panti.html"
                download="LKPD_Bentuk_Aljabar_SMPN2Panti.html"
                className="min-h-[44px] px-4 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2"
              >
                <FileCode2 className="w-4 h-4" aria-hidden="true" />
                <span>Unduh 1 File HTML Mandiri (.html)</span>
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowTeacherModal(false);
                    goHome();
                  }}
                  className="min-h-[44px] px-4 py-2 bg-[#EDF2EE] hover:bg-[#DCE7DF] rounded-lg text-sm font-semibold text-[#143628] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-4 h-4" aria-hidden="true" />
                  <span>Beranda</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTeacherModal(false)}
                  className="min-h-[44px] px-4 py-2 bg-[#F5F7F5] border border-[#D4DDD6] rounded-lg text-sm font-semibold text-[#14241B] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
