import { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Building2,
  CalendarCheck,
  Bot,
  PlusCircle,
  Trash2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function AdminDashboard({
  kosts,
  surveys,
  faqs,
  metrics,
  usersList = [],
  onTogglePartnerVerified,
  onDeleteKost,
  onAddFaq,
  onDeleteFaq,
}) {
  const [keyword, setKeyword] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('owner'); // owner | all | seeker
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredUsers = usersList.filter(
    (u) => userRoleFilter === 'all' || u.role === userRoleFilter
  );

  function handleFaqSubmit(e) {
    e.preventDefault();
    if (!keyword.trim() || !question.trim() || !answer.trim()) return;
    onAddFaq({
      keyword: keyword.trim(),
      question: question.trim(),
      answer: answer.trim(),
    });
    setKeyword('');
    setQuestion('');
    setAnswer('');
  }

  const verifiedCount = kosts.filter((k) => k.partnerVerified !== false).length;
  const verifiedPercent =
    kosts.length > 0 ? Math.round((verifiedCount / kosts.length) * 100) : 100;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sidebar Ungu Gelap Admin (kompak di HP, sidebar penuh di laptop) */}
      <aside className="rounded-3xl bg-gradient-to-br from-[#3B0764] to-[#5B21B6] p-4 text-white shadow-md sm:p-5 lg:col-span-3 lg:self-start">
        <div className="flex items-center justify-between gap-3 lg:block">
          <div className="flex items-center gap-2.5 lg:border-b lg:border-white/15 lg:pb-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#5B21B6]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold">Admin Sistem</p>
              <p className="text-[11px] text-purple-200">DFD Level 0 Control</p>
            </div>
          </div>

          <div className="rounded-xl bg-white/15 px-3 py-1.5 text-center lg:hidden">
            <p className="text-sm font-extrabold">{verifiedPercent}%</p>
            <p className="text-[10px] text-purple-200">Mitra Sah</p>
          </div>
        </div>

        <div className="mt-4 hidden space-y-1.5 text-xs font-semibold lg:block">
          <div className="rounded-xl bg-white/15 px-3 py-2.5 text-white">
            ● Metrik &amp; Laporan
          </div>
          <div className="rounded-xl px-3 py-2 text-purple-200">
            • Validasi Mitra Properti
          </div>
          <div className="rounded-xl px-3 py-2 text-purple-200">
            • Master Data FAQ Bot (D5)
          </div>
        </div>

        <div className="mt-6 hidden rounded-2xl bg-white/10 p-4 text-center lg:block">
          <p className="text-2xl font-extrabold text-white">{verifiedPercent}%</p>
          <p className="mt-0.5 text-[11px] text-purple-200">
            Properti Kost Terverifikasi ({verifiedCount}/{kosts.length})
          </p>
        </div>
      </aside>

      <div className="space-y-6 lg:col-span-9">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5B21B6]">
            Dashboard Administrator Sistem
          </h2>
          <p className="text-sm text-slate-600">
            Validasi kemitraan properti kost, kelola Master Data FAQ Basis Pengetahuan
            Bot (D5), serta pantau laporan pengguna &amp; transaksi survey.
          </p>
        </div>

      {/* Laporan Pengguna, Transaksi Survey & Metrik Bot (DFD Level 0) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Pengguna</span>
            <Users className="h-4 w-4 text-[#5B21B6]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {metrics?.usersCount ?? '-'}
          </p>
          <p className="text-[11px] text-slate-400">
            Pencari: {metrics?.seekersCount ?? 0} • Pemilik: {metrics?.ownersCount ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Properti Kost</span>
            <Building2 className="h-4 w-4 text-[#5B21B6]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {metrics?.kostsCount ?? kosts.length}
          </p>
          <p className="text-[11px] text-slate-400">
            Tervalidasi: {kosts.filter((k) => k.partnerVerified !== false).length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Transaksi Survey</span>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {metrics?.surveysCount ?? surveys.length}
          </p>
          <p className="text-[11px] text-slate-400">
            Disetujui: {metrics?.approvedSurveys ?? 0} • Ulasan Sah:{' '}
            {metrics?.reviewsCount ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Master FAQ Bot (D5)</span>
            <Bot className="h-4 w-4 text-[#5B21B6]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{faqs.length}</p>
          <p className="text-[11px] text-slate-400">Basis Pengetahuan Aktif</p>
        </div>
      </div>

      {/* Daftar Pemilik Kost & Pengguna Terdaftar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#5B21B6]" />
            <h3 className="text-base font-bold text-slate-900">
              Daftar Pemilik Kost &amp; Pengguna ({filteredUsers.length})
            </h3>
          </div>
          <div className="flex gap-1.5">
            {[
              { id: 'owner', label: `Pemilik (${metrics?.ownersCount ?? 0})` },
              { id: 'seeker', label: `Pencari (${metrics?.seekersCount ?? 0})` },
              { id: 'all', label: 'Semua' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setUserRoleFilter(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  userRoleFilter === tab.id
                    ? 'bg-[#5B21B6] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-purple-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tampilan Kartu HP */}
        <div className="mt-3 space-y-2 md:hidden">
          {filteredUsers.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{u.name}</p>
                <p className="truncate text-xs text-slate-500">{u.email}</p>
                <p className="text-[11px] text-slate-500">
                  WA: {u.whatsapp || '-'}
                  {u.role === 'owner' ? ` • ${u.kostCount} Kost` : ''}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  u.role === 'owner'
                    ? 'bg-purple-100 text-[#5B21B6]'
                    : u.role === 'admin'
                      ? 'bg-slate-800 text-white'
                      : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {u.role === 'owner' ? 'Pemilik' : u.role === 'admin' ? 'Admin' : 'Pencari'}
              </span>
            </div>
          ))}
        </div>

        {/* Tampilan Tabel Laptop */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                <th className="py-2.5">Nama</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">WhatsApp</th>
                <th className="py-2.5">Peran</th>
                <th className="py-2.5 text-right">Jumlah Kost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 font-bold text-slate-800">{u.name}</td>
                  <td className="py-2.5 text-xs text-slate-600">{u.email}</td>
                  <td className="py-2.5 text-xs text-slate-600">{u.whatsapp || '-'}</td>
                  <td className="py-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        u.role === 'owner'
                          ? 'bg-purple-100 text-[#5B21B6]'
                          : u.role === 'admin'
                            ? 'bg-slate-800 text-white'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {u.role === 'owner'
                        ? 'Pemilik Kost'
                        : u.role === 'admin'
                          ? 'Admin'
                          : 'Pencari Kost'}
                    </span>
                  </td>
                  <td className="py-2.5 text-right text-xs font-bold text-slate-700">
                    {u.role === 'owner' ? `${u.kostCount} Kost` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Validasi Kemitraan Properti */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#5B21B6]" />
          <h3 className="text-base font-bold text-slate-900">
            Validasi Kemitraan Properti Kost
          </h3>
        </div>
        {/* Kartu Validasi untuk HP */}
        <div className="mt-3 space-y-2.5 md:hidden">
          {kosts.map((k) => {
            const verified = k.partnerVerified !== false;
            return (
              <div
                key={k.id}
                className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{k.name}</p>
                    <p className="text-xs text-slate-500">
                      {k.ownerName} • {k.whatsapp}
                    </p>
                  </div>
                  {verified ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" /> Sah
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      <XCircle className="h-3 w-3" /> Pending
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onTogglePartnerVerified(k.id, !verified)}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                      verified
                        ? 'border border-slate-300 bg-white text-slate-600'
                        : 'bg-[#5B21B6] text-white'
                    }`}
                  >
                    {verified ? 'Cabut Validasi' : 'Validasi Mitra'}
                  </button>
                  {confirmDeleteId === k.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeleteKost?.(k.id);
                        }}
                        className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-600"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(k.id)}
                      title="Hapus Kost"
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                <th className="py-2.5">Nama Kost</th>
                <th className="py-2.5">Pemilik & WA</th>
                <th className="py-2.5">Status Kemitraan</th>
                <th className="py-2.5 text-right">Aksi Validasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kosts.map((k) => {
                const verified = k.partnerVerified !== false;
                return (
                  <tr key={k.id}>
                    <td className="py-3 font-bold text-slate-800">
                      {k.name}
                      <p className="text-xs font-normal text-slate-400">{k.area}</p>
                    </td>
                    <td className="py-3 text-xs text-slate-600">
                      {k.ownerName} • {k.whatsapp}
                    </td>
                    <td className="py-3">
                      {verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mitra Tervalidasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                          <XCircle className="h-3.5 w-3.5" /> Menunggu Validasi
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => onTogglePartnerVerified(k.id, !verified)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            verified
                              ? 'border border-slate-300 text-slate-600 hover:bg-slate-100'
                              : 'bg-[#5B21B6] text-white hover:bg-[#4C1D95]'
                          }`}
                        >
                          {verified ? 'Cabut Validasi' : 'Validasi Mitra'}
                        </button>
                        {confirmDeleteId === k.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDeleteKost?.(k.id);
                              }}
                              className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-slate-600"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(k.id)}
                            title="Hapus Kost"
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Master Data FAQ Basis Pengetahuan Bot (D5) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-[#5B21B6]" />
          <h3 className="text-base font-bold text-slate-900">
            Master Data FAQ Basis Pengetahuan Bot (D5)
          </h3>
        </div>

        <form onSubmit={handleFaqSubmit} className="mt-4 grid gap-3 sm:grid-cols-12">
          <input
            type="text"
            required
            placeholder="Kata kunci (misal: parkir,wifi)"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-3"
          />
          <input
            type="text"
            required
            placeholder="Pertanyaan cepat (muncul di Chatbot)"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-4"
          />
          <input
            type="text"
            required
            placeholder="Jawaban otomatis Bot..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-3"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#5B21B6] px-3 py-2 text-xs font-bold text-white hover:bg-[#4C1D95] sm:col-span-2"
          >
            <PlusCircle className="h-4 w-4" /> Tambah FAQ
          </button>
        </form>

        <div className="mt-4 space-y-2">
          {faqs.map((f) => (
            <div
              key={f.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
            >
              <div>
                <p className="text-xs font-bold text-slate-800">{f.question}</p>
                <p className="mt-0.5 text-xs text-slate-600">{f.answer}</p>
                <p className="mt-1 text-[10px] font-semibold text-slate-400">
                  Keywords: {f.keyword}
                </p>
              </div>
              <button
                onClick={() => onDeleteFaq(f.id)}
                title="Hapus FAQ"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
