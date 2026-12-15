import { useMemo, useState } from 'react';
import { X, Sparkles, CheckCircle2, ArrowRight, MapPin } from 'lucide-react';
import { LIFESTYLE_FILTERS, formatRupiah } from '../data/mockKosts';

export default function LifestyleMatcherModal({
  open,
  onClose,
  kosts,
  onSelectDetail,
}) {
  const [maxBudget, setMaxBudget] = useState(1500000);
  const [gender, setGender] = useState('Semua');
  const [prefs, setPrefs] = useState({
    petFriendly: false,
    bebasJamMalam: true,
    lingkunganHening: true,
    dapurBersama: true,
    parkirMobilMotor: false,
    listrikInclude: false,
  });

  const bestMatch = useMemo(() => {
    const readyKosts = kosts.filter((k) => k.status === 'READY');
    const pool = readyKosts.length > 0 ? readyKosts : kosts;

    const scored = pool.map((kost) => {
      let score = 0;
      let totalChecks = 2; // budget + gender
      const reasons = [];

      if (kost.baseRent <= maxBudget) {
        score += 1;
        reasons.push('Harga sesuai anggaran bulanan');
      }
      if (gender === 'Semua' || kost.gender === gender) {
        score += 1;
        reasons.push(`Kategori ${kost.gender} sesuai`);
      }

      const activePrefKeys = Object.entries(prefs)
        .filter(([, v]) => v)
        .map(([k]) => k);

      for (const key of activePrefKeys) {
        totalChecks += 1;
        if (kost.lifestyle?.[key]) {
          score += 1;
          const label = LIFESTYLE_FILTERS.find((f) => f.id === key)?.label || key;
          reasons.push(`Mendukung ${label}`);
        }
      }

      const percent = Math.round((score / Math.max(1, totalChecks)) * 100);
      return { kost, percent, reasons };
    });

    scored.sort((a, b) => b.percent - a.percent);
    return scored[0] || null;
  }, [kosts, maxBudget, gender, prefs]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#5B21B6]" />
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Temukan Kost Berdasarkan Gaya Hidupmu
              </h2>
              <p className="text-xs text-slate-500">
                Atur preferensimu untuk menghitung skor kecocokan kost READY terbaik.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Kiri: Preferensi & Toggle Switches */}
          <div className="space-y-4 lg:col-span-6">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Anggaran Sewa Maksimal / bln</span>
                <span className="text-[#5B21B6]">{formatRupiah(maxBudget)}</span>
              </div>
              <input
                type="range"
                min="700000"
                max="2000000"
                step="50000"
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="mt-2 w-full accent-[#5B21B6]"
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-slate-700">Jenis Kost</p>
              <div className="grid grid-cols-4 gap-2">
                {['Semua', 'Putra', 'Putri', 'Campur'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`rounded-xl border py-1.5 text-xs font-bold transition ${
                      gender === g
                        ? 'border-[#5B21B6] bg-[#5B21B6] text-white'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">Preferensi Gaya Hidup</p>
              {LIFESTYLE_FILTERS.map((f) => {
                const active = Boolean(prefs[f.id]);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() =>
                      setPrefs((prev) => ({ ...prev, [f.id]: !prev[f.id] }))
                    }
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <span>{f.label}</span>
                    <span
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                        active ? 'bg-[#5B21B6]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                          active ? 'translate-x-4.5' : 'translate-x-1'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kanan: Skor Kecocokan */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-orange-200/70 bg-gradient-to-b from-[#FFF7ED] to-white p-5 lg:col-span-6">
            {bestMatch ? (
              <>
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-8 border-emerald-500 bg-white shadow-sm">
                  <span className="text-2xl font-extrabold text-slate-900">
                    {bestMatch.percent}%
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600">Cocok</span>
                </div>

                <div className="mt-4 w-full rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={bestMatch.kost.image}
                      alt={bestMatch.kost.name}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-slate-900">
                        {bestMatch.kost.name}
                      </p>
                      <p className="text-xs font-bold text-[#5B21B6]">
                        {formatRupiah(bestMatch.kost.baseRent)} / bulan
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {bestMatch.kost.area}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 w-full space-y-1.5">
                  <p className="text-xs font-bold text-slate-700">Alasan Rekomendasi:</p>
                  {bestMatch.reasons.slice(0, 4).map((r) => (
                    <p
                      key={r}
                      className="flex items-center gap-1.5 text-xs text-slate-600"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      {r}
                    </p>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectDetail(bestMatch.kost);
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5B21B6] py-2.5 text-xs font-bold text-white transition hover:bg-[#4C1D95]"
                >
                  Lihat Detail Kost Ini
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            ) : (
              <p className="text-sm text-slate-500">Belum ada data kost tersedia.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
