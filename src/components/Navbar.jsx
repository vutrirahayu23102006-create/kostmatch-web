import {
  Home,
  MapPin,
  GitCompare,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShieldCheck,
  CalendarClock,
  Heart,
  Sparkles,
  Building2,
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  compareCount,
  favoriteCount,
  surveyCount,
  user,
  onOpenAuth,
  onOpenProfile,
  onOpenMatcher,
  onOpenOwnerDashboard,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-purple-200/80 bg-[#faf5ff]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => setActiveTab('explore')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B21B6] text-white shadow-sm">
            <Home className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-[#5B21B6]">
              Kost<span className="text-slate-900">Match</span>
            </span>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Lifestyle-Based Boarding House Finder
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-1 lg:flex lg:gap-1.5">
          <button
            onClick={() => setActiveTab('explore')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
              activeTab === 'explore'
                ? 'bg-[#5B21B6] text-white shadow-xs'
                : 'text-slate-600 hover:bg-orange-50 hover:text-[#5B21B6]'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Cari Kost</span>
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'map'
                ? 'bg-[#5B21B6] text-white shadow-xs'
                : 'text-slate-600 hover:bg-orange-50 hover:text-[#5B21B6]'
            }`}
          >
            <MapPin className="h-4 w-4" />
            <span className="hidden sm:inline">Peta</span>
          </button>

          <button
            onClick={onOpenMatcher}
            className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-orange-50 hover:text-[#5B21B6] lg:flex"
          >
            <Sparkles className="h-4 w-4 text-[#5B21B6]" />
            <span>Matchmaking</span>
          </button>

          <button
            onClick={() => setActiveTab('compare')}
            className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'compare'
                ? 'bg-[#5B21B6] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <GitCompare className="h-4 w-4" />
            <span className="hidden sm:inline">Bandingkan</span>
            {compareCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 text-xs font-bold text-white">
                {compareCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'favorites'
                ? 'bg-[#5B21B6] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span className="hidden lg:inline">Favorit</span>
            {favoriteCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-xs font-bold text-white">
                {favoriteCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('mykost')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'mykost'
                ? 'bg-[#5B21B6] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span className="hidden lg:inline">Kost Saya</span>
          </button>

          {user?.role !== 'owner' && (
            <button
              onClick={() => setActiveTab('surveys')}
              className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                activeTab === 'surveys'
                  ? 'bg-[#5B21B6] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CalendarClock className="h-4 w-4" />
              <span className="hidden sm:inline">Survey Saya</span>
              {surveyCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-bold text-white">
                  {surveyCount}
                </span>
              )}
            </button>
          )}

          <button
            onClick={onOpenOwnerDashboard}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'owner'
                ? 'bg-[#5B21B6] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden md:inline">Dashboard Pemilik</span>
          </button>

          {user?.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                activeTab === 'admin'
                  ? 'bg-[#5B21B6] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden md:inline">Admin</span>
            </button>
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onOpenProfile}
                title="Edit Profil Akun"
                className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 sm:px-3"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="max-w-20 truncate sm:max-w-none">
                  {user.name} ({user.role === 'owner' ? 'Pemilik' : user.role === 'admin' ? 'Admin' : 'Customer'})
                </span>
              </button>
              <button
                onClick={onLogout}
                title="Keluar"
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:px-2.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className="flex items-center gap-1.5 rounded-xl border border-[#5B21B6] bg-white px-2.5 py-1.5 text-xs font-bold text-[#5B21B6] transition hover:bg-[#5B21B6] hover:text-white sm:px-3 sm:text-sm"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk / Daftar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
