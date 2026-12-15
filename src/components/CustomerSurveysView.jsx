import { CalendarClock, CheckCircle2, Clock, XCircle, Ban } from 'lucide-react';

export default function CustomerSurveysView({ surveys, user, onCancelSurvey, onGoExplore }) {
  const visibleSurveys = user
    ? surveys.filter(
        (s) =>
          s.applicantEmail === user.email ||
          s.applicantName.toLowerCase() === user.name.toLowerCase()
      )
    : surveys;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h2 className="text-2xl font-extrabold text-[#5B21B6]">
          Status Pengajuan Survey Onsite Saya
        </h2>
        <p className="text-sm text-slate-600">
          Pantau konfirmasi jadwal survey dari pemilik kost (100% gratis tanpa transaksi
          pembayaran di sistem).
        </p>
      </div>

      {visibleSurveys.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <CalendarClock className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-bold text-[#5B21B6]">
            Belum ada pengajuan jadwal survey.
          </p>
          <button
            onClick={onGoExplore}
            className="mt-4 rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white"
          >
            Cari Kost Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleSurveys.map((srv) => (
            <div
              key={srv.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">{srv.kostName}</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Pemohon: <strong>{srv.applicantName}</strong> • Jadwal:{' '}
                  <strong>
                    {srv.date} pukul {srv.time} WIB
                  </strong>
                </p>
                {srv.notes && (
                  <p className="mt-1 text-xs text-slate-400">Catatan: {srv.notes}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {srv.status === 'Disetujui' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    Disetujui Pemilik
                  </span>
                )}
                {srv.status === 'Menunggu' && (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-bold text-amber-800">
                      <Clock className="h-4 w-4" />
                      Menunggu Konfirmasi
                    </span>
                    <button
                      onClick={() => onCancelSurvey(srv.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Batalkan
                    </button>
                  </>
                )}
                {srv.status === 'Ditolak' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1.5 text-xs font-bold text-rose-700">
                    <XCircle className="h-4 w-4" />
                    Jadwal Ditolak
                  </span>
                )}
                {srv.status === 'Dibatalkan' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-600">
                    <Ban className="h-4 w-4" />
                    Dibatalkan
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
