import {
  Building2,
  ShieldCheck,
  MapPin,
  MessageCircle,
  Eye,
  LayoutDashboard,
  LogIn,
  CalendarClock,
} from 'lucide-react';
import { formatRupiah, normalizeWhatsAppNumber } from '../data/mockKosts';

export default function MyKostView({
  user,
  kosts,
  surveys,
  verifiedTenants,
  onSelectDetail,
  onOpenOwnerDashboard,
  onOpenAuth,
  onGoExplore,
}) {
  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-purple-200/80 bg-white p-8 text-center shadow-sm sm:p-10">
        <Building2 className="mx-auto h-12 w-12 text-[#5B21B6]" />
        <h2 className="mt-4 text-xl font-extrabold text-slate-900">
          Masuk untuk Melihat Kost Saya
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Jika kamu <strong>Penyewa</strong>, halaman ini menampilkan kost tempatmu
          tinggal (yang sudah disahkan pemilik) &amp; kost yang sedang kamu survey. Jika
          kamu <strong>Pemilik Kost</strong>, halaman ini menampilkan daftar properti
          kost milikmu.
        </p>
        <button
          type="button"
          onClick={() => onOpenAuth('login')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95]"
        >
          <LogIn className="h-4 w-4" />
          Masuk / Daftar Sekarang
        </button>
      </div>
    );
  }

  // Tampilan untuk Pemilik Kost
  if (user.role === 'owner') {
    const ownedKosts = kosts.filter((k) => !k.ownerId || k.ownerId === user.id);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#5B21B6]">
              Kost Saya ({ownedKosts.length} Properti)
            </h2>
            <p className="text-sm text-slate-600">
              Daftar rumah kost yang terdaftar di bawah akun pemilik{' '}
              <strong>{user.name}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOwnerDashboard}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
          >
            <LayoutDashboard className="h-4 w-4" />
            Kelola di Dashboard Pemilik
          </button>
        </div>

        {ownedKosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-purple-300 bg-white p-8 text-center shadow-xs sm:p-10">
            <Building2 className="mx-auto h-12 w-12 text-[#5B21B6]" />
            <h3 className="mt-3 text-base font-extrabold text-slate-900">
              Kamu belum meng-upload properti kost
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Klik tombol di bawah untuk membuka Dashboard Pemilik dan mulai
              menambahkan data serta foto kost pertamamu.
            </p>
            <button
              type="button"
              onClick={onOpenOwnerDashboard}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95]"
            >
              <LayoutDashboard className="h-4 w-4" />
              + Upload Kost Pertama Saya
            </button>
          </div>
        ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ownedKosts.map((k) => (
            <div
              key={k.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-purple-200/80 bg-white shadow-xs"
            >
              <div className="relative h-40 bg-slate-100">
                <img
                  src={k.image}
                  alt={k.name}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold text-white ${
                    k.status === 'READY' ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  {k.status} • {k.availableRooms}/{k.totalRooms} Kamar
                </span>
                <span
                  className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    k.partnerVerified === false
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-white/90 text-emerald-700'
                  }`}
                >
                  {k.partnerVerified === false ? 'Belum Validasi' : '✓ Tervalidasi'}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-base font-extrabold text-slate-900">{k.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5B21B6]" />
                  <span className="truncate">{k.area}</span>
                </p>
                <p className="mt-3 text-base font-extrabold text-[#EA580C]">
                  {formatRupiah(k.baseRent)} <span className="text-xs font-normal text-slate-400">/ bulan</span>
                </p>
                <div className="mt-4 flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectDetail(k)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#5B21B6] py-2 text-xs font-bold text-[#5B21B6] hover:bg-purple-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={onOpenOwnerDashboard}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#5B21B6] py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
                  >
                    Kelola
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    );
  }

  // Tampilan untuk Customer / Penyewa
  const activeRentedKosts = kosts.filter(
    (k) => Boolean(verifiedTenants[`${k.id}:${user.name}`])
  );
  const mySurveyKostIds = new Set(
    surveys
      .filter(
        (s) =>
          s.status !== 'Dibatalkan' &&
          (s.applicantEmail === user.email ||
            s.applicantName.toLowerCase() === user.name.toLowerCase())
      )
      .map((s) => s.kostId)
  );
  const surveyedKosts = kosts.filter(
    (k) => mySurveyKostIds.has(k.id) && !verifiedTenants[`${k.id}:${user.name}`]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#5B21B6]">Kost Saya</h2>
        <p className="text-sm text-slate-600">
          Kost yang sudah kamu tempati (disahkan pemilik) dan daftar kost yang sedang
          kamu ajukan survey.
        </p>
      </div>

      {/* Kost Aktif Ditempati */}
      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          Kost Aktif Saya ({activeRentedKosts.length})
        </h3>

        {activeRentedKosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-purple-200 bg-white p-6 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Kamu belum memiliki kost aktif yang disahkan pemilik.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Setelah kamu cocok dan menyewa kost, minta pemilik mengesahkan namamu (
              <strong>{user.name}</strong>) di Dashboard Pemilik agar muncul di sini.
            </p>
            <button
              type="button"
              onClick={onGoExplore}
              className="mt-4 rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white"
            >
              Cari Kost Sekarang
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {activeRentedKosts.map((k) => {
              const monthlyTotal =
                k.baseRent + k.electricityEst + (k.waterFee || 0) + k.cleaningFee;
              return (
                <div
                  key={k.id}
                  className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm"
                >
                  <div className="relative h-40">
                    <img
                      src={k.image}
                      alt={k.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Penghuni Sah
                    </span>
                  </div>
                  <div className="p-4">
                    <h4 className="text-lg font-extrabold text-slate-900">{k.name}</h4>
                    <p className="mt-0.5 text-xs text-slate-500">{k.area}</p>
                    <p className="mt-2 text-xs text-slate-600">
                      Est. Biaya Bulanan:{' '}
                      <strong className="text-[#EA580C]">
                        {formatRupiah(monthlyTotal)}
                      </strong>
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectDetail(k)}
                        className="flex-1 rounded-xl bg-[#5B21B6] px-3 py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
                      >
                        Detail &amp; Tulis Ulasan
                      </button>
                      <a
                        href={`https://wa.me/${normalizeWhatsAppNumber(k.whatsapp)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-bold text-white hover:bg-[#1ebe5d]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Chat Pemilik
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Kost dalam Proses Survey */}
      {surveyedKosts.length > 0 && (
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarClock className="h-5 w-5 text-[#5B21B6]" />
            Kost yang Sedang Disurvey ({surveyedKosts.length})
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {surveyedKosts.map((k) => (
              <div
                key={k.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-purple-200/80 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={k.image}
                    alt={k.name}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{k.name}</p>
                    <p className="truncate text-xs text-slate-500">{k.area}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDetail(k)}
                  className="shrink-0 rounded-xl bg-purple-100 px-3 py-1.5 text-xs font-bold text-[#5B21B6]"
                >
                  Detail
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
