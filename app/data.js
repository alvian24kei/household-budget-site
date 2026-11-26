// Lumbung — Anggaran Rumah Tangga
// Data contoh realistis satu keluarga di Indonesia, November 2026.
// Semua angka adalah contoh fiktif untuk demo, bukan data pribadi siapa pun.

export const CATEGORIES = {
  makanan:     { label: 'Makanan & Belanja',  color: '#c65a3a' },
  transportasi:{ label: 'Transportasi',       color: '#4a7fb5' },
  tagihan:     { label: 'Tagihan & Utilitas', color: '#8a6fb8' },
  perumahan:   { label: 'Perumahan',          color: '#3d8a6d' },
  pendidikan:  { label: 'Pendidikan',         color: '#c98a2e' },
  kesehatan:   { label: 'Kesehatan',          color: '#c25a7a' },
  hiburan:     { label: 'Hiburan',            color: '#5a9aa8' },
  lainnya:     { label: 'Lainnya',            color: '#8a8a8a' },
};

export const MONTHS = [
  { id: '2026-06', label: 'Juni 2026' },
  { id: '2026-07', label: 'Juli 2026' },
  { id: '2026-08', label: 'Agustus 2026' },
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'Oktober 2026' },
  { id: '2026-11', label: 'November 2026' },
];

// Ringkasan bulan-bulan sebelumnya (untuk halaman Laporan).
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 12500000, expense: 9640000 },
  { month: '2026-07', income: 12500000, expense: 10420000 },
  { month: '2026-08', income: 13200000, expense: 10080000 },
  { month: '2026-09', income: 12500000, expense: 9870000 },
  { month: '2026-10', income: 12900000, expense: 10310000 },
  { month: '2026-11', income: 12500000, expense: 10130000 },
];

