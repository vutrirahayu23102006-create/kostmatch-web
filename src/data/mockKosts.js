export const LIFESTYLE_FILTERS = [
  { id: 'petFriendly', label: 'Pet-Friendly' },
  { id: 'bebasJamMalam', label: 'Bebas Jam Malam' },
  { id: 'lingkunganHening', label: 'Lingkungan Hening / Nugas' },
  { id: 'dapurBersama', label: 'Dapur Bersama' },
  { id: 'parkirMobilMotor', label: 'Parkir Mobil & Motor' },
  { id: 'listrikInclude', label: 'Listrik Include' },
];

export const GENDER_OPTIONS = ['Semua', 'Putri', 'Putra', 'Campur'];

/** Normalisasi nomor lokal 08xx -> 628xx sesuai SKPL-F05 & Kebutuhan Unjuk Kerja */
export function normalizeWhatsAppNumber(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return '62' + digits;
}

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const CAMPUS_CENTER = { lat: 5.2015, lng: 97.0635 };

// Batas geografis wilayah Provinsi Aceh (lat: 1.9–6.1, lng: 94.9–98.3)
export const ACEH_BOUNDS = {
  minLat: 1.9,
  maxLat: 6.1,
  minLng: 94.9,
  maxLng: 98.3,
};

export function isWithinAceh(lat, lng) {
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) return false;
  return (
    nLat >= ACEH_BOUNDS.minLat &&
    nLat <= ACEH_BOUNDS.maxLat &&
    nLng >= ACEH_BOUNDS.minLng &&
    nLng <= ACEH_BOUNDS.maxLng
  );
}

/** Hitung jarak (meter) dari titik kampus menggunakan rumus Haversine */
export function getDistanceMetersFromCampus(lat, lng) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(Number(lat || CAMPUS_CENTER.lat) - CAMPUS_CENTER.lat);
  const dLng = toRad(Number(lng || CAMPUS_CENTER.lng) - CAMPUS_CENTER.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(CAMPUS_CENTER.lat)) *
      Math.cos(toRad(Number(lat || CAMPUS_CENTER.lat))) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export const INITIAL_USERS = [
  {
    id: 'usr-seeker-1',
    name: 'Aulia Putri',
    email: 'aulia@kostmatch.id',
    password: 'password123',
    role: 'seeker',
    whatsapp: '081200001111',
  },
  {
    id: 'usr-owner-1',
    name: 'Ibu Sari',
    email: 'pemilik@kostmatch.id',
    password: 'password123',
    role: 'owner',
    whatsapp: '081234567890',
  },
];

