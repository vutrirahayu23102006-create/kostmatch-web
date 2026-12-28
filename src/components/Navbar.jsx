import { useEffect, useRef, useState } from 'react';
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
  ChevronDown,
  User,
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const roleLabel =
    user?.role === 'owner' ? 'Pemilik' : user?.role === 'admin' ? 'Admin' : 'Customer';
  const shortName = user?.name ? user.name.trim().split(/\s+/)[0] : '';

  const navItemClass = (isActive) =>
    `relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-semibold transition xl:px-3 xl:text-sm ${
      isActive
        ? 'bg-[#5B21B6] text-white shadow-xs'
        : 'text-slate-600 hover:bg-purple-100/70 hover:text-[#5B21B6]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-purple-200/80 bg-[#faf5ff]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className="flex shrink-0 items-center gap-2 text-left"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5B21B6] text-white shadow-sm">
            <Home className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-[#5B21B6]">
              Kost<span className="text-slate-900">Match</span>
            </span>
            <p className="hidden text-[10px] font-medium whitespace-nowrap text-slate-500 xl:block">
              Lifestyle-Based Boarding House Finder
            </p>
          </div>
        </button>

        <nav className="hidden flex-nowrap items-center gap-1 lg:flex">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className={navItemClass(activeTab === 'explore')}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Cari Kost</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={navItemClass(activeTab === 'map')}
          >
            <MapPin className="h-4 w-4 shrink-0" />
            <span>Peta</span>
          </button>

          <button
            type="button"
            onClick={onOpenMatcher}
            className={navItemClass(false)}
          >
            <Sparkles className="h-4 w-4 shrink-0 text-[#5B21B6]" />
            <span>Cocok</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className={navItemClass(activeTab === 'compare')}
          >
            <GitCompare className="h-4 w-4 shrink-0" />
            <span>Bandingkan</span>
            {compareCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-bold text-white">
                {compareCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('favorites')}
            className={navItemClass(activeTab === 'favorites')}
          >
            <Heart className="h-4 w-4 shrink-0" />
            <span>Favorit</span>
            {favoriteCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {favoriteCount}
              </span>
            )}
          </button>

          {user?.role !== 'owner' && (
            <button
              type="button"
              onClick={() => setActiveTab('surveys')}
              className={navItemClass(activeTab === 'surveys')}
            >
              <CalendarClock className="h-4 w-4 shrink-0" />
              <span>Survey</span>
              {surveyCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                  {surveyCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenOwnerDashboard}
            className={navItemClass(activeTab === 'owner')}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span>Pemilik</span>
          </button>

          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={navItemClass(activeTab === 'admin')}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Admin</span>
            </button>
          )}
        </nav>

        <div className="relative flex shrink-0 items-center" ref={menuRef}>
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap text-emerald-900 transition hover:bg-emerald-100 sm:px-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#5B21B6] text-[11px] font-extrabold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-20 truncate sm:max-w-28">{shortName}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-emerald-700 transition ${menuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute top-full right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-xl"
                >
                  <div className="border-b border-slate-100 bg-purple-50/70 px-4 py-3">
                    <p className="truncate text-sm font-extrabold text-slate-900">{user.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      <ShieldCheck className="h-3 w-3" />
                      {roleLabel}
                    </span>
                  </div>

                  <div className="p-1.5 text-xs font-semibold text-slate-700">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenProfile();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-purple-50 hover:text-[#5B21B6]"
                    >
                      <User className="h-4 w-4 text-[#5B21B6]" />
                      Profil &amp; Pengaturan
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setActiveTab('mykost');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-purple-50 hover:text-[#5B21B6]"
                    >
                      <Building2 className="h-4 w-4 text-[#5B21B6]" />
                      Kost Saya
                    </button>

                    {user.role !== 'owner' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setActiveTab('surveys');
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-purple-50 hover:text-[#5B21B6]"
                      >
                        <CalendarClock className="h-4 w-4 text-[#5B21B6]" />
                        Survey Saya
                        {surveyCount > 0 && (
                          <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            {surveyCount}
                          </span>
                        )}
                      </button>
                    )}

                    {user.role === 'owner' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenOwnerDashboard();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-purple-50 hover:text-[#5B21B6]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#5B21B6]" />
                        Dashboard Pemilik
                      </button>
                    )}

                    {user.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setActiveTab('admin');
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-purple-50 hover:text-[#5B21B6]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#5B21B6]" />
                        Dashboard Admin
                      </button>
                    )}

                    <div className="my-1 border-t border-slate-100" />

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Keluar dari Akun
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#5B21B6] bg-white px-2.5 py-1.5 text-xs font-bold whitespace-nowrap text-[#5B21B6] transition hover:bg-[#5B21B6] hover:text-white sm:px-3.5 sm:text-sm"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span>Masuk / Daftar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
