import { useState } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { formatRupiah } from '../data/mockKosts';

const QUICK_PROMPTS = [
  'Cari kost hening buat nugas',
  'Kost pet-friendly & bebas jam malam',
  'Bagaimana cara pembayaran sewa?',
  'Bagaimana rincian biaya listrik & air?',
  'Apakah survey berbayar?',
];

export default function ChatbotWidget({ kosts, faqs = [], onSelectKost }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Halo! Saya Asisten KostMatch yang siap membantumu kapan saja. Tanyakan apa pun seputar kost, gaya hidup, tips hemat anak kost, atau cara pembayaran langsung via chat—pasti saya jawab dengan ramah & positif!',
    },
  ]);

  const dynamicPrompts =
    faqs.length > 0
      ? [
          'Cari kost hening buat nugas',
          'Bagaimana cara pembayaran sewa?',
          ...faqs.map((f) => f.question),
        ]
      : QUICK_PROMPTS;

  function generateBotReply(query) {
    const q = query.toLowerCase();

    // 1. Sapaan & ucapan terima kasih
    if (/^(halo|hai|hi|hei|assalamualaikum|pagi|siang|sore|malam)\b/.test(q)) {
      return {
        text: 'Halo juga! Semoga harimu menyenangkan. Saya siap bantu carikan kost yang paling nyaman untukmu. Kamu lagi cari kost dengan kriteria seperti apa? (Misal: hening buat nugas, pet-friendly, atau dekat kampus).',
      };
    }

    if (q.includes('makasih') || q.includes('terima kasih') || q.includes('thanks')) {
      return {
        text: 'Sama-sama! Senang sekali bisa membantu. Semoga kamu segera menemukan kost impian yang bikin betah dan produktif ya!',
      };
    }

    // 2. Cek Master Data FAQ (D5) dari Database / Admin
    for (const faq of faqs) {
      const keys = String(faq.keyword || '')
        .toLowerCase()
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (q === faq.question.toLowerCase() || keys.some((k) => q.includes(k))) {
        return { text: faq.answer };
      }
    }

    // 3. Pembayaran langsung via Chat (tidak di website)
    if (
      q.includes('bayar') ||
      q.includes('transfer') ||
      q.includes('dp') ||
      q.includes('rekening') ||
      q.includes('qris') ||
      q.includes('tunai') ||
      q.includes('cash')
    ) {
      return {
        text: 'Di KostMatch, pembayaran sewa atau DP TIDAK dilakukan di dalam website demi keamanan & kenyamananmu. Jika sudah cocok setelah survey, silakan selesaikan pembayaran langsung via Chat WhatsApp dengan pemilik kost! Kamu juga bisa pakai Kalkulator Biaya di Detail Kost agar semua rinciannya transparan.',
      };
    }

    if (q.includes('survey')) {
      return {
        text: 'Pengajuan jadwal survey onsite di KostMatch 100% GRATIS tanpa biaya di website. Kamu bisa pilih tanggal & jam di halaman Detail Kost, lalu pantau persetujuannya di menu Survey Saya.',
      };
    }

    if (
      q.includes('biaya') ||
      q.includes('air') ||
      q.includes('listrik') ||
      q.includes('token') ||
      q.includes('deposit')
    ) {
      return {
        text: 'Tenang, semua kost di sini transparan! Di halaman Detail Kost ada Kalkulator Estimasi Biaya Total (sewa pokok + listrik + air + kebersihan + elektronik tambahan + deposit) agar tidak ada biaya tersembunyi.',
      };
    }

    if (q.includes('ulasan') || q.includes('review') || q.includes('rating')) {
      return {
        text: 'Ulasan di KostMatch terjamin jujur dan objektif karena hanya bisa diisi oleh penyewa sah yang sudah disahkan oleh pemilik kost.',
      };
    }

    // 4. Pertanyaan umum / curhat / motivasi kuliah & anak kost (selalu dijawab positif)
    if (
      q.includes('capek') ||
      q.includes('pusing') ||
      q.includes('bingung') ||
      q.includes('stres') ||
      q.includes('kuliah') ||
      q.includes('skripsi') ||
      q.includes('semangat')
    ) {
      return {
        text: 'Tetap semangat ya! Proses kuliah atau cari tempat tinggal memang kadang melelahkan, tapi kamu pasti bisa melewatinya. Istirahat yang cukup, dan biar saya bantu carikan kost dengan lingkungan yang tenang supaya kamu makin nyaman belajar & istirahat:',
        recommendations: kosts.filter((k) => k.status === 'READY').slice(0, 2),
      };
    }

    if (
      q.includes('siapa') ||
      q.includes('apa itu') ||
      q.includes('bantuan') ||
      q.includes('cara')
    ) {
      return {
        text: 'Saya Asisten Virtual KostMatch! Saya bisa bantu mencarikan kost yang READY sesuai gaya hidupmu, menjelaskan rincian biaya, hingga panduan survey gratis & pembayaran langsung via chat WhatsApp pemilik.',
      };
    }

    // 5. Pencarian kost READY berdasarkan gaya hidup
    const readyKosts = kosts.filter((k) => k.status === 'READY');
    const isSpecificSearch =
      q.includes('kost') ||
      q.includes('kamar') ||
      q.includes('pet') ||
      q.includes('kucing') ||
      q.includes('hewan') ||
      q.includes('jam malam') ||
      q.includes('bebas') ||
      q.includes('24') ||
      q.includes('hening') ||
      q.includes('nugas') ||
      q.includes('tenang') ||
      q.includes('putri') ||
      q.includes('putra') ||
      q.includes('murah') ||
      q.includes('dekat') ||
      q.includes('dapur') ||
      q.includes('parkir');

    if (isSpecificSearch) {
      const matched = readyKosts.filter((k) => {
        if (q.includes('pet') || q.includes('kucing') || q.includes('hewan')) {
          return k.lifestyle.petFriendly;
        }
        if (q.includes('jam malam') || q.includes('bebas') || q.includes('24')) {
          return k.lifestyle.bebasJamMalam;
        }
        if (q.includes('hening') || q.includes('nugas') || q.includes('tenang')) {
          return k.lifestyle.lingkunganHening;
        }
        if (q.includes('dapur')) return k.lifestyle.dapurBersama;
        if (q.includes('parkir')) return k.lifestyle.parkirMobilMotor;
        if (q.includes('putri') || q.includes('cewek')) return k.gender === 'Putri';
        if (q.includes('putra') || q.includes('cowok')) return k.gender === 'Putra';
        if (q.includes('murah')) return k.baseRent <= 1000000;
        return true;
      });

      if (matched.length > 0) {
        return {
          text: `Kabar baik! Ada ${matched.length} kost READY yang cocok untukmu:`,
          recommendations: matched.slice(0, 3),
        };
      }
    }

    // 6. Catch-all positif untuk pertanyaan apa pun
    return {
      text: `Pertanyaan yang bagus! Apa pun kebutuhanmu, semoga selalu diberi kelancaran ya. Di KostMatch, kamu bisa langsung pilih kost yang nyaman, cek estimasi biaya, ajukan survey gratis, dan kalau mau bayar cukup langsung lewat chat WhatsApp dengan pemiliknya. Ini beberapa rekomendasi kost READY yang bisa kamu lihat:`,
      recommendations: readyKosts.slice(0, 2),
    };
  }

  function handleSend(textToSend) {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;

    const userMsg = { id: Date.now(), sender: 'user', text: trimmed };
    const reply = generateBotReply(trimmed);
    const botMsg = {
      id: Date.now() + 1,
      sender: 'bot',
      text: reply.text,
      recommendations: reply.recommendations,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setInput('');
  }

  return (
    <div className="fixed right-3 bottom-18 z-40 lg:right-5 lg:bottom-5">
      {open && (
        <div className="mb-2.5 flex h-[410px] w-[calc(100vw-1.5rem)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#5B21B6] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-200" />
              <div>
                <p className="text-sm font-bold">Asisten KostMatch</p>
                <p className="text-[10px] text-orange-100">
                  Rekomendasi Gaya Hidup & FAQ
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3.5 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#5B21B6] text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.recommendations && (
                  <div className="mt-2 w-full space-y-1.5">
                    {msg.recommendations.map((kost) => (
                      <button
                        key={kost.id}
                        onClick={() => onSelectKost(kost)}
                        className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-left transition hover:bg-emerald-100"
                      >
                        <div>
                          <p className="font-bold text-[#5B21B6]">{kost.name}</p>
                          <p className="text-[11px] text-emerald-700">
                            {formatRupiah(kost.baseRent)}/bln • {kost.status}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-700">
                          Lihat →
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2">
            {dynamicPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => handleSend(qp)}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-emerald-400 hover:text-emerald-700"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              type="text"
              placeholder="Tanya kriteria kost..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#5B21B6] focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#5B21B6] text-white hover:bg-[#4C1D95]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Bubble */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Tutup Chat Asisten' : 'Tanya Asisten'}
        className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#5B21B6] px-3 text-xs font-bold text-white shadow-lg transition hover:scale-105 hover:bg-[#4C1D95] lg:h-auto lg:gap-2 lg:px-4 lg:py-3 lg:text-sm"
      >
        <MessageSquare className="h-5 w-5 text-amber-200" />
        <span className="hidden lg:inline">{open ? 'Tutup Chat' : 'Tanya Asisten'}</span>
      </button>
    </div>
  );
}
