import { CalendarClock, CheckCircle2, Clock, XCircle, Ban, Printer, LogIn } from 'lucide-react';

export default function CustomerSurveysView({
  surveys,
  user,
  onCancelSurvey,
  onOpenAuth,
  onGoExplore,
}) {
  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-purple-200/80 bg-white p-8 text-center shadow-sm sm:p-10">
        <CalendarClock className="mx-auto h-12 w-12 text-[#5B21B6]" />
        <h2 className="mt-4 text-xl font-extrabold text-slate-900">
          Masuk untuk Melihat Jadwal Survey Saya
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Jadwal survey bersifat pribadi. Silakan masuk atau buat akun terlebih dahulu
          untuk mengajukan dan memantau status survey kostmu.
        </p>
        <button
          type="button"
          onClick={() => onOpenAuth?.('login')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95]"
        >
          <LogIn className="h-4 w-4" />
          Masuk / Daftar Sekarang
        </button>
      </div>
    );
  }

  const visibleSurveys = surveys.filter(
    (s) =>
      s.applicantEmail === user.email ||
      s.applicantName.toLowerCase() === user.name.toLowerCase()
  );

  function handlePrintReceipt(srv) {
    const win = window.open('', '_blank', 'width=640,height=600');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Bukti Jadwal Survey - ${srv.kostName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; }
            .card { border: 2px solid #5B21B6; border-radius: 16px; padding: 24px; }
            .badge { display: inline-block; background: #d1fae5; color: #065f46; padding: 4px 12px; border-radius: 999px; font-weight: bold; font-size: 12px; }
            h1 { color: #5B21B6; margin-bottom: 4px; }
            table { width: 100%; margin-top: 16px; border-collapse: collapse; }
            td { padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
            .note { margin-top: 16px; font-size: 12px; color: #475569; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>KostMatch — Bukti Jadwal Survey Onsite</h1>
            <span class="badge">STATUS: DISETUJUI PEMILIK</span>
            <table>
              <tr><td><strong>Nama Kost</strong></td><td>${srv.kostName}</td></tr>
              <tr><td><strong>Calon Penghuni</strong></td><td>${srv.applicantName}</td></tr>
              <tr><td><strong>Tanggal & Jam</strong></td><td>${srv.date} pukul ${srv.time} WIB</td></tr>
              <tr><td><strong>Catatan</strong></td><td>${srv.notes || '-'}</td></tr>
              <tr><td><strong>Biaya Survey</strong></td><td>Rp 0 (Gratis / Non-Finansial)</td></tr>
            </table>
            <p class="note">Tunjukkan bukti ini saat tiba di lokasi kost. Pembayaran sewa/DP dilakukan langsung ke pemilik hanya jika kamar sudah cocok.</p>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  }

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
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      Disetujui Pemilik
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePrintReceipt(srv)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B21B6] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Cetak Bukti
                    </button>
                  </div>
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
