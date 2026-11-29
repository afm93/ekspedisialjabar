import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LESSON_CONFIG } from '../config/lessonConfig';

export interface LabRecord {
  id: number;
  a: number; // jumlah keranjang
  x: number; // berat per keranjang (kg)
  c: number; // berat lepas (kg)
  total: number; // T = a*x + c (kg)
  distLabel: string; // contoh bentuk distributif ekuivalen
  note: string;
}

export interface StudentWorkbookState {
  studentName: string;
  studentClass: string;
  studentAbsen: string;
  dateStr: string;
  m1Question: string;
  m1Hypothesis: string;
  m2MatchingDone: Record<string, 'sejenis' | 'tak-sejenis'>;
  m2SummaryNote: string;
  m3VarBebas: string;
  m3VarTerikat: string;
  m3VarKontrol: string;
  m3Observation: string;
  labRecords: LabRecord[];
  m4CalcAnswer: string;
  m4PatternNote: string;
  m5ModelExpr: string;
  m5Reason: string;
  m5Prediction: string;
  m6HypothesisCheck: string;
  m6DailyLink: string;
  m6Reflection: string;
  m7Answers: Record<string, string>;
  m7Checked: boolean;
  m7Score: number;
  points: number;
  completedMissions: number[];
}

export function exportWorkbookToPdf(
  state: StudentWorkbookState,
  chartDataUrl: string | null,
  explorerLevel: string,
  unlockedBadges: string[]
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const maxTextW = pageW - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    const pageH = doc.internal.pageSize.getHeight();
    if (y + neededMm > pageH - 16) {
      doc.addPage();
      y = 16;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(12);
    doc.setFillColor(237, 242, 238);
    doc.rect(margin, y, maxTextW, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(20, 54, 40);
    doc.text(title, margin + 3, y + 5.5);
    y += 11;
  };

  const addLabeledParagraph = (label: string, value: string) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text(label, margin, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const cleaned = value && value.trim().length > 0 ? value.trim() : '-';
    const lines = doc.splitTextToSize(cleaned, maxTextW);
    for (const line of lines) {
      ensureSpace(5);
      doc.text(line, margin, y);
      y += 4.6;
    }
    y += 2.5;
  };

  // Header Banner
  doc.setFillColor(20, 54, 40);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(`LKPD DIGITAL: ${LESSON_CONFIG.meta.topic.toUpperCase()}`, margin, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(220, 235, 225);
  doc.text(
    `${LESSON_CONFIG.meta.schoolName} | ${LESSON_CONFIG.meta.subject} (${LESSON_CONFIG.meta.gradePhase}) | ${LESSON_CONFIG.meta.appTitle}`,
    margin,
    18
  );
  doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}`, margin, 23.5);

  y = 35;

  // Identitas Siswa
  addSectionTitle('Identitas Penjelajah & Tujuan Pembelajaran');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2.5, textColor: [30, 41, 59] },
    headStyles: { fillColor: [22, 101, 52], textColor: 255 },
    body: [
      ['Nama Siswa', state.studentName || '-', 'Kelas / Absen', `${state.studentClass} / No. ${state.studentAbsen || '-'}`],
      ['Tanggal Ekspedisi', state.dateStr || '-', 'Level & Poin', `${explorerLevel} (${state.points} poin)`],
      ['Skor Evaluasi', `${state.m7Score} / 100`, 'Lencana Diraih', `${unlockedBadges.length} Lencana`],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(20, 54, 40);
  doc.text('Tujuan Pembelajaran:', margin, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  for (const tp of LESSON_CONFIG.learningObjectives) {
    const lines = doc.splitTextToSize(tp, maxTextW);
    for (const line of lines) {
      ensureSpace(5);
      doc.text(line, margin, y);
      y += 4.3;
    }
  }
  y += 4;

  // Misi 1 & 2
  addSectionTitle('Misi 1 & 2 — Menemukan Masalah dan Konsep Dasar');
  addLabeledParagraph('Pertanyaan Pemantik Siswa (Misi 1):', state.m1Question);
  addLabeledParagraph('Dugaan Awal / Hipotesis (Misi 1):', state.m1Hypothesis);
  const matchedCount = Object.keys(state.m2MatchingDone).length;
  addLabeledParagraph(
    'Aktivitas Pilah Suku Sejenis (Misi 2):',
    `${matchedCount} dari ${LESSON_CONFIG.matchingItems.length} pasangan suku diselesaikan. Catatan siswa: ${state.m2SummaryNote || '-'}`
  );

  // Misi 3 — Lab Maya
  addSectionTitle('Misi 3 — Eksperimen Lab Maya (Data Simulasi)');
  addLabeledParagraph('Variabel Bebas (yang diubah-ubah):', state.m3VarBebas);
  addLabeledParagraph('Variabel Terikat (hasil yang diukur):', state.m3VarTerikat);
  addLabeledParagraph('Variabel Kontrol (asumsi dibuat tetap):', state.m3VarKontrol);
  addLabeledParagraph('Catatan Pengamatan Lab Maya:', state.m3Observation);

  ensureSpace(24);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Tabel berikut merupakan DATA SIMULASI dari model matematis T = a·x + c (keranjang seragam tanpa tara).',
    margin,
    y
  );
  y += 3.5;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['No', 'Keranjang (a)', 'Isi/Keranjang x (kg)', 'Biji Lepas c (kg)', 'Total T (kg)', 'Bentuk Ekuivalen', 'Catatan']],
    body:
      state.labRecords.length > 0
        ? state.labRecords.map((r, idx) => [
            String(idx + 1),
            `${r.a} keranjang`,
            `${r.x} kg`,
            `${r.c} kg`,
            `${r.total} kg`,
            r.distLabel,
            r.note || '-',
          ])
        : [['-', 'Belum ada data simulasi terekam', '-', '-', '-', '-', '-']],
    styles: { fontSize: 8.5, cellPadding: 2.2 },
    headStyles: { fillColor: [21, 128, 61], textColor: 255 },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

  // Misi 4 — Grafik & Olah Data
  addSectionTitle('Misi 4 — Olah Data & Grafik Linear (Data Simulasi)');
  if (chartDataUrl) {
    ensureSpace(64);
    try {
      doc.addImage(chartDataUrl, 'PNG', margin, y, maxTextW, 56);
      y += 59;
    } catch {
      addLabeledParagraph('Grafik Simulasi:', '(Grafik tidak dapat dimuat ke PDF)');
    }
  }
  addLabeledParagraph('Perhitungan Substitusi Skenario Baru (Misi 4):', state.m4CalcAnswer);
  addLabeledParagraph('Interpretasi Pola Grafik & Kemiringan (Misi 4):', state.m4PatternNote);

  // Misi 5 & 6
  addSectionTitle('Misi 5 & 6 — Rancangan Solusi, Kesimpulan, dan Refleksi');
  addLabeledParagraph('Model Aljabar Paket Angkut Aman (Misi 5):', state.m5ModelExpr);
  addLabeledParagraph('Alasan Pemilihan Susunan Muatan (Misi 5):', state.m5Reason);
  addLabeledParagraph('Prediksi Total Beban Jalur Terjal (Misi 5):', state.m5Prediction);
  addLabeledParagraph('Kesimpulan Terhadap Dugaan Awal (Misi 6):', state.m6HypothesisCheck);
  addLabeledParagraph('Kaitan Bentuk Aljabar di Sekitar Panti (Misi 6):', state.m6DailyLink);
  addLabeledParagraph('Refleksi Diri Siswa (Misi 6):', state.m6Reflection);

  // Misi 7 — Evaluasi & Lencana
  addSectionTitle('Misi 7 — Evaluasi & Rekap Lencana');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['No', 'Kompetensi', 'Jawaban Siswa', 'Kunci Jawaban', 'Status']],
    body: LESSON_CONFIG.evalQuestions.map((q, i) => {
      const ans = state.m7Answers[q.id] || '-';
      const isCorrect =
        q.type === 'mcq'
          ? ans === q.correctAnswer
          : (q.acceptableNormalized || [q.correctAnswer]).includes(ans.replace(/\s+/g, '').toLowerCase());
      return [String(i + 1), q.tpRef, ans, q.correctAnswer, isCorrect ? 'Benar' : 'Perlu Penguatan'];
    }),
    styles: { fontSize: 8.5, cellPadding: 2.2 },
    headStyles: { fillColor: [20, 54, 40], textColor: 255 },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  addLabeledParagraph(
    'Lencana yang Diperoleh:',
    unlockedBadges.length > 0 ? unlockedBadges.join(', ') : 'Belum ada lencana'
  );

  // Sanitize filename
  const safeName = (state.studentName || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  doc.save(`LKPD_Bentuk_Aljabar_${safeName || 'Siswa'}.pdf`);
}
