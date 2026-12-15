import { Heart } from 'lucide-react';
import KostCard from './KostCard';

export default function FavoritesView({
  favoriteKosts,
  compareIds,
  favoriteIds,
  onToggleCompare,
  onToggleFavorite,
  onSelectDetail,
  onGoExplore,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5B21B6]">Kost Favorit Saya</h2>
          <p className="text-sm text-slate-600">
            Daftar kost yang kamu simpan untuk ditinjau atau diajukan survey nanti.
          </p>
        </div>
      </div>

      {favoriteKosts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Heart className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-3 text-lg font-bold text-slate-900">
            Belum Ada Kost Favorit
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Klik ikon hati pada kartu kost untuk menyimpannya di sini.
          </p>
          <button
            onClick={onGoExplore}
            className="mt-5 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
          >
            Jelajahi Kost
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteKosts.map((kost) => (
            <KostCard
              key={kost.id}
              kost={kost}
              isCompared={compareIds.includes(kost.id)}
              isFavorite={favoriteIds.includes(kost.id)}
              onToggleCompare={onToggleCompare}
              onToggleFavorite={onToggleFavorite}
              onSelectDetail={onSelectDetail}
            />
          ))}
        </div>
      )}
    </div>
  );
}
