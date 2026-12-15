import { useState } from 'react';
import { X, UserCog, AlertCircle } from 'lucide-react';

export default function ProfileModal({ open, user, onClose, onSaveProfile }) {
  const [name, setName] = useState(user?.name || '');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || '');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open || !user) return null;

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
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-[#5B21B6]" />
            <h2 className="text-lg font-extrabold text-slate-900">Profil Akun Saya</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-xs text-slate-500">
          Email: <strong>{user.email}</strong> • Peran:{' '}
          <strong className="uppercase">{user.role}</strong>
        </p>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Nomor WhatsApp</label>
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
              Kata Sandi Baru (kosongkan jika tidak ingin mengubah)
            </label>
            <input
              type="password"
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#5B21B6] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-[#5B21B6] py-2.5 text-sm font-bold text-white transition hover:bg-[#4C1D95] disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>
    </div>
  );
}
