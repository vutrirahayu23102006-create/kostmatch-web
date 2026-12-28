import { useState } from 'react';
import { MapPin, Navigation, Maximize2, X, ExternalLink, ArrowRight } from 'lucide-react';
import { ACEH_BOUNDS, CAMPUS_CENTER, formatRupiah, isWithinAceh } from '../data/mockKosts';

const PIN_POSITIONS = [
  { top: '34%', left: '26%' },
  { top: '56%', left: '48%' },
  { top: '28%', left: '68%' },
  { top: '65%', left: '78%' },
  { top: '44%', left: '16%' },
  { top: '22%', left: '44%' },
];

export default function KostMapSection({ kosts, onSelectDetail, fullPage = false }) {
  const [selectedPinId, setSelectedPinId] = useState(kosts[0]?.id || null);
  const [fullMapOpen, setFullMapOpen] = useState(false);
  const [mapSearch, setMapSearch] = useState('');
  const [mapScope, setMapScope] = useState('pin'); // pin | aceh

  const filteredMapKosts = kosts.filter(
    (k) =>
      !mapSearch.trim() ||
      k.name.toLowerCase().includes(mapSearch.toLowerCase()) ||
      k.area.toLowerCase().includes(mapSearch.toLowerCase())
  );

  const activeKost =
    filteredMapKosts.find((k) => k.id === selectedPinId) ||
    filteredMapKosts[0] ||
    kosts[0];

  function getGoogleMapsUrl(kost) {
    if (kost.lat && kost.lng) {
      return `https://www.google.com/maps/search/?api=1&query=${kost.lat},${kost.lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${kost.name} ${kost.area}`
    )}`;
  }

  function getOsmEmbedUrl(kost) {
    const rawLat = Number(kost?.lat);
    const rawLng = Number(kost?.lng);
    const lat = isWithinAceh(rawLat, rawLng) ? rawLat : CAMPUS_CENTER.lat;
    const lng = isWithinAceh(rawLat, rawLng) ? rawLng : CAMPUS_CENTER.lng;
    if (mapScope === 'aceh') {
      const acehBbox = `${ACEH_BOUNDS.minLng}%2C${ACEH_BOUNDS.minLat}%2C${ACEH_BOUNDS.maxLng}%2C${ACEH_BOUNDS.maxLat}`;
      return `https://www.openstreetmap.org/export/embed.html?bbox=${acehBbox}&layer=mapnik&marker=${lat}%2C${lng}`;
    }
    const delta = 0.008;
    const bbox = `${(lng - delta).toFixed(4)}%2C${(lat - delta).toFixed(4)}%2C${(lng + delta).toFixed(4)}%2C${(lat + delta).toFixed(4)}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
  }

  if (fullPage) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#5B21B6]">
              Jelajahi Kost di Peta (Provinsi Aceh)
            </h2>
            <p className="text-sm text-slate-600">
              Cakupan khusus wilayah Provinsi Aceh. Pilih kost di daftar untuk memusatkan pin
              OpenStreetMap atau cek rute di Google Maps.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-purple-200 bg-white p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMapScope('pin')}
              className={`rounded-lg px-3 py-1.5 transition ${
                mapScope === 'pin' ? 'bg-[#5B21B6] text-white' : 'text-slate-600 hover:bg-purple-50'
              }`}
            >
              Fokus Pin Kost
            </button>
            <button
              type="button"
              onClick={() => setMapScope('aceh')}
              className={`rounded-lg px-3 py-1.5 transition ${
                mapScope === 'aceh' ? 'bg-[#5B21B6] text-white' : 'text-slate-600 hover:bg-purple-50'
              }`}
            >
              Peta 1 Provinsi Aceh
            </button>
          </div>
        </div>

        <div className="grid w-full overflow-hidden rounded-3xl border border-purple-200/80 bg-white shadow-sm lg:grid-cols-12">
          <div className="order-2 min-w-0 space-y-3 border-t border-slate-200 p-3.5 sm:p-4 lg:order-1 lg:col-span-4 lg:border-t-0 lg:border-r">
            <input
              type="text"
              placeholder="Cari nama atau lokasi kost..."
              value={mapSearch}
              onChange={(e) => setMapSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#5B21B6] focus:outline-none"
            />
            <div className="flex w-full touch-pan-x gap-2.5 overflow-x-auto pb-1 lg:block lg:max-h-[430px] lg:space-y-2.5 lg:overflow-y-auto lg:pr-1">
              {filteredMapKosts.map((k) => {
                const isFocused = activeKost?.id === k.id;
                return (
                  <div
                    key={k.id}
                    onClick={() => setSelectedPinId(k.id)}
                    className={`w-64 shrink-0 cursor-pointer rounded-2xl border p-3 transition lg:w-auto ${
                      isFocused
                        ? 'border-[#5B21B6] bg-purple-50/70'
                        : 'border-slate-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={k.image}
                        alt={k.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {k.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">{k.area}</p>
                        <p className="mt-0.5 text-xs font-extrabold text-[#5B21B6]">
                          {formatRupiah(k.baseRent)}/bln
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDetail(k);
                        }}
                        className="rounded-lg bg-[#5B21B6] px-3 py-1 text-[11px] font-bold text-white"
                      >
                        Lihat Detail
                      </button>
                      <a
                        href={getGoogleMapsUrl(k)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Google Maps
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative order-1 h-72 min-w-0 bg-slate-100 sm:h-80 lg:order-2 lg:col-span-8 lg:h-[520px]">
            <iframe
              key={activeKost?.id || 'full-map'}
              title="Peta Kost Interaktif"
              src={getOsmEmbedUrl(activeKost)}
              className="h-full w-full border-0"
              loading="lazy"
            />
            {activeKost && (
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white/95 p-2.5 shadow-lg backdrop-blur sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-80 sm:p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-slate-900">
                    {activeKost.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {formatRupiah(activeKost.baseRent)}/bln • {activeKost.area}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDetail(activeKost)}
                  className="shrink-0 rounded-xl bg-[#5B21B6] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Detail
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <section className="overflow-hidden rounded-3xl border border-purple-200/80 bg-gradient-to-r from-white via-[#FAF5FF] to-[#F3E8FF] shadow-sm">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="relative min-h-[200px] overflow-hidden bg-[#E9EEF5] lg:col-span-7">
            <svg
              viewBox="0 0 600 260"
              className="h-full w-full object-cover"
              preserveAspectRatio="none"
            >
              <rect width="600" height="260" fill="#eef2f6" />
              <path
                d="M0 70 Q180 95 360 65 T600 85"
                stroke="#ffffff"
                strokeWidth="14"
                fill="none"
              />
              <path
                d="M0 175 Q220 155 420 190 T600 170"
                stroke="#ffffff"
                strokeWidth="12"
                fill="none"
              />
              <path
                d="M150 0 Q170 130 140 260"
                stroke="#ffffff"
                strokeWidth="12"
                fill="none"
              />
              <path
                d="M390 0 Q370 130 410 260"
                stroke="#ffffff"
                strokeWidth="14"
                fill="none"
              />
              <rect x="210" y="95" width="95" height="55" rx="10" fill="#dcfce7" />
              <text
                x="257"
                y="126"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#166534"
              >
                Area Kampus
              </text>
            </svg>

            {kosts.slice(0, 6).map((kost, idx) => {
              const pos = PIN_POSITIONS[idx % PIN_POSITIONS.length];
              const isSelected = activeKost?.id === kost.id;
              return (
                <button
                  key={kost.id}
                  type="button"
                  onClick={() => setSelectedPinId(kost.id)}
                  style={{ top: pos.top, left: pos.left }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition ${
                    isSelected ? 'z-20 scale-115' : 'z-10 hover:scale-110'
                  }`}
                  title={kost.name}
                >
                  <div
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md ${
                      isSelected
                        ? 'bg-[#5B21B6] text-white ring-4 ring-orange-200'
                        : kost.status === 'READY'
                          ? 'bg-white text-slate-800 hover:bg-orange-50'
                          : 'bg-slate-600 text-white'
                    }`}
                  >
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="hidden sm:inline">
                      {formatRupiah(kost.baseRent).replace('Rp', '').trim()}
                    </span>
                  </div>
                </button>
              );
            })}

            {activeKost && (
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-2.5 shadow-lg backdrop-blur sm:left-auto sm:w-80">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={activeKost.image}
                    alt={activeKost.name}
                    className="h-11 w-11 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">
                      {activeKost.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {activeKost.area}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectDetail(activeKost)}
                  className="shrink-0 rounded-xl bg-[#5B21B6] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#4C1D95]"
                >
                  Detail
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center p-6 lg:col-span-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-[#5B21B6]">
                <Navigation className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Jelajahi Kost di Sekitarmu
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Klik pin di peta untuk melihat jarak ke kampus, atau buka peta penuh
                  (OpenStreetMap &amp; Google Maps) untuk cek rute lokasi nyata.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFullMapOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#4C1D95]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Lihat Peta Besar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {activeKost && (
                <a
                  href={getGoogleMapsUrl(activeKost)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#5B21B6]" />
                  Buka di Google Maps
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {fullMapOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#5B21B6]" />
                <h3 className="text-lg font-extrabold text-slate-900">
                  Peta Lokasi Kost Sekitar Kampus
                </h3>
              </div>
              <button
                onClick={() => setFullMapOpen(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid flex-1 overflow-hidden lg:grid-cols-12">
              <div className="h-72 bg-slate-100 lg:col-span-8 lg:h-[480px]">
                <iframe
                  key={activeKost?.id || 'default-map'}
                  title="Peta Kost Sekitar Kampus"
                  src={getOsmEmbedUrl(activeKost)}
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>

              <div className="space-y-2.5 overflow-y-auto border-t border-slate-200 p-4 lg:col-span-4 lg:border-t-0 lg:border-l">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Pilih Kost untuk Pusatkan Peta
                </p>
                {kosts.map((k) => {
                  const isFocused = activeKost?.id === k.id;
                  return (
                    <div
                      key={k.id}
                      onClick={() => setSelectedPinId(k.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition ${
                        isFocused
                          ? 'border-[#5B21B6] bg-orange-50/60'
                          : 'border-slate-200 hover:border-orange-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">{k.name}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            k.status === 'READY'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {k.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{k.area}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFullMapOpen(false);
                            onSelectDetail(k);
                          }}
                          className="rounded-lg bg-[#5B21B6] px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Lihat Detail
                        </button>
                        <a
                          href={getGoogleMapsUrl(k)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Google Maps
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
