import { useEffect, useState } from 'react';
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

  // Auto-slide carousel di beranda
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((i) => (i === HERO_SLIDES.length - 1 ? 0 : i + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  function prevSlide() {
    setSlideIdx((i) => (i === 0 ? HERO_SLIDES.length - 1 : i - 1));
  }

  function nextSlide() {
    setSlideIdx((i) => (i === HERO_SLIDES.length - 1 ? 0 : i + 1));
  }

  return (
    <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-purple-200/90 bg-gradient-to-br from-[#e9d5ff]/90 via-[#f3e8ff] to-[#faf5ff] shadow-sm">
      <div className="animate-float-slow pointer-events-none absolute -top-16 -left-16 h-56 w-56 rounded-full bg-purple-400/25 blur-2xl" />
      <div className="animate-float-slow pointer-events-none absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-violet-300/25 blur-2xl" />

      <div className="grid items-stretch lg:grid-cols-12">
        {/* Kiri: Copy, Search Bar, & Trust Stats */}
        <div className="relative flex flex-col justify-center p-4 sm:p-7 lg:col-span-7 lg:p-9">
          <div className="animate-float-slow inline-flex w-fit items-center gap-1.5 rounded-full border border-purple-200 bg-white/85 px-3 py-1 text-[11px] font-bold text-[#5B21B6] shadow-2xs backdrop-blur sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            Kost Terpercaya di Sekitar Kampus
          </div>

          <h1 className="mt-3 text-xl font-extrabold leading-tight tracking-tight text-slate-900 sm:mt-4 sm:text-3xl lg:text-4xl">
            Temukan Kost yang Cocok dengan{' '}
            <span className="text-[#5B21B6]">Gaya Hidup &amp; Anggaranmu</span>
          </h1>

          <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-600 sm:mt-3 sm:text-sm">
            Cari kost terbaik, bandingkan fasilitas &amp; aturan gaya hidup, hitung
            estimasi biaya total, dan hubungi pemilik langsung via chat.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit?.();
            }}
            className="mt-4 flex max-w-xl items-center gap-1.5 rounded-2xl border border-purple-200 bg-white/95 p-1 shadow-sm backdrop-blur sm:mt-6 sm:gap-2 sm:p-1.5"
          >
            <Search className="ml-2.5 h-4 w-4 shrink-0 text-slate-400 sm:ml-3 sm:h-5 sm:w-5" />
            <input
              type="text"
              placeholder="Cari nama kost atau lokasi..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-transparent px-1.5 py-1.5 text-xs text-slate-800 focus:outline-none sm:px-2 sm:py-2 sm:text-sm"
            />
            <button
              type="submit"
              className="flex shrink-0 items-center gap-1 rounded-xl bg-[#5B21B6] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#4C1D95] sm:gap-1.5 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Cari
            </button>
          </form>

          {/* Trust Indicators — selalu 3 kolom sejajar (kompak di HP, lega di laptop) */}
          <div className="mt-4 grid max-w-xl grid-cols-3 gap-2 pt-1 text-xs sm:mt-6 sm:gap-2.5">
            <div className="flex flex-col items-center gap-1 rounded-2xl border border-purple-200/80 bg-white/75 px-2 py-2 text-center backdrop-blur sm:flex-row sm:gap-2.5 sm:px-3 sm:py-2.5 sm:text-left">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#5B21B6] sm:h-8 sm:w-8">
                <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-slate-900 sm:text-xs">
                  {totalKosts}+ Kost
                </p>
                <p className="hidden text-[10px] text-slate-500 sm:block">Siap Huni</p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1 rounded-2xl border border-purple-200/80 bg-white/75 px-2 py-2 text-center backdrop-blur sm:flex-row sm:gap-2.5 sm:px-3 sm:py-2.5 sm:text-left">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#5B21B6] sm:h-8 sm:w-8">
                <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-slate-900 sm:text-xs">
                  100% Sah
                </p>
                <p className="hidden text-[10px] text-slate-500 sm:block">Terverifikasi</p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-1 rounded-2xl border border-purple-200/80 bg-white/75 px-2 py-2 text-center backdrop-blur sm:flex-row sm:gap-2.5 sm:px-3 sm:py-2.5 sm:text-left">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-[#5B21B6] sm:h-8 sm:w-8">
                <CalendarCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-slate-900 sm:text-xs">
                  Gratis
                </p>
                <p className="hidden text-[10px] text-slate-500 sm:block">Survey Onsite</p>
              </div>
            </div>
          </div>
        </div>

        {/* Kanan: Auto-Sliding Image Carousel */}
        <div className="relative h-44 overflow-hidden bg-slate-200 sm:h-60 lg:col-span-5 lg:h-auto lg:min-h-[340px]">
          <img
            key={HERO_SLIDES[slideIdx].image}
            src={HERO_SLIDES[slideIdx].image}
            alt={HERO_SLIDES[slideIdx].caption}
            className="h-full w-full object-cover transition duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />

          <button
            type="button"
            onClick={prevSlide}
            aria-label="Slide sebelumnya"
            className="absolute top-1/2 left-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md transition hover:bg-white sm:left-3 sm:h-8 sm:w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Slide berikutnya"
            className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md transition hover:bg-white sm:right-3 sm:h-8 sm:w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between sm:right-4 sm:bottom-3 sm:left-4">
            <span className="max-w-[70%] truncate rounded-lg bg-slate-900/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur sm:text-[11px]">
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