export const INITIAL_KOSTS = [
  {
    id: 'kost-1',
    name: 'Kost Harmoni Kampus',
    area: 'Dekat Gerbang Utama Kampus (~100m)',
    gender: 'Campur',
    status: 'READY',
    availableRooms: 2,
    totalRooms: 10,
    ownerName: 'Ibu Sari',
    whatsapp: '081234567890',
    lat: 5.2022,
    lng: 97.0641,
    image:
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
    ],
    baseRent: 1200000,
    electricityEst: 150000,
    waterFee: 25000,
    cleaningFee: 30000,
    deposit: 500000,
    extraElectronicsFee: 50000,
    powerWatt: '1300 VA (Token per Kamar)',
    lifestyle: {
      petFriendly: true,
      bebasJamMalam: true,
      lingkunganHening: true,
      dapurBersama: true,
      parkirMobilMotor: true,
      listrikInclude: false,
    },
    rules: [
      'Akses 24 jam dengan smart lock gerbang',
      'Boleh membawa kucing/hewan kecil di dalam kamar',
      'Jam tenang belajar mulai pukul 21.00 WIB',
    ],
    facilities: ['AC', 'WiFi 100 Mbps', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Parkir Luas'],
    reviews: [
      {
        id: 'rev-1',
        author: 'Aulia Putri',
        verified: true,
        rating: 5,
        quietness: 5,
        cleanliness: 5,
        security: 5,
        ownerResponse: 5,
        comment:
          'Lingkungannya super tenang buat nugas skripsi, pemiliknya responsif, dan biaya listrik sesuai token.',
        date: '12 Nov 2026',
      },
      {
        id: 'rev-2',
        author: 'Dimas Pratama',
        verified: true,
        rating: 4.7,
        quietness: 5,
        cleanliness: 4.5,
        security: 5,
        ownerResponse: 4.5,
        comment:
          'Enak banget boleh bawa kucing dan bebas jam malam kalau ada kerja kelompok sampai larut.',
        date: '03 Nov 2026',
      },
    ],
  },
  {
    id: 'kost-2',
    name: 'Kost Tenang Jaya',
    area: 'Jl. Pendidikan No. 14 (~375m dari Kampus)',
    gender: 'Putri',
    status: 'READY',
    availableRooms: 3,
    totalRooms: 12,
    ownerName: 'Bapak Hendra',
    whatsapp: '082198765432',
    lat: 5.2008,
    lng: 97.0668,
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
    ],
    baseRent: 950000,
    electricityEst: 0,
    waterFee: 0,
    cleaningFee: 25000,
    deposit: 300000,
    extraElectronicsFee: 40000,
    powerWatt: '900 VA (Listrik Include)',
    lifestyle: {
      petFriendly: false,
      bebasJamMalam: false,
      lingkunganHening: true,
      dapurBersama: true,
      parkirMobilMotor: false,
      listrikInclude: true,
    },
    rules: [
      'Jam malam pukul 22.30 WIB (kecuali izin pemilik)',
      'Khusus mahasiswi / pekerja wanita',
      'Area belajar bersama kedap suara di lantai 2',
    ],
    facilities: ['Kipas / AC Opsi', 'WiFi 50 Mbps', 'Dapur Bersama', 'CCTV 24 Jam', 'Parkir Motor'],
    reviews: [
      {
        id: 'rev-3',
        author: 'Nadia Rahma',
        verified: true,
        rating: 4.8,
        quietness: 5,
        cleanliness: 5,
        security: 5,
        ownerResponse: 4.5,
        comment:
          'Bersih sekali dan tidak ada suara bising. Listrik & air sudah include jadi pengeluaran bulanan gampang diprediksi.',
        date: '19 Nov 2026',
      },
    ],
  },
  {
    id: 'kost-3',
    name: 'Kost Griya Mahasiswa',
    area: 'Kompleks Perumahan Kampus Blok C',
    gender: 'Putra',
    status: 'READY',
    availableRooms: 1,
    totalRooms: 8,
    ownerName: 'Bang Rizky',
    whatsapp: '085277889900',
    lat: 5.1995,
    lng: 97.0619,
    image:
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80',
    baseRent: 850000,
    electricityEst: 120000,
    waterFee: 20000,
    cleaningFee: 20000,
    deposit: 250000,
    extraElectronicsFee: 35000,
    powerWatt: '900 VA (Token)',
    lifestyle: {
      petFriendly: false,
      bebasJamMalam: true,
      lingkunganHening: false,
      dapurBersama: true,
      parkirMobilMotor: true,
      listrikInclude: false,
    },
    rules: [
      'Bebas jam malam dengan kunci gerbang masing-masing',
      'Tamu wajib lapor di grup penghuni',
      'Parkir motor & mobil tersedia di halaman dalam',
    ],
    facilities: ['WiFi 75 Mbps', 'Kamar Mandi Dalam', 'Dapur Bersama', 'Parkir Mobil & Motor'],
    reviews: [
      {
        id: 'rev-4',
        author: 'Fajar Maulana',
        verified: true,
        rating: 4.5,
        quietness: 4,
        cleanliness: 4.5,
        security: 4.5,
        ownerResponse: 5,
        comment: 'Strategis, parkiran luas, cocok untuk mahasiswa yang sering pulang malam.',
        date: '25 Okt 2026',
      },
    ],
  },
  {
    id: 'kost-4',
    name: 'Kost Serenity Residence',
    area: 'Area Kota Lokal — ~625m dari Kampus',
    gender: 'Campur',
    status: 'FILLED',
    availableRooms: 0,
    totalRooms: 14,
    ownerName: 'Ibu Dewi',
    whatsapp: '081355667788',
    lat: 5.2041,
    lng: 97.0685,
    image:
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
    baseRent: 1450000,
    electricityEst: 180000,
    waterFee: 35000,
    cleaningFee: 40000,
    deposit: 500000,
    extraElectronicsFee: 60000,
    powerWatt: '2200 VA (Token)',
    lifestyle: {
      petFriendly: true,
      bebasJamMalam: true,
      lingkunganHening: true,
      dapurBersama: true,
      parkirMobilMotor: true,
      listrikInclude: false,
    },
    rules: [
      'Pet-friendly (kucing & anjing kecil)',
      'Bebas jam malam, akses kartu RFID',
      'Wajib menjaga ketenangan koridor',
    ],
    facilities: ['AC', 'Water Heater', 'WiFi 150 Mbps', 'Co-working Space', 'Parkir Mobil'],
    reviews: [
      {
        id: 'rev-5',
        author: 'Salsa Kirana',
        verified: true,
        rating: 4.9,
        quietness: 5,
        cleanliness: 5,
        security: 5,
        ownerResponse: 5,
        comment: 'Fasilitas lengkap dan transparan dari awal soal biaya token dan deposit.',
        date: '10 Nov 2026',
      },
    ],
  },
];

export const INITIAL_SURVEYS = [
  {
    id: 'srv-1',
    kostId: 'kost-1',
    kostName: 'Kost Harmoni Kampus',
    applicantName: 'Budi Santoso',
    applicantEmail: 'budi@email.com',
    date: '2026-12-03',
    time: '14:00',
    notes: 'Ingin cek pencahayaan kamar dan area dapur bersama.',
    status: 'Menunggu',
  },
  {
    id: 'srv-2',
    kostId: 'kost-2',
    kostName: 'Kost Tenang Jaya',
    applicantName: 'Aulia Putri',
    applicantEmail: 'aulia@kostmatch.id',
    date: '2026-12-04',
    time: '10:30',
    notes: 'Survey bersama orang tua.',
    status: 'Disetujui',
  },
];
