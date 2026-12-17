import { useState } from 'react';
import {
  X,
  User,
  AlertCircle,
  Heart,
  CalendarClock,
  Building2,
  Sliders,
  Bell,
  LogIn,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Database,
} from 'lucide-react';
import { GENDER_OPTIONS } from '../data/mockKosts';

export default function ProfileModal({
  open,
  user,
  apiOnline,
  favoriteCount,
  surveyCount,
  myKostCount,
  settings,
  onUpdateSettings,
  onClose,
  onSaveProfile,
  onOpenAuth,
  onLogout,
  onNavigateTab,
}) {
  const [name, setName] = useState(user?.name || '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || '');
  const [newPassword, setNewPassword] = useState('');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }

    setSaving(true);
    const res = await onSaveProfile({
      name: name.trim(),
      whatsapp: whatsapp.trim(),
      newPassword: newPassword || undefined,
    });
    setSaving(false);

    if (!res.ok) {
      setError(res.message || 'Gagal menyimpan profil.');
      return;
    }
    setNewPassword('');
    setEditing(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-purple-200 bg-[#faf5ff] p-5 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-200/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#5B21B6] text-base font-extrabold text-white shadow-xs">
              {user ? user.name.charAt(0).toUpperCase() : <User className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {user ? user.name : 'Profil Saya'}
              </h2>
              <p className="text-xs text-slate-500">
                {user
                  ? `${user.email} • ${
                      user.role === 'owner'
                        ? 'Pemilik Kost'
                        : user.role === 'admin'
                          ? 'Administrator'
                          : 'Pencari Kost'
                    }`
                  : 'Masuk untuk kelola profil, Kost Saya, dan ulasan'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white p-2 text-slate-400 shadow-2xs hover:bg-purple-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Ringkasan Aktivitas & Pintasan Cepat */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('mykost');
              }}
              className="rounded-2xl border border-purple-200/80 bg-white p-3 transition hover:border-[#5B21B6]"
            >
              <Building2 className="mx-auto h-4 w-4 text-[#5B21B6]" />
              <p className="mt-1 text-base font-extrabold text-slate-900">
                {myKostCount}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">Kost Saya</p>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('favorites');
              }}
              className="rounded-2xl border border-purple-200/80 bg-white p-3 transition hover:border-[#5B21B6]"
            >
              <Heart className="mx-auto h-4 w-4 text-rose-500" />
              <p className="mt-1 text-base font-extrabold text-slate-900">
                {favoriteCount}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">Favorit</p>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('surveys');
              }}
              className="rounded-2xl border border-purple-200/80 bg-white p-3 transition hover:border-[#5B21B6]"
            >
              <CalendarClock className="mx-auto h-4 w-4 text-amber-500" />
              <p className="mt-1 text-base font-extrabold text-slate-900">
                {surveyCount}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">Survey</p>
            </button>
          </div>

          {/* Informasi Akun & Edit Profil */}
          <section className="rounded-2xl border border-purple-200/80 bg-white p-4">
            {!user ? (
              <div className="text-center">
                <p className="text-xs text-slate-600">
                  Kamu belum masuk ke akun KostMatch.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth('login');
                  }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5B21B6] py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
                >
                  <LogIn className="h-4 w-4" />
                  Masuk / Buat Akun Sekarang
                </button>
              </div>
            ) : !editing ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Nomor WhatsApp</span>
                  <span className="font-bold text-slate-800">
                    {user.whatsapp || 'Belum diisi'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Status Koneksi</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <Database className="h-3.5 w-3.5" />
                    {apiOnline ? 'Terhubung MySQL' : 'Mode Lokal'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="flex-1 rounded-xl border border-[#5B21B6] py-2 text-xs font-bold text-[#5B21B6] hover:bg-purple-50"
                  >
                    Edit Profil &amp; Sandi
                  </button>

                  {user.role === 'owner' && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateTab('owner');
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#5B21B6] py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      Dashboard Pemilik
                    </button>
                  )}

                  {user.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateTab('admin');
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#5B21B6] py-2 text-xs font-bold text-white hover:bg-[#4C1D95]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Dashboard Admin
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="0812xxxxxxxx"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Kata Sandi Baru (opsional)
                  </label>
                  <input
                    type="password"
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-600"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-xl bg-[#5B21B6] py-2 text-xs font-bold text-white hover:bg-[#4C1D95] disabled:opacity-60"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Preferensi Pencarian & Tampilan */}
          <section className="rounded-2xl border border-purple-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Sliders className="h-3.5 w-3.5 text-[#5B21B6]" />
              <span>Preferensi Pencarian &amp; Tampilan</span>
            </div>

            <div className="mt-3 space-y-2.5">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                <span>Otomatis tampilkan hanya kamar READY</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.defaultOnlyReady)}
                  onChange={(e) =>
                    onUpdateSettings({ defaultOnlyReady: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#5B21B6]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-[#5B21B6]" />
                  Tampilkan notifikasi pop-up
                </span>
                <input
                  type="checkbox"
                  checked={settings.showToasts !== false}
                  onChange={(e) => onUpdateSettings({ showToasts: e.target.checked })}
                  className="h-4 w-4 accent-[#5B21B6]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                <span>Tampilkan Asisten Chatbot mengambang</span>
                <input
                  type="checkbox"
                  checked={settings.showChatbot !== false}
                  onChange={(e) => onUpdateSettings({ showChatbot: e.target.checked })}
                  className="h-4 w-4 accent-[#5B21B6]"
                />
              </label>

              <div className="pt-1">
                <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
                  Kategori Kost Bawaan
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {GENDER_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onUpdateSettings({ defaultGender: g })}
                      className={`rounded-xl border py-1 text-[11px] font-bold transition ${
                        settings.defaultGender === g
                          ? 'border-[#5B21B6] bg-[#5B21B6] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {user && (
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Keluar dari Akun
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
