import {
  X,
  Settings,
  Sliders,
  Bell,
  UserCog,
  LogIn,
  RotateCcw,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { GENDER_OPTIONS } from '../data/mockKosts';

export default function SettingsModal({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  user,
  apiOnline,
  onOpenProfile,
  onOpenAuth,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-purple-200 bg-[#faf5ff] p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-purple-200/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B21B6] text-white">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Pengaturan</h2>
              <p className="text-xs text-slate-500">
                Sesuaikan tampilan, preferensi pencarian, &amp; akun KostMatch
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

        <div className="mt-5 space-y-4">
          {/* Preferensi Pencarian Default */}
          <section className="rounded-2xl border border-purple-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sliders className="h-4 w-4 text-[#5B21B6]" />
              <span>Preferensi Pencarian Default</span>
            </div>

            <div className="mt-3 space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                <div>
                  <p>Otomatis tampilkan hanya kamar READY</p>
                  <p className="text-[11px] font-normal text-slate-400">
                    Sembunyikan kost yang sudah penuh saat membuka web
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(settings.defaultOnlyReady)}
                  onChange={(e) =>
                    onUpdateSettings({ defaultOnlyReady: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#5B21B6]"
                />
              </label>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-700">
                  Kategori Kost Utama
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {GENDER_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onUpdateSettings({ defaultGender: g })}
                      className={`rounded-xl border py-1.5 text-xs font-bold transition ${
                        settings.defaultGender === g
                          ? 'border-[#5B21B6] bg-[#5B21B6] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-purple-50'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Notifikasi & Kenyamanan Tampilan */}
          <section className="rounded-2xl border border-purple-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Bell className="h-4 w-4 text-[#5B21B6]" />
              <span>Tampilan &amp; Notifikasi</span>
            </div>

            <div className="mt-3 space-y-2.5">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                <span>Tampilkan notifikasi pop-up (Toast)</span>
                <input
                  type="checkbox"
                  checked={settings.showToasts !== false}
                  onChange={(e) => onUpdateSettings({ showToasts: e.target.checked })}
                  className="h-4 w-4 accent-[#5B21B6]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                <span>Tampilkan tombol Asisten Chatbot mengambang</span>
                <input
                  type="checkbox"
                  checked={settings.showChatbot !== false}
                  onChange={(e) => onUpdateSettings({ showChatbot: e.target.checked })}
                  className="h-4 w-4 accent-[#5B21B6]"
                />
              </label>
            </div>
          </section>

          {/* Akun & Status Sistem */}
          <section className="rounded-2xl border border-purple-200/80 bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <UserCog className="h-4 w-4 text-[#5B21B6]" />
                <span>Akun &amp; Koneksi Sistem</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  apiOnline
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Database className="h-3 w-3" />
                {apiOnline ? 'MySQL Aktif' : 'Mode Lokal'}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProfile();
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
                >
                  <UserCog className="h-4 w-4" />
                  Edit Profil &amp; Kata Sandi ({user.name})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth('login');
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
                >
                  <LogIn className="h-4 w-4" />
                  Masuk / Buat Akun
                </button>
              )}

              <button
                type="button"
                onClick={onResetSettings}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Default
              </button>
            </div>
          </section>
        </div>

        <div className="mt-5 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Pengaturan tersimpan otomatis di perangkat ini
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-bold text-[#5B21B6] hover:underline"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
