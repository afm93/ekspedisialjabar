/**
 * KONFIGURASI TERPUSAT MEDIA PEMBELAJARAN INTERAKTIF
 * Guru dapat mengubah teks, soal, parameter simulasi, dan identitas sekolah di file ini.
 */

export interface MissionMeta {
  id: number;
  shortTitle: string;
  title: string;
  tpTag: string;
  badgeName: string;
  mascotTip: string;
}

export interface ConceptCard {
  id: string;
  term: string;
  symbolExample: string;
  definition: string;
  mountainAnalogy: string;
  cautionNote: string;
}

export interface MatchingItem {
  id: string;
  prompt: string;
  correctCategory: 'sejenis' | 'tak-sejenis';
  explanation: string;
  hint1: string;
  hint2: string;
}

export interface EvalQuestion {
  id: string;
  type: 'mcq' | 'short';
  question: string;
  options?: string[];
  correctAnswer: string;
  acceptableNormalized?: string[];
  hint1: string;
  hint2: string;
  explanation: string;
  tpRef: string;
}

export const LESSON_CONFIG = {
  meta: {
    appTitle: 'Ekspedisi Aljabar Lereng Argopuro',
    schoolName: 'SMP Negeri 2 Panti',
    subject: 'Matematika',
    gradePhase: 'SMP / Kelas 7 / Fase D',
    topic: 'Bentuk Aljabar',
    duration: '25 JP (± 40 menit)',
    mascotName: 'Raka',
    mascotRole: 'Penjelajah Muda Lereng Argopuro',
    localContext: 'Perkebunan Kopi & Pasar Lereng Pegunungan Panti (Budaya Jawa & Madura)',
  },

  learningObjectives: [
    '1. Memahami Konsep dan Unsur Bentuk Aljabar (variabel, koefisien, konstanta, suku, serta suku sejenis).',
    '2. Melakukan Operasi Penjumlahan, Pengurangan, dan Perkalian Sifat Distributif untuk menemukan Bentuk Ekuivalen.',
    '3. Memodelkan dan Menyelesaikan Masalah Kontekstual menggunakan Bentuk Aljabar.',
  ],

  classes: ['VII A', 'VII B', 'VII C', 'VII D', 'VII E'],

  missions: [
    {
      id: 0,
      shortTitle: 'Pos Awal',
      title: 'Pos Awal: Identitas Penjelajah',
      tpTag: 'Persiapan Ekspedisi',
      badgeName: 'Penjelajah Siaga',
      mascotTip:
        'Salam lestari! Aku Raka. Isi identitasmu dulu sebelum kita menapaki jalur kebun kopi di lereng Panti.',
    },
    {
      id: 1,
      shortTitle: 'Masalah',
      title: 'Misi 1: Teka-Teki Panen di Pasar Panti',
      tpTag: 'TP 1 & TP 3',
      badgeName: 'Pengamat Cermat',
      mascotTip:
        'Perhatikan baik-baik mengapa berat keranjang tertutup tidak boleh langsung dijumlahkan dengan biji kopi lepas.',
    },
    {
      id: 2,
      shortTitle: 'Konsep',
      title: 'Misi 2: Peta Unsur & Sifat Distributif Aljabar',
      tpTag: 'TP 1 & TP 2',
      badgeName: 'Ahli Unsur Aljabar',
      mascotTip:
        'Pelajari empat kartu unsur aljabar, coba kotak luas distributif, lalu pilah pasangan suku sejenis.',
    },
    {
      id: 3,
      shortTitle: 'Lab Maya',
      title: 'Misi 3: Lab Maya Timbangan & Ekuivalensi Lereng',
      tpTag: 'TP 1 & TP 2',
      badgeName: 'Peneliti Lab Maya',
      mascotTip:
        'Ubah isi keranjang (x), jumlah keranjang (a), dan biji lepas (c). Rekam minimal 3 data simulasi!',
    },
    {
      id: 4,
      shortTitle: 'Olah Data',
      title: 'Misi 4: Membaca Grafik Linear Muatan',
      tpTag: 'TP 2 & TP 3',
      badgeName: 'Analis Grafik',
      mascotTip:
        'Amati titik-titik rekamanmu di grafik. Bagaimana kemiringan garis berubah saat jumlah keranjang ditambah?',
    },
    {
      id: 5,
      shortTitle: 'Solusi',
      title: 'Misi 5: Rancang Paket Angkut Jalur Terjal',
      tpTag: 'TP 3',
      badgeName: 'Arsitek Solusi',
      mascotTip:
        'Bantu Pak Slamet dan Bu Halimah menyusun model aljabar beban angkut agar tidak melebihi batas aman 60 kg.',
    },
    {
      id: 6,
      shortTitle: 'Simpulkan',
      title: 'Misi 6: Simpulkan & Refleksi Perjalanan',
      tpTag: 'TP 1, 2, 3',
      badgeName: 'Penjelajah Bijak',
      mascotTip:
        'Cocokkan kembali dugaan awalmu di Pos 1 dengan temuan Lab Maya yang baru saja kamu buktikan.',
    },
    {
      id: 7,
      shortTitle: 'Evaluasi',
      title: 'Misi 7: Uji Ketangkasan Aljabar',
      tpTag: 'Evaluasi Akhir',
      badgeName: 'Penakluk Aljabar',
      mascotTip:
        'Jawab 5 tantangan dengan tenang. Setiap jawaban disertai pembahasan agar pemahamanmu makin kokoh.',
    },
    {
      id: 8,
      shortTitle: 'Rekap PDF',
      title: 'Pos Akhir: Rekap Lencana & Unduh LKPD PDF',
      tpTag: 'Dokumentasi Karya',
      badgeName: 'Duta Aljabar Panti',
      mascotTip:
        'Luar biasa! Seluruh catatan ekspedisimu sudah terekam. Unduh file PDF LKPD untuk diserahkan ke guru.',
    },
  ] as MissionMeta[],

  simulation: {
    // Batas realistis berat keranjang bambu kopi di pegunungan (kg)
    xMin: 2,
    xMax: 15,
    xStep: 1,
    xDefault: 6,
    // Jumlah keranjang seragam (keranjang)
    aMin: 1,
    aMax: 6,
    aDefault: 2,
    // Berat biji kopi lepas / konstanta (kg)
    cMin: 0,
    cMax: 10,
    cDefault: 4,
    // Batas beban aman gerobak/pikulan lereng terjal
    maxSafeLoadKg: 60,
    assumptions: [
      'Berat setiap keranjang bambu penuh diasumsikan sama persis sebesar x kg.',
      'Berat wadah keranjang kosong (tara) diabaikan agar hubungan berat tetap linear: T = a·x + c.',
      'Kapasitas tiap keranjang dibatasi pada rentang realistis 2 kg hingga 15 kg.',
    ],
  },

  conceptCards: [
    {
      id: 'variabel',
      term: 'Variabel',
      symbolExample: 'x atau y (misal pada 4x + 5)',
      definition:
        'Huruf atau simbol yang mewakili suatu bilangan yang nilainya belum diketahui atau dapat berubah-ubah.',
      mountainAnalogy:
        'x menyatakan "berat kopi dalam 1 keranjang (kg)", bukan sekadar singkatan kata "kopi".',
      cautionNote: 'Hindari mengartikan x sebagai nama benda; x selalu bernilai bilangan/kuantitas.',
    },
    {
      id: 'koefisien',
      term: 'Koefisien',
      symbolExample: '4 pada 4x, atau -3 pada 5 - 3y',
      definition:
        'Bilangan pengali yang melekat di depan variabel dan menyatakan berapa kali variabel tersebut dijumlahkan.',
      mountainAnalogy:
        'Jika 1 keranjang = x kg, maka 4 keranjang kopi ditulis 4x dengan koefisien 4.',
      cautionNote: 'Jika di depan variabel ada tanda kurang (mis. 5 - 3y), koefisien y adalah -3, bukan 3.',
    },
    {
      id: 'konstanta',
      term: 'Konstanta',
      symbolExample: '+5 pada 4x + 5, atau -2 pada 3a - 2',
      definition:
        'Suku berupa bilangan tetap yang tidak memuat variabel sama sekali.',
      mountainAnalogy:
        'Kantong biji kopi lepas seberat 5 kg yang ditimbang langsung di luar keranjang.',
      cautionNote: 'Konstanta 5 tidak boleh dijumlahkan langsung dengan 4x menjadi 9x.',
    },
    {
      id: 'suku',
      term: 'Suku & Suku Sejenis',
      symbolExample: '3x dan -2x adalah sejenis; 3x dan 5 tidak sejenis',
      definition:
        'Bagian bentuk aljabar yang dipisahkan tanda + atau -. Suku sejenis memiliki variabel dan pangkat yang sama persis.',
      mountainAnalogy:
        'Keranjang kopi (x) hanya bisa digabung dengan keranjang kopi (x), tidak bisa digabung dengan karung kentang (y).',
      cautionNote: 'x + x hasilnya 2x (penjumlahan), bukan x² (perkalian x · x).',
    },
  ] as ConceptCard[],

  matchingItems: [
    {
      id: 'm1',
      prompt: '5x dan -2x',
      correctCategory: 'sejenis',
      explanation: 'Keduanya memiliki variabel yang sama yaitu x berpangkat 1, sehingga dapat digabung menjadi 3x.',
      hint1: 'Perhatikan huruf dan pangkat pada kedua suku tersebut.',
      hint2: 'Keduanya sama-sama memuat x (koefisien 5 dan -2 tidak harus sama).',
    },
    {
      id: 'm2',
      prompt: '4x dan 4',
      correctCategory: 'tak-sejenis',
      explanation: '4x memuat variabel x, sedangkan 4 adalah konstanta tanpa variabel. Jadi 4x + 4 tidak bisa menjadi 8x.',
      hint1: 'Apakah angka 4 di sebelah kanan memiliki variabel x?',
      hint2: 'Satu suku berupa keranjang (4x), satu lagi biji lepas (4). Keduanya tak sejenis.',
    },
    {
      id: 'm3',
      prompt: '3x dan 3y',
      correctCategory: 'tak-sejenis',
      explanation: 'Meski koefisiennya sama-sama 3, variabelnya berbeda (x untuk kopi, y untuk kentang).',
      hint1: 'Bandingkan jenis huruf variabelnya, bukan angka di depannya.',
      hint2: 'x dan y mewakili besaran berbeda sehingga tidak bisa dijumlahkan langsung.',
    },
    {
      id: 'm4',
      prompt: '2x² dan 7x²',
      correctCategory: 'sejenis',
      explanation: 'Variabel (x) dan pangkatnya (pangkat 2) sama persis, sehingga keduanya sejenis dan jumlahnya 9x².',
      hint1: 'Cek apakah huruf dan pangkat di kedua suku identik.',
      hint2: 'Keduanya sama-sama x², jadi sejenis.',
    },
    {
      id: 'm5',
      prompt: '6x dan 6x²',
      correctCategory: 'tak-sejenis',
      explanation: 'Variabelnya sama-sama x, tetapi pangkatnya berbeda (x¹ dan x²), sehingga tidak sejenis.',
      hint1: 'Suku sejenis harus sama variabel DAN sama pangkatnya.',
      hint2: '6x berpangkat 1, sedangkan 6x² berpangkat 2.',
    },
  ] as MatchingItem[],

  evalQuestions: [
    {
      id: 'q1',
      type: 'mcq',
      tpRef: 'TP 1 (Unsur Aljabar)',
      question:
        'Pada bentuk aljabar 6x - 4y + 9 yang menyatakan total berat muatan panen (kg), koefisien dari y dan konstantanya berturut-turut adalah...',
      options: ['4 dan 9', '-4 dan 9', '6 dan -4', '-4y dan 9'],
      correctAnswer: '-4 dan 9',
      hint1: 'Perhatikan tanda operasi di depan suku 4y.',
      hint2: 'Tanda kurang (-) ikut menjadi tanda negatif koefisien y, sedangkan konstanta adalah angka tanpa huruf.',
      explanation:
        'Bentuk 6x - 4y + 9 dapat ditulis 6x + (-4)y + 9. Jadi koefisien y adalah -4 (bukan 4) dan konstantanya adalah 9.',
    },
    {
      id: 'q2',
      type: 'mcq',
      tpRef: 'TP 2 (Operasi Suku Sejenis)',
      question:
        'Pak Slamet membawa 3 keranjang kopi dan 5 kg kopi lepas. Bu Halimah menitipkan 2 keranjang kopi lagi dan mengambil 1 kg kopi lepas untuk contoh uji mutu. Bentuk paling sederhana dari sisa muatan (dengan x = berat 1 keranjang kopi dalam kg) adalah...',
      options: ['9x kg', '5x + 6 kg', '5x + 4 kg', '6x + 4 kg'],
      correctAnswer: '5x + 4 kg',
      hint1: 'Kelompokkan suku yang memuat x dengan x, dan konstanta dengan konstanta.',
      hint2: '(3x + 2x) + (5 - 1) = ...',
      explanation:
        'Suku sejenis digabung: 3x + 2x = 5x, dan konstanta 5 - 1 = 4. Hasilnya (5x + 4) kg. Ingat, 5x dan 4 tidak boleh digabung menjadi 9x.',
    },
    {
      id: 'q3',
      type: 'mcq',
      tpRef: 'TP 2 (Bentuk Ekuivalen & Distributif)',
      question:
        'Di gudang Panti ada 3 paket kiriman yang masing-masing berisi (2x + 4) kg hasil kebun. Manakah bentuk aljabar yang EKUIVALEN dengan 3(2x + 4)?',
      options: ['6x + 4', '5x + 7', '6x + 12', '2x + 12'],
      correctAnswer: '6x + 12',
      hint1: 'Gunakan sifat distributif: kalikan angka 3 di luar kurung dengan SEMUA suku di dalam kurung.',
      hint2: '3 × 2x = 6x, dan 3 × 4 = 12.',
      explanation:
        'Berdasarkan sifat distributif perkalian terhadap penjumlahan: 3(2x + 4) = (3 · 2x) + (3 · 4) = 6x + 12. Mengalikan 3 hanya dengan 2x (menjadi 6x + 4) adalah kekeliruan umum.',
    },
    {
      id: 'q4',
      type: 'short',
      tpRef: 'TP 2 (Penyederhanaan)',
      question:
        'Sederhanakan bentuk aljabar berikut (ketik tanpa spasi tambahan atau dengan spasi rapi, misal 4x+5): 2(x + 3) + 2x - 1',
      correctAnswer: '4x+5',
      acceptableNormalized: ['4x+5', '5+4x'],
      hint1: 'Langkah 1: Jabarkan dulu 2(x + 3) memakai sifat distributif.',
      hint2: '2x + 6 + 2x - 1 → gabungkan 2x + 2x dan 6 - 1.',
      explanation:
        '2(x + 3) + 2x - 1 = 2x + 6 + 2x - 1 = (2x + 2x) + (6 - 1) = 4x + 5.',
    },
    {
      id: 'q5',
      type: 'mcq',
      tpRef: 'TP 3 (Pemodelan Kontekstual)',
      question:
        'Satu keranjang kopi beratnya x = 8 kg dan satu karung kentang beratnya y = 10 kg. Jika gerobak membawa (4x + 2y + 5) kg, berapakah total berat muatan tersebut?',
      options: ['47 kg', '52 kg', '57 kg', '61 kg'],
      correctAnswer: '57 kg',
      hint1: 'Substitusikan (ganti) nilai x = 8 dan y = 10 ke dalam bentuk aljabar 4x + 2y + 5.',
      hint2: '4(8) + 2(10) + 5 = 32 + 20 + 5 = ...',
      explanation:
        'Dengan substitusi x = 8 dan y = 10: 4(8) + 2(10) + 5 = 32 + 20 + 5 = 57 kg (masih aman di bawah batas 60 kg!).',
    },
  ] as EvalQuestion[],

  references: [
    'Kemendikbudristek. Matematika untuk SMP/MTs Kelas VII (Kurikulum Merdeka, Fase D). Jakarta: Pusat Perbukuan.',
    'Kemendikbudristek. Panduan Pembelajaran dan Asesmen Pendidikan Dasar dan Menengah (Fase D — Aljabar).',
    'Kamus Besar Bahasa Indonesia (KBBI) Daring — Badan Pengembangan dan Pembinaan Bahasa (istilah variabel, koefisien, konstanta, ekuivalen).',
  ],
};
