import { useState } from 'react';
import { SlidersHorizontal, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { GENDER_OPTIONS, LIFESTYLE_FILTERS } from '../data/mockKosts';

const PRICE_RANGES = [
  { id: 'all', label: 'Semua Harga' },
  { id: 'under1m', label: '< Rp 1.000.000 / bln' },
  { id: '1m-1.5m', label: 'Rp 1.000.000 – 1.500.000' },
  { id: 'over1.5m', label: '> Rp 1.500.000 / bln' },
];

const DISTANCE_RANGES = [
  { id: 'all', label: 'Semua Jarak' },
  { id: '400', label: '< 400 meter dari Kampus' },
  { id: '700', label: '< 700 meter dari Kampus' },
  { id: '1500', label: '< 1,5 km dari Kampus' },
];

export default function FilterSidebar({
  selectedFilters,
  onToggleFilter,
  selectedGender,
  onSelectGender,
  priceRange,
  onSelectPriceRange,
  maxDistance,
  onSelectMaxDistance,
  onlyReady,
  onToggleReady,
  onReset,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCount =
    Object.values(selectedFilters).filter(Boolean).length +
    (selectedGender !== 'Semua' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (maxDistance !== 'all' ? 1 : 0) +
    (onlyReady ? 1 : 0);

  return (
    <aside className="w-full rounded-2xl border border-purple-200/80 bg-[#faf5ff]/90 p-4 shadow-xs backdrop-blur sm:p-5 lg:sticky lg:top-20">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex items-center gap-2 text-left lg:pointer-events-none"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#5B21B6]" />
          <h2 className="text-base font-bold text-slate-900">Filter Pencarian</h2>
          {activeCount > 0 && (
            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-[#5B21B6] lg:hidden">
              {activeCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle filter"
        >
          {mobileOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className={`mt-4 space-y-5 ${mobileOpen ? 'block' : 'hidden lg:block'}`}>
        {/* Ketersediaan Kamar */}
        <div>
          <p className="mb-2 text-xs font-bold text-slate-700">Ketersediaan Kamar</p>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-orange-300">
            <input
              type="checkbox"
              checked={onlyReady}
              onChange={onToggleReady}
              className="h-4 w-4 rounded accent-[#5B21B6]"
            />
            <span>Hanya Kamar Tersedia (READY)</span>
          </label>
        </div>

        {/* Kategori Kost */}
        <div>
          <p className="mb-2 text-xs font-bold text-slate-700">Kategori Kost</p>
          <div className="grid grid-cols-2 gap-2">
            {GENDER_OPTIONS.map((gender) => (
              <button
                key={gender}
                onClick={() => onSelectGender(gender)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedGender === gender
                    ? 'border-[#5B21B6] bg-[#5B21B6] text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {gender}
              </button>
            ))}
          </div>
        </div>

        {/* Rentang Harga */}
        <div>
          <p className="mb-2 text-xs font-bold text-slate-700">Rentang Harga</p>
          <select
            value={priceRange}
            onChange={(e) => onSelectPriceRange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#5B21B6] focus:outline-none"
          >
            {PRICE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* Jarak ke Kampus */}
        <div>
          <p className="mb-2 text-xs font-bold text-slate-700">Jarak ke Kampus</p>
          <select
            value={maxDistance}
            onChange={(e) => onSelectMaxDistance(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#5B21B6] focus:outline-none"
          >
            {DISTANCE_RANGES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        {/* Multi-Kriteria Gaya Hidup (SKPL-F02) */}
        <div>
          <p className="mb-2 text-xs font-bold text-slate-700">Preferensi Gaya Hidup</p>
          <div className="space-y-1.5">
            {LIFESTYLE_FILTERS.map((filter) => {
              const checked = Boolean(selectedFilters[filter.id]);
              return (
                <label
                  key={filter.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs transition ${
                    checked
                      ? 'bg-orange-50 font-semibold text-[#5B21B6]'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleFilter(filter.id)}
                    className="h-3.5 w-3.5 rounded accent-[#5B21B6]"
                  />
                  <span>{filter.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5B21B6] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#4C1D95]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {activeCount > 0 ? `Reset Filter (${activeCount})` : 'Filter Otomatis Aktif'}
        </button>
      </div>
    </aside>
  );
}
