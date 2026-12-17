import {
  MapPin,
  Star,
  Heart,
  ArrowRight,
  BadgeCheck,
  Check,
} from 'lucide-react';
import { LIFESTYLE_FILTERS, formatRupiah, getDistanceMetersFromCampus } from '../data/mockKosts';

export default function KostCard({
  kost,
  isCompared,
  isFavorite,
  onToggleCompare,
  onToggleFavorite,
  onSelectDetail,
  compact = false,
  className = '',
}) {
  const isReady = kost.status === 'READY';
  const distanceMeters = getDistanceMetersFromCampus(kost.lat, kost.lng);
  const avgRating =
    kost.reviews.length > 0
      ? (kost.reviews.reduce((acc, r) => acc + r.rating, 0) / kost.reviews.length).toFixed(1)
      : 'Baru';

  const activeLifestyleTags = LIFESTYLE_FILTERS.filter((f) => kost.lifestyle[f.id]);

  if (compact) {
    return (
      <article
        className={`animate-fade-up group flex h-full flex-col overflow-hidden rounded-2xl border border-purple-200/80 bg-[#faf5ff]/95 shadow-xs transition hover:border-purple-400 ${className}`}
      >
        <div className="relative h-28 overflow-hidden bg-slate-100">
          <img
            src={kost.image}
            alt={kost.name}
            className="h-full w-full object-cover"
          />
          <span
            className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
              isReady ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            {isReady ? 'Ready' : 'Filled'}
          </span>
          <button
            type="button"
            onClick={() => onToggleFavorite?.(kost.id)}
            title={isFavorite ? 'Hapus Favorit' : 'Simpan Favorit'}
            className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full shadow-xs ${
              isFavorite ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-600'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-white' : ''}`} />
          </button>
        </div>

        <div className="flex flex-1 flex-col p-2.5">
          <h3 className="line-clamp-1 text-xs font-extrabold text-slate-900">
            {kost.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500">{kost.area}</p>

          <p className="mt-1.5 text-xs font-extrabold text-[#EA580C]">
            {formatRupiah(kost.baseRent)}
            <span className="text-[10px] font-normal text-slate-400">/bln</span>
          </p>

          <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="font-bold text-slate-700">{avgRating}</span>
            <span className="ml-auto font-semibold text-emerald-700">
              {kost.availableRooms} kmr
            </span>
          </div>

          <div className="mt-auto flex gap-1.5 pt-2.5">
            <button
              onClick={() => onSelectDetail(kost)}
              className="flex-1 rounded-lg bg-[#5B21B6] py-1.5 text-[11px] font-bold text-white"
            >
              Detail
            </button>
            <button
              onClick={() => onToggleCompare(kost.id)}
              className={`rounded-lg border px-2 py-1.5 text-[10px] font-bold ${
                isCompared
                  ? 'border-[#5B21B6] bg-purple-100 text-[#5B21B6]'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {isCompared ? '✓' : '+'}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`animate-fade-up group flex h-full flex-col overflow-hidden rounded-2xl border border-purple-200/80 bg-[#faf5ff]/90 shadow-xs backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-purple-400 hover:shadow-md ${className}`}
    >
      <div className="relative h-36 overflow-hidden bg-slate-100 sm:h-44">
        <img
          src={kost.image}
          alt={kost.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${
              isReady
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-700 text-slate-100'
            }`}
          >
            {isReady && <Check className="h-3 w-3" />}
            {isReady ? 'Ready' : 'Filled'}
          </span>
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs">
            {kost.gender}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite?.(kost.id)}
          title={isFavorite ? 'Hapus dari Favorit' : 'Simpan ke Favorit'}
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full shadow-xs transition ${
            isFavorite
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-white' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h3 className="truncate text-base font-extrabold text-slate-900">
                {kost.name}
              </h3>
              {kost.partnerVerified !== false && (
                <BadgeCheck
                  title="Mitra Properti Tervalidasi Admin"
                  className="h-4 w-4 shrink-0 text-sky-600"
                />
              )}
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{kost.area}</span>
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-base font-extrabold text-[#EA580C]">
              {formatRupiah(kost.baseRent)}
            </p>
            <p className="text-[10px] font-medium text-slate-400">/ bulan</p>
          </div>
        </div>

        {/* Rating & Ulasan */}
        <div className="mt-2.5 flex items-center gap-1.5 text-xs">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-bold text-slate-800">{avgRating}</span>
          <span className="text-slate-400">({kost.reviews.length} ulasan)</span>
          <span className="ml-auto text-[11px] font-semibold text-emerald-700">
            ~{distanceMeters}m • {kost.availableRooms} kamar
          </span>
        </div>

        {/* Lifestyle & Fasilitas Pills */}
        <div className="mt-3 flex min-h-11 flex-wrap content-start gap-1.5">
          {activeLifestyleTags.slice(0, 3).map((tag) => (
            <span
              key={tag.id}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            >
              {tag.label}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-auto flex items-center gap-2 pt-3">
          <button
            onClick={() => onSelectDetail(kost)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#5B21B6] bg-white px-3 py-2 text-xs font-bold text-[#5B21B6] transition hover:bg-[#5B21B6] hover:text-white"
          >
            Lihat Detail
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onToggleCompare(kost.id)}
            className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
              isCompared
                ? 'border-[#5B21B6] bg-orange-50 text-[#5B21B6]'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {isCompared ? '✓ Bandingkan' : '+ Banding'}
          </button>
        </div>
      </div>
    </article>
  );
}
