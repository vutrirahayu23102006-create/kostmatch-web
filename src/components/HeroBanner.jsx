import { useState } from 'react';
import {
  Search,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Building2,
  CalendarCheck,
} from 'lucide-react';

const HERO_SLIDES = [
  {
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80',
    caption: 'Kamar Nyaman & Estetik Sekitar Kampus',
  },
  {
    image:
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80',
    caption: 'Lingkungan Hening untuk Belajar & Nugas',
  },
  {
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80',
    caption: 'Transparansi Biaya Total Tanpa Biaya Tersembunyi',
  },
];

export default function HeroBanner({
  searchQuery,
  onSearchChange,
  totalKosts,
  onSearchSubmit,
}) {
  const [slideIdx, setSlideIdx] = useState(0);

  function prevSlide() {
    setSlideIdx((i) => (i === 0 ? HERO_SLIDES.length - 1 : i - 1));
  }

  function nextSlide() {
    setSlideIdx((i) => (i === HERO_SLIDES.length - 1 ? 0 : i + 1));
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-purple-200/90 bg-gradient-to-br from-[#e9d5ff]/90 via-[#f3e8ff] to-[#faf5ff] shadow-sm">
      <div className="pointer-events-none absolute -top-16 -left-16 h-56 w-56 rounded-full bg-purple-400/20 blur-2xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-violet-300/25 blur-2xl" />
      <div className="grid items-stretch lg:grid-cols-12">
        {/* Kiri: Copy, Search Bar, & Trust Stats */}
        <div className="relative flex flex-col justify-center p-6 sm:p-9 lg:col-span-7">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-purple-200 bg-white/80 px-3 py-1 text-xs font-bold text-[#5B21B6] shadow-2xs backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Kost Terpercaya di Sekitar Kampus
          </div>

          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Temukan Kost yang Cocok dengan{' '}
            <span className="text-[#5B21B6]">Gaya Hidup &amp; Anggaranmu</span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
            Cari kost terbaik, bandingkan fasilitas &amp; aturan gaya hidup, hitung
            estimasi biaya total secara transparan, dan ajukan survey gratis.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit?.();
            }}
            className="mt-6 flex max-w-xl items-center gap-2 rounded-2xl border border-purple-200 bg-white/90 p-1.5 shadow-sm backdrop-blur"
          >
            <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama kost, lokasi, atau dekat kampus..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-transparent px-2 py-2 text-sm text-slate-800 focus:outline-none"
            />
            <button
              type="submit"
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#4C1D95] sm:text-sm"
            >
              <Search className="h-4 w-4" />
              Cari Kost
            </button>
          </form>

          {/* Trust Indicators */}
          <div className="mt-6 grid max-w-xl grid-cols-1 gap-2.5 pt-2 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-2xl border border-purple-200/80 bg-white/75 px-3 py-2.5 backdrop-blur">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#5B21B6]">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <p className="font-extrabold text-slate-900">{totalKosts}+ Kost</p>
                <p className="text-[11px] text-slate-500">Siap Huni</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-purple-200/80 bg-white/75 px-3 py-2.5 backdrop-blur">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#5B21B6]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-extrabold text-slate-900">100% Sah</p>
                <p className="text-[11px] text-slate-500">Terverifikasi</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-purple-200/80 bg-white/75 px-3 py-2.5 backdrop-blur">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#5B21B6]">
                <CalendarCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-extrabold text-slate-900">Survey Gratis</p>
                <p className="text-[11px] text-slate-500">Tanpa Biaya</p>
              </div>
            </div>
          </div>
        </div>

        {/* Kanan: Image Carousel */}
        <div className="relative min-h-[240px] overflow-hidden bg-slate-200 lg:col-span-5 lg:min-h-[340px]">
          <img
            src={HERO_SLIDES[slideIdx].image}
            alt={HERO_SLIDES[slideIdx].caption}
            className="h-full w-full object-cover transition duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />

          <button
            type="button"
            onClick={prevSlide}
            aria-label="Slide sebelumnya"
            className="absolute top-1/2 left-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md transition hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Slide berikutnya"
            className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md transition hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between">
            <span className="rounded-lg bg-slate-900/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
              {HERO_SLIDES[slideIdx].caption}
            </span>
            <div className="flex gap-1.5">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.caption}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition ${
                    idx === slideIdx ? 'w-5 bg-[#5B21B6]' : 'w-2 bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
