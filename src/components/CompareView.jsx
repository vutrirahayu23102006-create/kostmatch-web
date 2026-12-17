import { Check, X, MessageCircle, GitCompare, Trash2 } from 'lucide-react';
import { LIFESTYLE_FILTERS, formatRupiah, normalizeWhatsAppNumber } from '../data/mockKosts';

export default function CompareView({
  comparedKosts,
  onRemoveCompare,
  onSelectDetail,
  onGoExplore,
}) {
  if (comparedKosts.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <GitCompare className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-4 text-xl font-bold text-[#5B21B6]">
          Belum Ada Kost untuk Dibandingkan
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Pilih 2 hingga 3 kost dari halaman pencarian menggunakan tombol{' '}
          <span className="font-semibold text-emerald-600">+ Bandingkan</span> untuk melihat
          perbandingan berdampingan.
        </p>
        <button
          onClick={onGoExplore}
          className="mt-6 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95]"
        >
          Cari Kost Sekarang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-[#5B21B6] sm:text-2xl">
            Komparasi Kost Berdampingan ({comparedKosts.length}/3)
          </h2>
          <p className="text-xs text-slate-600 sm:text-sm">
            Bandingkan estimasi biaya total, aturan gaya hidup, dan ketersediaan kamar
            dalam satu layar.
          </p>
        </div>
      </div>

      {/* Tampilan HP: Kartu Berdampingan langsung (2 kost muat sejajar, geser jika 3) */}
      <div className="flex w-full touch-pan-x snap-x snap-mandatory gap-2.5 overflow-x-auto pb-2 md:hidden">
        {comparedKosts.map((kost) => {
          const total =
            kost.baseRent +
            kost.electricityEst +
            (kost.waterFee || 0) +
            kost.cleaningFee;
          return (
            <div
              key={kost.id}
              className="flex w-[48%] min-w-[162px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-purple-200/80 bg-white shadow-sm"
            >
              <div className="relative h-24 bg-slate-100">
                <img
                  src={kost.image}
                  alt={kost.name}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
                    kost.status === 'READY' ? 'bg-emerald-500' : 'bg-slate-600'
                  }`}
                >
                  {kost.status}
                </span>
                <button
                  onClick={() => onRemoveCompare(kost.id)}
                  title="Hapus"
                  className="absolute top-2 right-2 rounded-full bg-slate-900/65 p-1 text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-2.5 text-xs">
                <h3 className="line-clamp-1 text-sm font-extrabold text-slate-900">
                  {kost.name}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500">
                  {kost.area}
                </p>

                <div className="mt-2.5 space-y-1.5 rounded-xl bg-purple-50/70 p-2">
                  <div>
                    <p className="text-[10px] text-slate-500">Sewa Pokok</p>
                    <p className="font-bold text-[#5B21B6]">
                      {formatRupiah(kost.baseRent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Est. Total / bln</p>
                    <p className="font-extrabold text-emerald-700">
                      {formatRupiah(total)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Deposit Awal</p>
                    <p className="font-semibold text-slate-700">
                      {formatRupiah(kost.deposit)}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 space-y-1 border-t border-slate-100 pt-2">
                  {LIFESTYLE_FILTERS.map((filter) => {
                    const ok = kost.lifestyle[filter.id];
                    return (
                      <div
                        key={filter.id}
                        className="flex items-center justify-between gap-1 text-[10px]"
                      >
                        <span className="truncate text-slate-600">{filter.label}</span>
                        {ok ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        ) : (
                          <X className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-auto space-y-1.5 pt-3">
                  <button
                    onClick={() => onSelectDetail(kost)}
                    className="w-full rounded-xl bg-[#5B21B6] py-2 text-[11px] font-bold text-white"
                  >
                    Detail &amp; Survey
                  </button>
                  <a
                    href={`https://wa.me/${normalizeWhatsAppNumber(kost.whatsapp)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-1 rounded-xl bg-[#25D366] py-2 text-[11px] font-bold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabel untuk Tablet & Desktop */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-[#5B21B6] text-white">
              <th className="w-52 p-4 font-bold">Kriteria Perbandingan</th>
              {comparedKosts.map((kost) => (
                <th key={kost.id} className="p-4 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-base font-bold">{kost.name}</p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          kost.status === 'READY'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-600 text-slate-200'
                        }`}
                      >
                        {kost.status}
                      </span>
                    </div>
                    <button
                      onClick={() => onRemoveCompare(kost.id)}
                      title="Hapus dari perbandingan"
                      className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="p-4 font-semibold text-slate-700">Foto & Lokasi</td>
              {comparedKosts.map((kost) => (
                <td key={kost.id} className="p-4">
                  <img
                    src={kost.image}
                    alt={kost.name}
                    className="h-28 w-full rounded-xl object-cover"
                  />
                  <p className="mt-2 text-xs text-slate-500">{kost.area}</p>
                </td>
              ))}
            </tr>

            <tr className="bg-slate-50/70">
              <td className="p-4 font-semibold text-slate-700">Sewa Pokok / bln</td>
              {comparedKosts.map((kost) => (
                <td key={kost.id} className="p-4 font-bold text-[#5B21B6]">
                  {formatRupiah(kost.baseRent)}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-4 font-semibold text-slate-700">
                Estimasi Total Bulanan
                <span className="block text-[11px] font-normal text-slate-400">
                  (Sewa + Listrik + Air + Kebersihan)
                </span>
              </td>
              {comparedKosts.map((kost) => {
                const total =
                  kost.baseRent +
                  kost.electricityEst +
                  (kost.waterFee || 0) +
                  kost.cleaningFee;
                return (
                  <td key={kost.id} className="p-4 font-extrabold text-emerald-600">
                    {formatRupiah(total)}
                  </td>
                );
              })}
            </tr>

            <tr className="bg-slate-50/70">
              <td className="p-4 font-semibold text-slate-700">Deposit Awal</td>
              {comparedKosts.map((kost) => (
                <td key={kost.id} className="p-4 text-slate-700">
                  {formatRupiah(kost.deposit)}
                </td>
              ))}
            </tr>

            {LIFESTYLE_FILTERS.map((filter) => (
              <tr key={filter.id}>
                <td className="p-4 font-medium text-slate-700">{filter.label}</td>
                {comparedKosts.map((kost) => {
                  const ok = kost.lifestyle[filter.id];
                  return (
                    <td key={kost.id} className="p-4">
                      {ok ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          <Check className="h-3.5 w-3.5" /> Ya
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600">
                          <X className="h-3.5 w-3.5" /> Tidak
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}

            <tr className="bg-slate-50/70">
              <td className="p-4 font-semibold text-slate-700">Aksi Cepat</td>
              {comparedKosts.map((kost) => (
                <td key={kost.id} className="p-4">
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => onSelectDetail(kost)}
                      className="rounded-xl bg-[#5B21B6] px-3 py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
                    >
                      Detail & Ajukan Survey
                    </button>
                    <a
                      href={`https://wa.me/${normalizeWhatsAppNumber(kost.whatsapp)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-bold text-white hover:bg-[#1ebe5d]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp Pemilik
                    </a>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