export function seed() {
  return {
    version: 1,
    household: 'Keluarga Dewantoro',
    members: 4,
    currentMonth: '2026-11',
    income: [
      { id: 'in-1', date: '2026-11-01', source: 'Gaji bulanan', amount: 9500000 },
      { id: 'in-2', date: '2026-11-15', source: 'Freelance desain', amount: 3000000 },
    ],
    expenses: [
      { id: 'e01', date: '2026-11-01', category: 'perumahan', desc: 'Sewa rumah', amount: 1800000 },
      { id: 'e02', date: '2026-11-01', category: 'makanan', desc: 'Belanja mingguan — Pasar Minggu', amount: 642000 },
      { id: 'e03', date: '2026-11-02', category: 'transportasi', desc: 'Bensin motor', amount: 52000 },
      { id: 'e04', date: '2026-11-03', category: 'makanan', desc: 'Belanja bulanan — supermarket', amount: 485500 },
      { id: 'e05', date: '2026-11-04', category: 'transportasi', desc: 'Ojek online — kantor', amount: 38000 },
      { id: 'e06', date: '2026-11-05', category: 'pendidikan', desc: 'SPP anak', amount: 750000 },
      { id: 'e07', date: '2026-11-05', category: 'makanan', desc: 'Makan siang keluarga — warteg', amount: 86000 },
      { id: 'e08', date: '2026-11-06', category: 'lainnya', desc: 'Pakaian anak', amount: 250000 },
      { id: 'e09', date: '2026-11-07', category: 'transportasi', desc: 'Bensin mobil', amount: 285000 },
      { id: 'e10', date: '2026-11-07', category: 'hiburan', desc: 'Langganan streaming', amount: 149000 },
      { id: 'e11', date: '2026-11-08', category: 'makanan', desc: 'Belanja mingguan — Pasar Minggu', amount: 598000 },
      { id: 'e12', date: '2026-11-08', category: 'kesehatan', desc: 'Berobat — klinik', amount: 250000 },
      { id: 'e13', date: '2026-11-09', category: 'transportasi', desc: 'Tol & parkir', amount: 64000 },
      { id: 'e14', date: '2026-11-10', category: 'tagihan', desc: 'Listrik PLN', amount: 486000 },
      { id: 'e15', date: '2026-11-10', category: 'makanan', desc: 'Kopi & sarapan', amount: 45000 },
      { id: 'e16', date: '2026-11-11', category: 'transportasi', desc: 'Ojek online', amount: 42000 },
      { id: 'e17', date: '2026-11-12', category: 'tagihan', desc: 'Air PDAM', amount: 212000 },
      { id: 'e18', date: '2026-11-12', category: 'makanan', desc: 'Belanja dapur — sayur & buah', amount: 212000 },
      { id: 'e19', date: '2026-11-13', category: 'kesehatan', desc: 'Obat & vitamin', amount: 86500 },
      { id: 'e20', date: '2026-11-14', category: 'transportasi', desc: 'Bensin motor', amount: 54000 },
      { id: 'e21', date: '2026-11-14', category: 'hiburan', desc: 'Nonton bioskop', amount: 180000 },
      { id: 'e22', date: '2026-11-15', category: 'makanan', desc: 'Belanja mingguan — Pasar Minggu', amount: 621000 },
      { id: 'e23', date: '2026-11-15', category: 'tagihan', desc: 'Internet rumah', amount: 349000 },
      { id: 'e24', date: '2026-11-16', category: 'transportasi', desc: 'Service motor', amount: 175000 },
      { id: 'e25', date: '2026-11-16', category: 'tagihan', desc: 'Pulsa & paket data', amount: 150000 },
      { id: 'e26', date: '2026-11-17', category: 'pendidikan', desc: 'Buku & alat tulis', amount: 124000 },
      { id: 'e27', date: '2026-11-18', category: 'makanan', desc: 'Makan malam — ayam geprek', amount: 128000 },
      { id: 'e28', date: '2026-11-19', category: 'transportasi', desc: 'Bensin mobil', amount: 290000 },
      { id: 'e29', date: '2026-11-20', category: 'lainnya', desc: 'Hadiah ulang tahun', amount: 150000 },
      { id: 'e30', date: '2026-11-21', category: 'makanan', desc: 'Belanja mingguan — Pasar Minggu', amount: 587000 },
      { id: 'e31', date: '2026-11-22', category: 'hiburan', desc: 'Makan keluarga — resto', amount: 320000 },
      { id: 'e32', date: '2026-11-23', category: 'transportasi', desc: 'Ojek online', amount: 36000 },
      { id: 'e33', date: '2026-11-24', category: 'makanan', desc: 'Jajanan anak', amount: 75000 },
      { id: 'e34', date: '2026-11-24', category: 'lainnya', desc: 'Potong rambut', amount: 60000 },
      { id: 'e35', date: '2026-11-25', category: 'tagihan', desc: 'Iuran RT/RW', amount: 50000 },
      { id: 'e36', date: '2026-11-26', category: 'transportasi', desc: 'Bensin motor', amount: 52000 },
      { id: 'e37', date: '2026-11-27', category: 'makanan', desc: 'Belanja dapur', amount: 196000 },
    ],
    budgets: {
      makanan: 3800000,
      transportasi: 1200000,
      tagihan: 1300000,
      perumahan: 1800000,
      pendidikan: 1000000,
      kesehatan: 500000,
      hiburan: 800000,
      lainnya: 600000,
    },
    goals: [
      { id: 'g1', name: 'Dana Darurat', target: 20000000, saved: 12400000, note: '6 bulan biaya hidup' },
      { id: 'g2', name: 'Liburan Keluarga', target: 8000000, saved: 3250000, note: 'Yogyakarta, libur sekolah' },
      { id: 'g3', name: 'DP Rumah', target: 150000000, saved: 42000000, note: 'Rumah sendiri, 2028' },
      { id: 'g4', name: 'Laptop Anak', target: 9000000, saved: 5500000, note: 'Untuk sekolah' },
    ],
    bills: [
      { id: 'b1', name: 'Sewa Rumah', amount: 1800000, due: 1, paid: true },
      { id: 'b2', name: 'SPP Anak', amount: 750000, due: 5, paid: true },
      { id: 'b3', name: 'Listrik PLN', amount: 486000, due: 10, paid: true },
      { id: 'b4', name: 'Air PDAM', amount: 212000, due: 12, paid: true },
      { id: 'b5', name: 'Internet Rumah', amount: 349000, due: 15, paid: true },
      { id: 'b6', name: 'Pulsa & Paket Data', amount: 150000, due: 16, paid: true },
      { id: 'b7', name: 'Asuransi Kesehatan', amount: 625000, due: 20, paid: false },
      { id: 'b8', name: 'Iuran RT/RW', amount: 50000, due: 25, paid: true },
      { id: 'b9', name: 'Langganan Streaming', amount: 149000, due: 28, paid: false },
    ],
  };
}

export const fmtRp = (n) =>
  'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(n));

export const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][m - 1]} ${y}`;
};

export const monthLabel = (id) =>
  (MONTHS.find((m) => m.id === id) || { label: id }).label;
