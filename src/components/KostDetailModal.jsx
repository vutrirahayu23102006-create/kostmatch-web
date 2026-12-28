import { useState } from 'react';
import {
  X,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Star,
  Calendar,
  Clock,
  MessageCircle,
  Calculator,
  Lock,
  Heart,
  GitCompare,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  CAMPUS_CENTER,
  LIFESTYLE_FILTERS,
  formatRupiah,
  isWithinAceh,
  normalizeWhatsAppNumber,
} from '../data/mockKosts';

export default function KostDetailModal({
  kost,
  isFavorite,
  isCompared,
  onToggleFavorite,
  onToggleCompare,
  onClose,
  onOpenAuth,
  onSubmitSurvey,
  verifiedTenants,
  onSubmitReview,
  user,
}) {
  const [detailTab, setDetailTab] = useState('deskripsi'); // deskripsi | fasilitas | lokasi | ulasan
  const [photoIndex, setPhotoIndex] = useState(0);
  const [includeDeposit, setIncludeDeposit] = useState(true);
  const [extraElectronicsCount, setExtraElectronicsCount] = useState(0);

  // Form Jadwal Survey (SKPL-F07)
  const [surveyName, setSurveyName] = useState(user?.name || '');
  const [surveyDate, setSurveyDate] = useState('2026-12-20');
  const [surveyTime, setSurveyTime] = useState('14:00');
  const [surveyNotes, setSurveyNotes] = useState('');
  const [surveySent, setSurveySent] = useState(false);

  // Pilihan Pertanyaan Cepat WhatsApp & Jawaban Otomatis
  const [selectedWaTopic, setSelectedWaTopic] = useState('availability');
  const [instantAnswer, setInstantAnswer] = useState(null);

  // Form Ulasan Terverifikasi (SKPL-F09)
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewQuietness, setReviewQuietness] = useState(5);
  const [reviewCleanliness, setReviewCleanliness] = useState(5);
  const [reviewSecurity, setReviewSecurity] = useState(5);
  const [reviewOwnerResponse, setReviewOwnerResponse] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  if (!kost) return null;

  const isVerifiedForThisKost =
    Boolean(user) && Boolean(verifiedTenants[`${kost.id}:${user.name}`]);
  const isRoomFull = kost.status !== 'READY' || Number(kost.availableRooms) <= 0;

  const waterFee = kost.waterFee || 0;
  const extraElecTotal = extraElectronicsCount * kost.extraElectronicsFee;
  const monthlyRecurring =
    kost.baseRent + kost.electricityEst + waterFee + kost.cleaningFee + extraElecTotal;
  const firstMonthTotal = monthlyRecurring + (includeDeposit ? kost.deposit : 0);

  const avgRating =
    kost.reviews.length > 0
      ? (kost.reviews.reduce((acc, r) => acc + r.rating, 0) / kost.reviews.length).toFixed(1)
      : 'Baru';

  const rawLat = Number(kost.lat);
  const rawLng = Number(kost.lng);
  const lat = isWithinAceh(rawLat, rawLng) ? rawLat : CAMPUS_CENTER.lat;
  const lng = isWithinAceh(rawLat, rawLng) ? rawLng : CAMPUS_CENTER.lng;
  const delta = 0.006;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${(lng - delta).toFixed(4)}%2C${(lat - delta).toFixed(4)}%2C${(lng + delta).toFixed(4)}%2C${(lat + delta).toFixed(4)}&layer=mapnik&marker=${lat}%2C${lng}`;
  const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  const waTopics = [
    {
      id: 'availability',
      label: 'Cek Kamar Ready',
      message: `Halo ${kost.ownerName}, saya tertarik dengan ${kost.name} di KostMatch. Apakah kamar masih tersedia untuk survey?`,
      autoReply:
        kost.status === 'READY'
          ? `${kost.name} saat ini berstatus READY dengan ${kost.availableRooms} kamar tersisa.`
          : `${kost.name} saat ini berstatus FILLED (penuh). Kamu bisa cek kost lain yang READY atau hubungi pemilik untuk info antrean.`,
    },
    {
      id: 'cost',
      label: 'Rincian Biaya & Listrik',
      message: `Halo ${kost.ownerName}, saya melihat ${kost.name} di KostMatch. Boleh konfirmasi rincian biaya sewa (${formatRupiah(kost.baseRent)}) dan sistem listrik (${kost.powerWatt})?`,
      autoReply: `Sewa pokok ${formatRupiah(kost.baseRent)}/bln, listrik ${kost.electricityEst === 0 ? 'sudah include' : `est. ${formatRupiah(kost.electricityEst)}/bln (${kost.powerWatt})`}, air ${waterFee === 0 ? 'include' : formatRupiah(waterFee)}, kebersihan ${formatRupiah(kost.cleaningFee)}, dan deposit awal ${formatRupiah(kost.deposit)}.`,
    },
    {
      id: 'rules',
      label: 'Aturan & Gaya Hidup',
      message: `Halo ${kost.ownerName}, untuk ${kost.name} di KostMatch, boleh tanya detail aturan jam malam dan fasilitas bersamanya?`,
      autoReply: `Aturan utama ${kost.name}: ${kost.rules.join(' • ')}.`,
    },
    {
      id: 'payment',
      label: 'Bayar via Chat',
      message: `Halo ${kost.ownerName}, saya sudah cek ${kost.name} di KostMatch dan ingin lanjut sewa/pembayaran langsung via chat ini. Boleh info rekening atau langkah pembayarannya?`,
      autoReply: `Pembayaran sewa atau DP tidak dilakukan di website. Klik tombol hijau di bawah untuk langsung chat & transaksi aman dengan ${kost.ownerName} via WhatsApp.`,
    },
    {
      id: 'survey',
      label: 'Jadwal Survey',
      message: `Halo ${kost.ownerName}, saya ingin menjadwalkan survey onsite ke ${kost.name} pada tanggal ${surveyDate} pukul ${surveyTime} WIB. Apakah bisa?`,
      autoReply: `Survey onsite 100% gratis! Kamu bisa langsung isi tanggal & jam di formulir di bawah agar tercatat di Dashboard Pemilik.`,
    },
  ];

  const activeTopic = waTopics.find((t) => t.id === selectedWaTopic) || waTopics[0];
  const waNumber = normalizeWhatsAppNumber(kost.whatsapp);
  const waMessage = encodeURIComponent(activeTopic.message);
  const waUrl = `https://wa.me/${waNumber}?text=${waMessage}`;

  function handleSurveySubmit(e) {
    e.preventDefault();
    if (isRoomFull || !user || !surveyName.trim()) return;
    onSubmitSurvey({
      kostId: kost.id,
      kostName: kost.name,
      applicantName: surveyName.trim(),
      applicantEmail: user?.email || '',
      date: surveyDate,
      time: surveyTime,
      notes: surveyNotes.trim() || 'Survey kondisi kamar dan lingkungan sekitar.',
    });
    setSurveySent(true);
    setSurveyNotes('');
  }

  function handleReviewSubmit(e) {
    e.preventDefault();
    if (!reviewComment.trim() || !isVerifiedForThisKost) return;
    onSubmitReview(kost.id, {
      author: user.name,
      rating: Number(reviewRating),
      quietness: Number(reviewQuietness),
      cleanliness: Number(reviewCleanliness),
      security: Number(reviewSecurity),
      ownerResponse: Number(reviewOwnerResponse),
      comment: reviewComment.trim(),
    });
    setReviewComment('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6">
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-purple-200 bg-[#faf5ff] shadow-2xl">
        {/* Header Sticky */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-purple-200/80 bg-[#faf5ff]/95 px-4 py-3.5 backdrop-blur sm:px-6 sm:py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-900">{kost.name}</h2>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                  kost.status === 'READY'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {kost.status === 'READY'
                  ? `READY • ${kost.availableRooms} Kamar Tersisa`
                  : 'FILLED'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-amber-600 shadow-2xs">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {avgRating} ({kost.reviews.length} ulasan)
              </span>
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#5B21B6]" />
              <span>{kost.area} • Pemilik: {kost.ownerName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white p-2 text-slate-500 shadow-2xs transition hover:bg-purple-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-5 p-4 sm:gap-6 sm:p-6 lg:grid-cols-12">
          {/* Kolom Kiri: Multi-Foto Galeri & Tab Konten */}
          <div className="space-y-4 lg:col-span-7">
            {(() => {
              const photos =
                Array.isArray(kost.gallery) && kost.gallery.length > 0
                  ? kost.gallery
                  : [kost.image];
              const safeIdx = photoIndex % photos.length;
              return (
                <div className="space-y-2">
                  <div className="relative overflow-hidden rounded-2xl bg-slate-100 shadow-xs">
                    <img
                      src={photos[safeIdx]}
                      alt={`${kost.name} foto ${safeIdx + 1}`}
                      className="h-64 w-full object-cover"
                    />
                    {photos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotoIndex((i) => (i === 0 ? photos.length - 1 : i - 1))
                          }
                          className="absolute top-1/2 left-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md hover:bg-white"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotoIndex((i) => (i === photos.length - 1 ? 0 : i + 1))
                          }
                          className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md hover:bg-white"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <span className="absolute right-3 bottom-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          {safeIdx + 1} / {photos.length}
                        </span>
                      </>
                    )}
                  </div>
                  {photos.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {photos.map((src, idx) => (
                        <button
                          key={`${src}-${idx}`}
                          type="button"
                          onClick={() => setPhotoIndex(idx)}
                          className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                            idx === safeIdx
                              ? 'border-[#5B21B6] ring-2 ring-purple-200'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={src} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Tab Switcher (Deskripsi, Fasilitas, Lokasi, Ulasan) */}
            <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-purple-200 bg-white p-1.5">
              {[
                { id: 'deskripsi', label: 'Deskripsi' },
                { id: 'fasilitas', label: 'Fasilitas' },
                { id: 'lokasi', label: 'Lokasi' },
                { id: 'ulasan', label: `Ulasan (${kost.reviews.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id)}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    detailTab === t.id
                      ? 'bg-[#5B21B6] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-purple-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {detailTab === 'deskripsi' && (
              <div className="space-y-4 rounded-2xl border border-purple-200/80 bg-white p-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Tentang Kost</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {kost.name} ({kost.gender}) berlokasi di {kost.area}. Dikelola
                    langsung oleh {kost.ownerName} dengan daya listrik {kost.powerWatt}.
                    Cocok untuk mahasiswa/pekerja yang mengutamakan transparansi biaya
                    dan kesesuaian gaya hidup.
                  </p>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <h3 className="text-sm font-bold text-slate-900">Aturan Gaya Hidup</h3>
                  <ul className="mt-2 space-y-1.5">
                    {kost.rules.map((rule) => (
                      <li key={rule} className="flex items-start gap-2 text-xs text-slate-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5B21B6]" />
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {detailTab === 'fasilitas' && (
              <div className="space-y-4 rounded-2xl border border-purple-200/80 bg-white p-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Fasilitas Utama</h3>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {kost.facilities.map((fac) => (
                      <div
                        key={fac}
                        className="flex items-center gap-2 rounded-xl bg-purple-50/60 px-3 py-2 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        {fac}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <h3 className="text-sm font-bold text-slate-900">Tag Gaya Hidup</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {LIFESTYLE_FILTERS.filter((f) => kost.lifestyle?.[f.id]).map((f) => (
                      <span
                        key={f.id}
                        className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-[#5B21B6]"
                      >
                        ✓ {f.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {detailTab === 'lokasi' && (
              <div className="space-y-3 rounded-2xl border border-purple-200/80 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Peta Lokasi Kost</h3>
                    <p className="text-xs text-slate-500">{kost.area}</p>
                  </div>
                  <a
                    href={gmapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#5B21B6] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Buka Google Maps
                  </a>
                </div>
                <div className="h-64 overflow-hidden rounded-2xl border border-slate-200">
                  <iframe
                    title={`Peta ${kost.name}`}
                    src={osmUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                  />
                </div>
              </div>
            )}

            {detailTab === 'ulasan' && (
              <div className="rounded-2xl border border-purple-200/80 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    Ulasan Terverifikasi ({kost.reviews.length})
                  </h3>
                  <span className="text-xs font-medium text-slate-500">
                    Hanya penyewa sah oleh pemilik
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {kost.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-800">{rev.author}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            <ShieldCheck className="h-3 w-3" />
                            Verified Tenant
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating} • Hening {rev.quietness}/5 • Bersih {rev.cleanliness}/5 •
                          Keamanan {rev.security || 5}/5 • Respon {rev.ownerResponse || 5}/5
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {rev.comment}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">{rev.date}</p>
                    </div>
                  ))}
                </div>

                {isVerifiedForThisKost ? (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4"
                  >
                    <p className="text-xs font-bold text-emerald-900">
                      Akunmu telah disahkan pemilik! Tulis ulasan jujurmu:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
                      <label>
                        Umum
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={reviewRating}
                          onChange={(e) => setReviewRating(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        Keheningan
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={reviewQuietness}
                          onChange={(e) => setReviewQuietness(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        Kebersihan
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={reviewCleanliness}
                          onChange={(e) => setReviewCleanliness(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        Keamanan
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={reviewSecurity}
                          onChange={(e) => setReviewSecurity(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1"
                        />
                      </label>
                      <label>
                        Respon Pemilik
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={reviewOwnerResponse}
                          onChange={(e) => setReviewOwnerResponse(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1"
                        />
                      </label>
                    </div>
                    <textarea
                      rows="2"
                      placeholder="Bagikan pengalaman tinggalmu di kost ini..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Kirim Ulasan Terverifikasi
                    </button>
                  </form>
                ) : (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-xs text-slate-600">
                    <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>
                      Untuk mencegah ulasan palsu, hanya penyewa yang statusnya disahkan oleh
                      pemilik di Dashboard yang dapat menulis ulasan.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Kolom Kanan: Favorit/Bandingkan, Kalkulator Biaya, WhatsApp, & Survey */}
          <div className="space-y-4 lg:col-span-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite?.(kost.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                  isFavorite
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-purple-200 bg-white text-slate-700 hover:bg-purple-50'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
                {isFavorite ? 'Tersimpan di Favorit' : 'Simpan Favorit'}
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare?.(kost.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                  isCompared
                    ? 'border-[#5B21B6] bg-purple-100 text-[#5B21B6]'
                    : 'border-purple-200 bg-white text-slate-700 hover:bg-purple-50'
                }`}
              >
                <GitCompare className="h-4 w-4" />
                {isCompared ? '✓ Dibandingkan' : 'Bandingkan'}
              </button>
            </div>

            <div className="rounded-2xl border border-purple-200/80 bg-white p-5">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-[#5B21B6]" />
                <h3 className="text-base font-bold text-slate-900">
                  Kalkulator Estimasi Biaya Total
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Transparansi biaya wajib &amp; opsional agar bebas biaya tersembunyi.
              </p>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-700">
                  <span>Sewa Pokok / bulan</span>
                  <span className="font-semibold">{formatRupiah(kost.baseRent)}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Perkiraan Listrik ({kost.powerWatt})</span>
                  <span className="font-semibold">
                    {kost.electricityEst === 0
                      ? 'Include (Rp 0)'
                      : formatRupiah(kost.electricityEst)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Biaya Air / bulan</span>
                  <span className="font-semibold">
                    {waterFee === 0 ? 'Include (Rp 0)' : formatRupiah(waterFee)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Kebersihan &amp; Sampah</span>
                  <span className="font-semibold">{formatRupiah(kost.cleaningFee)}</span>
                </div>

                <div className="flex items-center justify-between pt-1 text-slate-700">
                  <span>Elektronik Tambahan ({formatRupiah(kost.extraElectronicsFee)}/item)</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExtraElectronicsCount((c) => Math.max(0, c - 1))
                      }
                      className="h-6 w-6 rounded border border-slate-300 bg-white text-xs font-bold"
                    >
                      -
                    </button>
                    <span className="w-4 text-center text-xs font-bold">
                      {extraElectronicsCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExtraElectronicsCount((c) => c + 1)}
                      className="h-6 w-6 rounded border border-slate-300 bg-white text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between pt-1 text-slate-700">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeDeposit}
                      onChange={(e) => setIncludeDeposit(e.target.checked)}
                      className="h-4 w-4 accent-[#5B21B6]"
                    />
                    Deposit Awal (bulan ke-1)
                  </span>
                  <span className="font-semibold">{formatRupiah(kost.deposit)}</span>
                </label>

                <div className="mt-3 border-t border-slate-200 pt-3">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Estimasi Rutin Bulanan (bulan ke-2+)</span>
                    <span className="font-bold text-slate-700">
                      {formatRupiah(monthlyRecurring)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      Total Estimasi Masuk
                    </span>
                    <span className="text-xl font-extrabold text-[#EA580C]">
                      {formatRupiah(firstMonthTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-4">
                <p className="text-xs font-bold text-slate-700">
                  Pilih Pertanyaan (Jawaban Instan &amp; Kirim ke WA):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {waTopics.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        setSelectedWaTopic(topic.id);
                        setInstantAnswer(topic.autoReply);
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                        selectedWaTopic === topic.id
                          ? 'border-[#5B21B6] bg-purple-50 text-[#5B21B6]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>

                {instantAnswer && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                    <span className="font-bold">Jawaban Otomatis: </span>
                    {instantAnswer}
                  </div>
                )}

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-5 w-5" />
                  Tanya / Bayar Langsung via Chat WA
                </a>
                <p className="text-center text-[11px] font-medium text-slate-500">
                  Pembayaran sewa/DP dilakukan langsung via chat dengan pemilik, bukan di website.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSurveySubmit}
              className="rounded-2xl border border-purple-200/80 bg-white p-5"
            >
              <h3 className="text-base font-bold text-slate-900">
                Ajukan Jadwal Survey Onsite (Gratis)
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Bebas biaya transaksi di sistem. Pembayaran sewa hanya dilakukan langsung
                saat cocok di lokasi.
              </p>

              {isRoomFull ? (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-100 p-4 text-center">
                  <Lock className="mx-auto h-6 w-6 text-slate-400" />
                  <p className="mt-2 text-sm font-bold text-slate-700">Kamar Penuh</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Saat ini tidak ada kamar kosong tersedia di {kost.name}. Pengajuan
                    jadwal survey dinonaktifkan sementara.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="mt-3 w-full cursor-not-allowed rounded-xl bg-slate-300 px-4 py-2.5 text-xs font-bold text-slate-600"
                  >
                    Kamar Penuh — Tidak Dapat Survey
                  </button>
                </div>
              ) : !user ? (
                <div className="mt-4 rounded-xl border border-purple-200 bg-purple-50/70 p-4 text-center">
                  <Lock className="mx-auto h-6 w-6 text-[#5B21B6]" />
                  <p className="mt-2 text-xs font-semibold text-slate-700">
                    Masuk atau buat akun terlebih dahulu agar jadwal surveymu tercatat dan
                    bisa dipantau di menu <strong>Survey Saya</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenAuth?.()}
                    className="mt-3 w-full rounded-xl bg-[#5B21B6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#4C1D95]"
                  >
                    Masuk / Daftar untuk Ajukan Survey
                  </button>
                </div>
              ) : surveySent ? (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
                  Pengajuan survey terkirim ke Dashboard Pemilik! Pantau status persetujuan
                  di menu <strong>Survey Saya</strong>.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Budi Santoso"
                      value={surveyName}
                      onChange={(e) => setSurveyName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                        <Calendar className="h-3.5 w-3.5" />
                        Tanggal Survey
                      </label>
                      <input
                        type="date"
                        required
                        value={surveyDate}
                        onChange={(e) => setSurveyDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                        <Clock className="h-3.5 w-3.5" />
                        Jam
                      </label>
                      <input
                        type="time"
                        required
                        value={surveyTime}
                        onChange={(e) => setSurveyTime(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700">
                      Catatan (opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Misal: Ingin cek area parkir & dapur"
                      value={surveyNotes}
                      onChange={(e) => setSurveyNotes(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#5B21B6] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#4C1D95]"
                  >
                    Ajukan Jadwal Survey
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
