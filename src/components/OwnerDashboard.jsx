import { useState } from 'react';
import {
  Building2,
  CalendarCheck,
  ShieldCheck,
  Star,
  Check,
  X,
  UserCheck,
  PlusCircle,
  MapPin,
} from 'lucide-react';
import {
  ACEH_BOUNDS,
  CAMPUS_CENTER,
  LIFESTYLE_FILTERS,
  formatRupiah,
  getDistanceMetersFromCampus,
  isWithinAceh,
} from '../data/mockKosts';
import CameraCaptureModal from './CameraCaptureModal';

export default function OwnerDashboard({
  kosts,
  surveys,
  user,
  onToggleRoomStatus,
  onUpdateKostDetails,
  onAddKost,
  onDeleteKost,
  onRespondSurvey,
  verifiedTenants,
  onVerifyTenant,
}) {
  const [tenantNameInput, setTenantNameInput] = useState('');
  const [selectedKostId, setSelectedKostId] = useState(kosts[0]?.id || '');

  // Form Tambah Kost Baru (SKPL-F08) — otomatis terbuka jika pemilik belum punya kost
  const [showAddForm, setShowAddForm] = useState(kosts.length === 0);
  const [submittingKost, setSubmittingKost] = useState(false);
  const [addFormError, setAddFormError] = useState('');
  const [newName, setNewName] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newGender, setNewGender] = useState('Campur');
  const [newBaseRent, setNewBaseRent] = useState(1000000);
  const [newElectricity, setNewElectricity] = useState(100000);
  const [newWater, setNewWater] = useState(25000);
  const [newCleaning, setNewCleaning] = useState(25000);
  const [newDeposit, setNewDeposit] = useState(300000);
  const [newRooms, setNewRooms] = useState(4);
  const [newGallery, setNewGallery] = useState([
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
  ]);
  const [newPhotoUrlInput, setNewPhotoUrlInput] = useState('');
  const [newWhatsapp, setNewWhatsapp] = useState(user?.whatsapp || '');
  const [newLat, setNewLat] = useState(CAMPUS_CENTER.lat);
  const [newLng, setNewLng] = useState(CAMPUS_CENTER.lng);
  const [locatingGps, setLocatingGps] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [cameraTarget, setCameraTarget] = useState(null); // null | 'new' | kostObj
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [newLifestyle, setNewLifestyle] = useState({
    petFriendly: false,
    bebasJamMalam: true,
    lingkunganHening: true,
    dapurBersama: true,
    parkirMobilMotor: true,
    listrikInclude: false,
  });

  const totalRooms = kosts.reduce((sum, k) => sum + k.totalRooms, 0);
  const readyRooms = kosts.reduce(
    (sum, k) => sum + (k.status === 'READY' ? k.availableRooms : 0),
    0
  );
  const pendingSurveys = surveys.filter((s) => s.status === 'Menunggu').length;
  const totalReviews = kosts.reduce((sum, k) => sum + k.reviews.length, 0);

  function handleVerifySubmit(e) {
    e.preventDefault();
    if (!tenantNameInput.trim() || !selectedKostId) return;
    onVerifyTenant(selectedKostId, tenantNameInput.trim());
    setTenantNameInput('');
  }

  function compressFiles(fileList, onEachDataUrl) {
    const files = Array.from(fileList || []).slice(0, 5);
    if (files.length === 0) return;
    setProcessingPhoto(true);
    let remaining = files.length;

    const doneOne = () => {
      remaining -= 1;
      if (remaining <= 0) setProcessingPhoto(false);
    };

    for (const file of files) {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 800;
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          onEachDataUrl(canvas.toDataURL('image/jpeg', 0.75));
        } finally {
          URL.revokeObjectURL(objectUrl);
          doneOne();
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setAddFormError('Gagal membaca file foto. Coba pilih foto lain (JPG/PNG).');
        doneOne();
      };
      img.src = objectUrl;
    }
  }

  function appendPhotoToTarget(target, dataUrl) {
    if (target === 'new') {
      setNewGallery((prev) => [...prev, dataUrl].slice(0, 5));
      return;
    }
    if (target && target.id) {
      const current =
        Array.isArray(target.gallery) && target.gallery.length > 0
          ? target.gallery
          : [target.image];
      const updated = [...current, dataUrl].slice(0, 5);
      onUpdateKostDetails(target.id, {
        image: updated[0],
        gallery: updated,
      });
    }
  }

  function handleImageUpload(e) {
    compressFiles(e.target.files, (dataUrl) => {
      setNewGallery((prev) => [...prev, dataUrl].slice(0, 5));
    });
    e.target.value = '';
  }

  function handleExistingKostPhotoAdd(kost, e) {
    const fileList = e.target.files;
    const current =
      Array.isArray(kost.gallery) && kost.gallery.length > 0
        ? kost.gallery
        : [kost.image];
    let updated = [...current];
    compressFiles(fileList, (dataUrl) => {
      updated = [...updated, dataUrl].slice(0, 5);
      onUpdateKostDetails(kost.id, {
        image: updated[0],
        gallery: updated,
      });
    });
    e.target.value = '';
  }

  function handleAddPhotoUrl() {
    if (!newPhotoUrlInput.trim()) return;
    setNewGallery((prev) => [...prev, newPhotoUrlInput.trim()].slice(0, 5));
    setNewPhotoUrlInput('');
  }

  async function handleCreateKost(e) {
    e.preventDefault();
    setAddFormError('');
    if (!newName.trim() || !newArea.trim()) {
      setAddFormError('Nama kost dan lokasi wajib diisi.');
      return;
    }
    if (!newWhatsapp.trim()) {
      setAddFormError('Nomor WhatsApp aktif pemilik wajib diisi.');
      return;
    }
    const latNum = Number(newLat);
    const lngNum = Number(newLng);
    if (!isWithinAceh(latNum, lngNum)) {
      setAddFormError(
        `Lokasi kost harus berada di wilayah Provinsi Aceh (Latitude ${ACEH_BOUNDS.minLat}–${ACEH_BOUNDS.maxLat}, Longitude ${ACEH_BOUNDS.minLng}–${ACEH_BOUNDS.maxLng}).`
      );
      return;
    }
    setSubmittingKost(true);
    try {
      const result = await onAddKost({
        name: newName.trim(),
        area: newArea.trim(),
        gender: newGender,
        baseRent: Number(newBaseRent) || 0,
        electricityEst: newLifestyle.listrikInclude ? 0 : Number(newElectricity) || 0,
        waterFee: Number(newWater) || 0,
        cleaningFee: Number(newCleaning) || 0,
        deposit: Number(newDeposit) || 0,
        availableRooms: Number(newRooms) || 1,
        totalRooms: Number(newRooms) || 1,
        image: newGallery[0] || '',
        gallery: newGallery,
        ownerName: user?.name || 'Pemilik Kost',
        whatsapp: newWhatsapp.trim(),
        lat: Number(newLat) || CAMPUS_CENTER.lat,
        lng: Number(newLng) || CAMPUS_CENTER.lng,
        lifestyle: newLifestyle,
      });
      if (result && result.ok === false) {
        setAddFormError(result.message || 'Gagal mengupload kost. Coba lagi.');
        return;
      }
      setNewName('');
      setNewArea('');
      setShowAddForm(false);
    } catch {
      setAddFormError('Terjadi kendala jaringan saat mengupload kost. Coba lagi.');
    } finally {
      setSubmittingKost(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sidebar Ungu Gelap (kompak di HP, sidebar penuh di laptop) */}
      <aside className="rounded-3xl bg-gradient-to-br from-[#3B0764] to-[#5B21B6] p-4 text-white shadow-md sm:p-5 lg:col-span-3 lg:self-start">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:block">
          <div className="flex items-center gap-2.5 lg:border-b lg:border-white/15 lg:pb-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#5B21B6]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold">Panel Pemilik</p>
              <p className="text-[11px] text-purple-200">{user?.name || 'Pemilik Kost'}</p>
            </div>
          </div>

          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#5B21B6] shadow-xs transition hover:bg-purple-50 lg:hidden"
          >
            <PlusCircle className="h-4 w-4" />
            {showAddForm ? 'Tutup Form' : 'Tambah Kost'}
          </button>
        </div>

        <div className="mt-4 hidden space-y-1.5 text-xs font-semibold lg:block">
          <div className="rounded-xl bg-white/15 px-3 py-2.5 text-white">
            ● Ringkasan &amp; Statistik
          </div>
          <div className="rounded-xl px-3 py-2 text-purple-200">
            • Kelola Kamar ({kosts.length} Kost)
          </div>
          <div className="rounded-xl px-3 py-2 text-purple-200">
            • Jadwal Survey ({pendingSurveys} Menunggu)
          </div>
          <div className="rounded-xl px-3 py-2 text-purple-200">
            • Pengesahan Penyewa Sah
          </div>
        </div>

        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="mt-6 hidden w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#5B21B6] shadow-xs transition hover:bg-purple-50 lg:flex"
        >
          <PlusCircle className="h-4 w-4" />
          {showAddForm ? 'Tutup Form Tambah' : 'Tambah Kost Baru'}
        </button>
      </aside>

      <div className="space-y-6 lg:col-span-9">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5B21B6]">
            Dashboard Pengelola &amp; Pemilik Kost
          </h2>
          <p className="text-sm text-slate-600">
            Kelola ketersediaan kamar (READY/FILLED), transparansi biaya tambahan, jadwal
            survey, dan pengesahan penyewa sah.
          </p>
        </div>

      {/* Form Tambah Listing Kost Baru */}
      {showAddForm && (
        <form
          onSubmit={handleCreateKost}
          className="space-y-4 rounded-2xl border border-[#5B21B6]/20 bg-white p-5 shadow-sm"
        >
          <h3 className="text-base font-bold text-[#5B21B6]">
            Tambah Listing Kost Baru
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-semibold text-slate-700">
              Nama Kost
              <input
                type="text"
                required
                placeholder="Misal: Kost Melati Kampus"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Lokasi / Jarak dari Kampus
              <input
                type="text"
                required
                placeholder="Misal: Jl. Merdeka (400m dari Kampus)"
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Kategori Penghuni
              <select
                value={newGender}
                onChange={(e) => setNewGender(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Campur">Campur</option>
                <option value="Putri">Putri</option>
                <option value="Putra">Putra</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Nomor WhatsApp Pemilik
              <input
                type="tel"
                required
                placeholder="Contoh: 081234567890"
                value={newWhatsapp}
                onChange={(e) => setNewWhatsapp(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Sewa Pokok / bln (Rp)
              <input
                type="number"
                step="50000"
                value={newBaseRent}
                onChange={(e) => setNewBaseRent(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Jumlah Kamar Ready
              <input
                type="number"
                min="1"
                value={newRooms}
                onChange={(e) => setNewRooms(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Est. Listrik / bln (Rp)
              <input
                type="number"
                step="10000"
                disabled={newLifestyle.listrikInclude}
                value={newLifestyle.listrikInclude ? 0 : newElectricity}
                onChange={(e) => setNewElectricity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Biaya Air / bln (Rp)
              <input
                type="number"
                step="5000"
                value={newWater}
                onChange={(e) => setNewWater(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Kebersihan & Deposit (Rp)
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  title="Kebersihan"
                  value={newCleaning}
                  onChange={(e) => setNewCleaning(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
                />
                <input
                  type="number"
                  title="Deposit"
                  value={newDeposit}
                  onChange={(e) => setNewDeposit(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
                />
              </div>
            </label>
            <div className="rounded-xl border border-purple-200/80 bg-purple-50/50 p-3 text-xs font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[#5B21B6]">
                  <MapPin className="h-4 w-4" />
                  Titik Peta Lokasi Kost (Perkiraan jarak:{' '}
                  <strong>~{getDistanceMetersFromCampus(newLat, newLng)}m dari kampus</strong>)
                </span>
                <button
                  type="button"
                  disabled={locatingGps}
                  onClick={() => {
                    if (!navigator.geolocation) {
                      setAddFormError('Browser tidak mendukung GPS. Isi koordinat manual.');
                      return;
                    }
                    setLocatingGps(true);
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        const gpsLat = Number(pos.coords.latitude.toFixed(6));
                        const gpsLng = Number(pos.coords.longitude.toFixed(6));
                        if (!isWithinAceh(gpsLat, gpsLng)) {
                          setAddFormError(
                            'Lokasi GPS Anda berada di luar Provinsi Aceh. Masukkan koordinat wilayah Aceh secara manual.'
                          );
                          setLocatingGps(false);
                          return;
                        }
                        setNewLat(gpsLat);
                        setNewLng(gpsLng);
                        setLocatingGps(false);
                      },
                      () => {
                        setAddFormError('Gagal mengambil lokasi GPS. Pastikan izin lokasi aktif.');
                        setLocatingGps(false);
                      }
                    );
                  }}
                  className="rounded-lg border border-[#5B21B6] bg-white px-2.5 py-1 text-[11px] font-bold text-[#5B21B6] hover:bg-purple-100 disabled:opacity-60"
                >
                  {locatingGps ? 'Mencari GPS...' : '📍 Pakai Lokasi GPS Saya'}
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="text-[11px] font-semibold text-slate-600">
                  Latitude (Aceh: {ACEH_BOUNDS.minLat} – {ACEH_BOUNDS.maxLat})
                  <input
                    type="number"
                    step="0.0001"
                    min={ACEH_BOUNDS.minLat}
                    max={ACEH_BOUNDS.maxLat}
                    value={newLat}
                    onChange={(e) => setNewLat(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600">
                  Longitude (Aceh: {ACEH_BOUNDS.minLng} – {ACEH_BOUNDS.maxLng})
                  <input
                    type="number"
                    step="0.0001"
                    min={ACEH_BOUNDS.minLng}
                    max={ACEH_BOUNDS.maxLng}
                    value={newLng}
                    onChange={(e) => setNewLng(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </label>
              </div>
              <p className="mt-1.5 text-[11px] font-normal text-slate-500">
                Kost baru langsung tayang di Beranda &amp; Peta (tanpa centang biru) sambil menunggu validasi dari Admin.
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">
              <span>Galeri Foto Kamar (maks. 5 foto — Upload dari Galeri atau URL)</span>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCameraTarget('new')}
                  className="cursor-pointer rounded-xl bg-[#5B21B6] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
                >
                  📷 Ambil Foto Kamera
                </button>
                {processingPhoto && (
                  <span className="text-[11px] font-bold text-[#5B21B6]">
                    Memproses foto...
                  </span>
                )}
                <label className="cursor-pointer rounded-xl border border-[#5B21B6] bg-purple-50 px-3.5 py-2 text-xs font-bold text-[#5B21B6] hover:bg-purple-100">
                  + Pilih dari Galeri
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  placeholder="Atau tempel URL foto https://..."
                  value={newPhotoUrlInput}
                  onChange={(e) => setNewPhotoUrlInput(e.target.value)}
                  className="min-w-44 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Tambah URL
                </button>
              </div>
              {newGallery.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {newGallery.map((src, idx) => (
                    <div key={`${src.slice(0, 24)}-${idx}`} className="relative">
                      <img
                        src={src}
                        alt={`Foto ${idx + 1}`}
                        className="h-14 w-20 rounded-xl border border-slate-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setNewGallery((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold text-slate-600">
              Tag Gaya Hidup Kost:
            </p>
            <div className="flex flex-wrap gap-2">
              {LIFESTYLE_FILTERS.map((f) => (
                <label
                  key={f.id}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(newLifestyle[f.id])}
                    onChange={() =>
                      setNewLifestyle((prev) => ({
                        ...prev,
                        [f.id]: !prev[f.id],
                      }))
                    }
                    className="accent-emerald-600"
                  />
                  {f.label}
                </label>
              ))}
            </div>
          </div>

          {addFormError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {addFormError}
            </div>
          )}

          <button
            type="submit"
            disabled={submittingKost}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submittingKost ? 'Menyimpan & Mengupload...' : 'Simpan & Publikasikan Kost'}
          </button>
        </form>
      )}

      {/* KPI Cards (2x2 di HP, 4 kolom di laptop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Kapasitas Kamar</span>
            <Building2 className="h-4 w-4 text-[#5B21B6]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#5B21B6]">{totalRooms}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Kamar READY</span>
            <Check className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{readyRooms}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Survey Menunggu</span>
            <CalendarCheck className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">{pendingSurveys}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Ulasan Terverifikasi</span>
            <Star className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#5B21B6]">{totalReviews}</p>
        </div>
      </div>

      {/* Permintaan Jadwal Survey Onsite (Card di HP, Tabel di Laptop) */}
      <section className="rounded-2xl border border-purple-200/80 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="text-base font-bold text-[#5B21B6]">
          Permintaan Jadwal Survey Onsite
        </h3>

        {/* Tampilan Kartu untuk HP */}
        <div className="mt-3 space-y-3 md:hidden">
          {surveys.map((srv) => (
            <div key={srv.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{srv.applicantName}</p>
                  <p className="text-xs font-semibold text-[#5B21B6]">{srv.kostName}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    srv.status === 'Disetujui'
                      ? 'bg-emerald-100 text-emerald-800'
                      : srv.status === 'Ditolak'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {srv.status}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Jadwal: <strong>{srv.date}</strong> • {srv.time} WIB
              </p>
              {srv.notes && (
                <p className="mt-1 text-xs text-slate-400">{srv.notes}</p>
              )}
              {srv.status === 'Menunggu' && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onRespondSurvey(srv.id, 'Disetujui')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Setujui
                  </button>
                  <button
                    onClick={() => onRespondSurvey(srv.id, 'Ditolak')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white py-2 text-xs font-bold text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" /> Tolak
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Tampilan Tabel untuk Tablet & Laptop */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                <th className="py-2.5">Calon Penghuni</th>
                <th className="py-2.5">Kost Tujuan</th>
                <th className="py-2.5">Jadwal</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {surveys.map((srv) => (
                <tr key={srv.id}>
                  <td className="py-3 font-semibold text-slate-800">
                    {srv.applicantName}
                    <p className="text-xs font-normal text-slate-400">{srv.notes}</p>
                  </td>
                  <td className="py-3 text-slate-600">{srv.kostName}</td>
                  <td className="py-3 text-slate-600">
                    {srv.date} • {srv.time}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        srv.status === 'Disetujui'
                          ? 'bg-emerald-100 text-emerald-800'
                          : srv.status === 'Ditolak'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {srv.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {srv.status === 'Menunggu' ? (
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => onRespondSurvey(srv.id, 'Disetujui')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" /> Setujui
                        </button>
                        <button
                          onClick={() => onRespondSurvey(srv.id, 'Ditolak')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
                        >
                          <X className="h-3.5 w-3.5" /> Tolak
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Selesai diproses</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tabel 2: Kelola Status Kamar & Semua Biaya Tambahan */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-[#5B21B6]">
          Kelola Ketersediaan Kamar (READY / FILLED) & Rincian Biaya Tambahan
        </h3>
        {kosts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-purple-300 bg-purple-50/60 p-6 text-center">
            <Building2 className="mx-auto h-10 w-10 text-[#5B21B6]" />
            <p className="mt-2 text-sm font-bold text-slate-800">
              Belum ada kost yang di-upload pada akun ini
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Klik tombol di bawah untuk mulai menambahkan properti kost dan foto kamar.
            </p>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
            >
              <PlusCircle className="h-4 w-4" />
              Upload Kost Baru
            </button>
          </div>
        ) : (
        <div className="mt-4 space-y-4">
          {kosts.map((kost) => (
            <div
              key={kost.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-[#5B21B6]">{kost.name}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        kost.partnerVerified === false
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {kost.partnerVerified === false
                        ? 'Tayang • Belum Validasi'
                        : '✓ Tervalidasi Admin'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Total Estimasi Bulanan:{' '}
                    <strong className="text-emerald-600">
                      {formatRupiah(
                        kost.baseRent +
                          kost.electricityEst +
                          (kost.waterFee || 0) +
                          kost.cleaningFee
                      )}
                    </strong>
                  </p>
                </div>

                <button
                  onClick={() => onToggleRoomStatus(kost.id)}
                  className={`w-full rounded-xl px-4 py-2 text-xs font-bold transition sm:w-auto ${
                    kost.status === 'READY'
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-700 text-white hover:bg-slate-800'
                  }`}
                >
                  Status: {kost.status} (Klik untuk ubah)
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                <label className="text-[11px] font-semibold text-slate-600">
                  Sewa Pokok
                  <input
                    type="number"
                    step="50000"
                    value={kost.baseRent}
                    onChange={(e) =>
                      onUpdateKostDetails(kost.id, {
                        baseRent: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600">
                  Est. Listrik
                  <input
                    type="number"
                    step="10000"
                    value={kost.electricityEst}
                    onChange={(e) =>
                      onUpdateKostDetails(kost.id, {
                        electricityEst: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600">
                  Biaya Air
                  <input
                    type="number"
                    step="5000"
                    value={kost.waterFee || 0}
                    onChange={(e) =>
                      onUpdateKostDetails(kost.id, {
                        waterFee: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600">
                  Kebersihan
                  <input
                    type="number"
                    step="5000"
                    value={kost.cleaningFee}
                    onChange={(e) =>
                      onUpdateKostDetails(kost.id, {
                        cleaningFee: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600">
                  Deposit Awal
                  <input
                    type="number"
                    step="50000"
                    value={kost.deposit}
                    onChange={(e) =>
                      onUpdateKostDetails(kost.id, {
                        deposit: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600">
                  Kamar Ready
                  <input
                    type="number"
                    min="0"
                    value={kost.availableRooms}
                    onChange={(e) => {
                      const count = Math.max(0, Number(e.target.value) || 0);
                      onUpdateKostDetails(kost.id, {
                        availableRooms: count,
                        status: count > 0 ? 'READY' : 'FILLED',
                      });
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                  />
                </label>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                <span className="mr-1 text-[11px] font-bold text-slate-500">
                  Aturan Gaya Hidup:
                </span>
                {LIFESTYLE_FILTERS.map((f) => {
                  const active = Boolean(kost.lifestyle?.[f.id]);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() =>
                        onUpdateKostDetails(kost.id, {
                          lifestyle: {
                            ...kost.lifestyle,
                            [f.id]: !active,
                          },
                        })
                      }
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                        active
                          ? 'border-orange-400 bg-orange-50 text-[#5B21B6]'
                          : 'border-slate-200 bg-white text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 grid gap-2.5 border-t border-slate-100 pt-3 sm:grid-cols-2">
                <label className="text-[11px] font-semibold text-slate-600">
                  Daftar Fasilitas (pisahkan dengan koma)
                  <input
                    type="text"
                    defaultValue={(kost.facilities || []).join(', ')}
                    onBlur={(e) => {
                      const list = e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      if (list.length > 0) {
                        onUpdateKostDetails(kost.id, { facilities: list });
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="text-[11px] font-semibold text-slate-600">
                  Aturan Rumah Kost (pisahkan dengan koma)
                  <input
                    type="text"
                    defaultValue={(kost.rules || []).join(', ')}
                    onBlur={(e) => {
                      const list = e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      if (list.length > 0) {
                        onUpdateKostDetails(kost.id, { rules: list });
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </label>
              </div>

              {/* Kelola Galeri Foto Kost yang Sudah Di-upload */}
              <div className="mt-3 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-600">
                    Foto Kost ({(kost.gallery?.length || 1)}/5) — Klik × untuk hapus atau tambah foto baru
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCameraTarget(kost)}
                      className="cursor-pointer rounded-lg bg-[#5B21B6] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#4C1D95]"
                    >
                      📷 Kamera
                    </button>
                    <label className="cursor-pointer rounded-lg border border-[#5B21B6] bg-purple-50 px-2.5 py-1 text-[11px] font-bold text-[#5B21B6] hover:bg-purple-100">
                      + Galeri
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleExistingKostPhotoAdd(kost, e)}
                        className="hidden"
                      />
                    </label>
                    {onDeleteKost &&
                      (confirmDeleteId === kost.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              onDeleteKost(kost.id);
                            }}
                            className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-600"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(kost.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                        >
                          Hapus Kost
                        </button>
                      ))}
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  {(Array.isArray(kost.gallery) && kost.gallery.length > 0
                    ? kost.gallery
                    : [kost.image]
                  ).map((src, idx, arr) => (
                    <div key={`${kost.id}-img-${idx}`} className="relative">
                      <img
                        src={src}
                        alt={`${kost.name} ${idx + 1}`}
                        className="h-14 w-20 rounded-xl border border-slate-200 object-cover"
                      />
                      {arr.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = arr.filter((_, i) => i !== idx);
                            onUpdateKostDetails(kost.id, {
                              image: next[0],
                              gallery: next,
                            });
                          }}
                          title="Hapus foto ini"
                          className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </section>

      {/* Pengesahan Status Penyewa Sah (SKPL-F08 & SKPL-F09) */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <h3 className="text-base font-bold text-[#5B21B6]">
            Pengesahan Status Penyewa Sah (Buka Akses Verified Review)
          </h3>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Setelah pembayaran sewa/DP selesai langsung di luar sistem, sahkan nama akun
          penyewa agar mereka dapat menulis Ulasan Terverifikasi.
        </p>

        <form onSubmit={handleVerifySubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <select
            value={selectedKostId}
            onChange={(e) => setSelectedKostId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:w-auto"
          >
            {kosts.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Nama akun penyewa (sesuai Login)"
            value={tenantNameInput}
            onChange={(e) => setTenantNameInput(e.target.value)}
            className="w-full flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:min-w-56"
          />
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 sm:w-auto"
          >
            <UserCheck className="h-4 w-4" />
            Sahkan Penyewa
          </button>
        </form>

        {Object.keys(verifiedTenants).length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.keys(verifiedTenants).map((key) => {
              const [kId, name] = key.split(':');
              const kName = kosts.find((k) => k.id === kId)?.name || kId;
              return (
                <span
                  key={key}
                  className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-800 shadow-xs"
                >
                  ✓ {name} — {kName}
                </span>
              );
            })}
          </div>
        )}
      </section>
      </div>

      <CameraCaptureModal
        open={Boolean(cameraTarget)}
        onClose={() => setCameraTarget(null)}
        onCapture={(dataUrl) => appendPhotoToTarget(cameraTarget, dataUrl)}
        onFallbackFile={(e) => {
          if (cameraTarget === 'new') {
            handleImageUpload(e);
          } else if (cameraTarget && cameraTarget.id) {
            handleExistingKostPhotoAdd(cameraTarget, e);
          }
        }}
      />
    </div>
  );
}
