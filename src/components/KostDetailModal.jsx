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
} from 'lucide-react';
import { formatRupiah, normalizeWhatsAppNumber } from '../data/mockKosts';

export default function KostDetailModal({
  kost,
  onClose,
  onSubmitSurvey,
  verifiedTenants,
  onSubmitReview,
  user,
}) {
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

  // SKPL-F03: Kalkulator Estimasi Biaya Total (sewa + listrik + air + kebersihan + elektronik + deposit)
  const waterFee = kost.waterFee || 0;
  const extraElecTotal = extraElectronicsCount * kost.extraElectronicsFee;
  const monthlyRecurring =
    kost.baseRent + kost.electricityEst + waterFee + kost.cleaningFee + extraElecTotal;
  const firstMonthTotal = monthlyRecurring + (includeDeposit ? kost.deposit : 0);

  // SKPL-F05: Link WhatsApp otomatis (08xx -> 628xx) + Pilihan Pertanyaan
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
    if (!surveyName.trim()) return;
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
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        {/* Header Sticky */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-extrabold text-[#5B21B6]">{kost.name}</h2>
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
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-emerald-600" />
              <span>{kost.area} • Pemilik: {kost.ownerName}</span>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${kost.name} ${kost.area}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#5B21B6] hover:underline"
              >
                (Lihat di Google Maps)
              </a>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-12">
          {/* Kolom Kiri */}
          <div className="space-y-6 lg:col-span-7">
            <img
              src={kost.image}
              alt={kost.name}
              className="h-64 w-full rounded-2xl object-cover"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-[#5B21B6]">Fasilitas Utama</h3>
                <ul className="mt-2.5 space-y-1.5">
                  {kost.facilities.map((fac) => (
                    <li key={fac} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      {fac}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-[#5B21B6]">Aturan Gaya Hidup</h3>
                <ul className="mt-2.5 space-y-1.5">
                  {kost.rules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5B21B6]" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* SKPL-F09: Ulasan Terverifikasi */}
            <div className="rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-bold text-[#5B21B6]">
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
          </div>

          {/* Kolom Kanan: Kalkulator Biaya, WhatsApp CTA, & Form Survey */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-[#5B21B6]" />
                <h3 className="text-base font-bold text-[#5B21B6]">
                  Kalkulator Estimasi Biaya Total
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Transparansi biaya wajib & opsional agar bebas biaya tersembunyi.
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
                  <span>Kebersihan & Sampah</span>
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
                      className="h-4 w-4 accent-emerald-600"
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
                    <span className="text-sm font-bold text-[#5B21B6]">
                      Total Estimasi Masuk
                    </span>
                    <span className="text-xl font-extrabold text-emerald-600">
                      {formatRupiah(firstMonthTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pilihan Pertanyaan Cepat + Jawaban Otomatis + CTA WhatsApp */}
              <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-4">
                <p className="text-xs font-bold text-slate-700">
                  Pilih Pertanyaan (Jawaban Instan & Kirim ke WA):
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
                          ? 'border-[#5B21B6] bg-orange-50 text-[#5B21B6]'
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
                  Kirim Pertanyaan via WhatsApp
                </a>
              </div>
            </div>

            <form
              onSubmit={handleSurveySubmit}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <h3 className="text-base font-bold text-[#5B21B6]">
                Ajukan Jadwal Survey Onsite (Gratis)
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Bebas biaya transaksi di sistem. Pembayaran sewa hanya dilakukan langsung
                saat cocok di lokasi.
              </p>

              {surveySent ? (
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
