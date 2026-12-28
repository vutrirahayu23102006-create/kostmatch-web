import { useState } from 'react';
import { X, Lock, UserPlus, LogIn, AlertCircle, KeyRound, CheckCircle2 } from 'lucide-react';

export default function AuthModal({
  open,
  initialMode = 'login',
  initialRole = 'seeker',
  notice = '',
  onClose,
  onLoginAccount,
  onRegisterAccount,
}) {
  const [view, setView] = useState(initialMode === 'register' ? 'register' : 'login'); // login | register | forgot
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  // State Lupa Kata Sandi (OTP 6-digit)
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  if (!open) return null;

  function switchView(nextView) {
    setView(nextView);
    setError('');
    setResetSuccess('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (view === 'register') {
      if (password.length < 6) {
        setError('Kata sandi minimal 6 karakter.');
        return;
      }
      setSubmitting(true);
      const res = await onRegisterAccount({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        whatsapp: whatsapp.trim(),
      });
      if (!res.ok) {
        setSubmitting(false);
        setError(res.message);
        return;
      }
      setResetSuccess('Akun berhasil dibuat! Mengalihkan...');
      setTimeout(() => {
        setSubmitting(false);
        onClose();
      }, 900);
    } else if (view === 'login') {
      setSubmitting(true);
      const res = await onLoginAccount({
        email: email.trim().toLowerCase(),
        password,
      });
      if (!res.ok) {
        setSubmitting(false);
        setError(res.message);
        return;
      }
      setResetSuccess('Login berhasil! Membuka halaman...');
      setTimeout(() => {
        setSubmitting(false);
        onClose();
      }, 800);
    }
  }

  async function handleRequestOtp(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Gagal meminta kode OTP.');
        return;
      }
      setOtpSent(true);
      setDemoOtpHint(data.demoOtp || '');
    } catch {
      setError('Server backend belum aktif untuk reset kata sandi.');
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otpCode: otpCode.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Gagal mereset kata sandi.');
        return;
      }
      setResetSuccess(data.message);
      setOtpSent(false);
      setOtpCode('');
      setNewPassword('');
      setView('login');
    } catch {
      setError('Server backend belum aktif.');
    }
  }

  function fillDemo(demoEmail, demoPass) {
    setView('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {view === 'forgot' ? (
              <KeyRound className="h-5 w-5 text-[#5B21B6]" />
            ) : (
              <Lock className="h-5 w-5 text-[#5B21B6]" />
            )}
            <h2 className="text-lg font-extrabold text-[#5B21B6]">
              {view === 'register'
                ? 'Buat Akun KostMatch'
                : view === 'forgot'
                  ? 'Reset Kata Sandi'
                  : 'Masuk ke Akun KostMatch'}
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
        {view !== 'forgot' && (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchView('login')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                view === 'login'
                  ? 'bg-white text-[#5B21B6] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sudah Punya Akun
            </button>
            <button
              type="button"
              onClick={() => switchView('register')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                view === 'register'
                  ? 'bg-white text-[#5B21B6] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Buat Akun Baru
            </button>
          </div>
        )}

        {notice && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            {notice}
          </div>
        )}

        {resetSuccess && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{resetSuccess}</span>
          </div>
        )}

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {view === 'forgot' ? (
          <div className="mt-4 space-y-4">
            {!otpSent ? (
              <form onSubmit={handleRequestOtp} className="space-y-3.5">
                <p className="text-xs text-slate-600">
                  Masukkan email akunmu yang terdaftar untuk membuat kode OTP reset kata
                  sandi.
                </p>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#5B21B6] py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95]"
                >
                  Kirim Kode OTP
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3.5">
                {demoOtpHint ? (
                  <div className="rounded-xl border border-purple-200 bg-purple-50 p-3 text-xs text-[#5B21B6]">
                    Kode OTP Reset kamu: <strong className="text-sm">{demoOtpHint}</strong>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    Kode OTP 6 digit telah dibuat (berlaku 15 menit). Silakan cek email
                    terdaftar atau hubungi Administrator KostMatch.
                  </div>
                )}
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Kode OTP (6 digit)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan 6 digit OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  Simpan Kata Sandi Baru
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => switchView('login')}
              className="w-full text-center text-xs font-bold text-[#5B21B6] hover:underline"
            >
              ← Kembali ke Halaman Masuk
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {view === 'register' && (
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
                    Nomor WhatsApp{' '}
                    {role === 'owner' ? '(Wajib untuk kontak kost)' : '(Opsional)'}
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
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Kata Sandi</label>
                {view === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchView('forgot')}
                    className="text-[11px] font-bold text-[#5B21B6] hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                placeholder={view === 'register' ? 'Minimal 6 karakter' : '••••••••'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#5B21B6] py-2.5 text-sm font-bold text-white transition hover:bg-[#4C1D95] disabled:opacity-60"
            >
              {submitting
                ? 'Memproses...'
                : view === 'register'
                  ? 'Buat Akun & Masuk'
                  : 'Masuk Sekarang'}
            </button>
          </form>
        )}

        {view === 'login' && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setShowDemo((v) => !v)}
              className="w-full text-center text-[11px] font-semibold text-slate-400 hover:text-[#5B21B6]"
            >
              {showDemo ? 'Sembunyikan Akses Demo ▲' : 'Akses Demo Penguji (Opsional) ▾'}
            </button>

            {showDemo && (
              <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-bold text-slate-500">
                  Klik untuk isi otomatis akun uji coba:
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
        )}
      </div>
    </div>
  );
}
