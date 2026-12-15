import { useState } from 'react';
import { X, Lock, UserPlus, LogIn, AlertCircle } from 'lucide-react';

export default function AuthModal({
  open,
  initialMode = 'login',
  initialRole = 'seeker',
  notice = '',
  onClose,
  onLoginAccount,
  onRegisterAccount,
}) {
  const [isRegister, setIsRegister] = useState(initialMode === 'register');
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  function switchMode(nextRegister) {
    setIsRegister(nextRegister);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (password.length < 6) {
        setError('Kata sandi minimal 6 karakter.');
        return;
      }
      const res = await onRegisterAccount({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        whatsapp: whatsapp.trim(),
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onClose();
    } else {
      const res = await onLoginAccount({
        email: email.trim().toLowerCase(),
        password,
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onClose();
    }
  }

  function fillDemo(demoEmail, demoPass) {
    setIsRegister(false);
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#5B21B6]" />
            <h2 className="text-lg font-extrabold text-[#5B21B6]">
              {isRegister ? 'Buat Akun KostMatch' : 'Masuk ke Akun KostMatch'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Masuk / Buat Akun */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode(false)}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              !isRegister
                ? 'bg-white text-[#5B21B6] shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Sudah Punya Akun
          </button>
          <button
            type="button"
            onClick={() => switchMode(true)}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              isRegister
                ? 'bg-white text-[#5B21B6] shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Buat Akun Baru
          </button>
        </div>

        {notice && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            {notice}
          </div>
        )}

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {isRegister && (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Daftar Sebagai
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('seeker')}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      role === 'seeker'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Pencari Kost (Customer)
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('owner')}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      role === 'owner'
                        ? 'border-[#5B21B6] bg-[#5B21B6]/10 text-[#5B21B6]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Pemilik Kost
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Aulia Putri"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Nomor WhatsApp {role === 'owner' ? '(Wajib untuk kontak kost)' : '(Opsional)'}
                </label>
                <input
                  type="tel"
                  required={role === 'owner'}
                  placeholder="0812xxxxxxxx"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700">Email</label>
            <input
              type="email"
              required
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Kata Sandi</label>
            <input
              type="password"
              required
              placeholder={isRegister ? 'Minimal 6 karakter' : '••••••••'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#5B21B6] py-2.5 text-sm font-bold text-white transition hover:bg-[#4C1D95]"
          >
            {isRegister ? 'Buat Akun & Masuk' : 'Masuk Sekarang'}
          </button>
        </form>

        {!isRegister && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-bold text-slate-500">
              Akun Demo Siap Pakai (klik untuk isi otomatis):
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('aulia@kostmatch.id', 'password123')}
                className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Customer (Aulia)
              </button>
              <button
                type="button"
                onClick={() => fillDemo('pemilik@kostmatch.id', 'password123')}
                className="rounded-lg border border-[#5B21B6]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5B21B6] hover:bg-slate-100"
              >
                Pemilik Kost (Ibu Sari)
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@kostmatch.id', 'admin123')}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                Admin Sistem
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
