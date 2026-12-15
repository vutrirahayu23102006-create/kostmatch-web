import { useState } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { formatRupiah } from '../data/mockKosts';

const QUICK_PROMPTS = [
  'Cari kost hening buat nugas',
  'Kost pet-friendly & bebas jam malam',
  'Bagaimana rincian biaya listrik & air?',
  'Apakah survey berbayar?',
  'Bagaimana cara memberi ulasan?',
];

export default function ChatbotWidget({ kosts, faqs = [], onSelectKost }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Halo! Saya Asisten KostMatch. Ceritakan gaya hidupmu (misal: hening untuk nugas, pet-friendly, bebas jam malam, atau listrik include) dan saya rekomendasikan kost yang READY!',
    },
  ]);

  const dynamicPrompts =
    faqs.length > 0
      ? ['Cari kost hening buat nugas', 'Kost pet-friendly & bebas jam malam', ...faqs.map((f) => f.question)]
      : QUICK_PROMPTS;

  function generateBotReply(query) {
    const q = query.toLowerCase();

    // Cek Master Data FAQ (D5) dari Database / Admin
    for (const faq of faqs) {
      const keys = String(faq.keyword || '')
        .toLowerCase()
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (
        q === faq.question.toLowerCase() ||
        keys.some((k) => q.includes(k))
      ) {
        return { text: faq.answer };
      }
    }

    // FAQ Rules (SKPL-F06)
    if (q.includes('survey') || q.includes('bayar') || q.includes('dp')) {
      return {
        text: 'Pengajuan jadwal survey onsite di KostMatch 100% GRATIS tanpa pungutan biaya di sistem. Pembayaran sewa/DP dilakukan langsung ke pemilik setelah kamu cocok saat survey.',
      };
    }

    if (q.includes('biaya') || q.includes('air') || (q.includes('rincian') && q.includes('listrik'))) {
      return {
        text: 'Setiap kost menampilkan Kalkulator Estimasi Biaya Total secara transparan (sewa pokok + listrik token/include + biaya air + kebersihan + deposit awal + elektronik tambahan). Buka "Lihat Detail" pada kost mana saja untuk menghitungnya.',
      };
    }

    if (q.includes('ulasan') || q.includes('review')) {
      return {
        text: 'Ulasan hanya bisa diisi oleh penyewa sah yang statusnya telah disahkan oleh pemilik kost di Dashboard, sehingga ulasan dijamin objektif dan bebas review palsu.',
      };
    }

    // Aturan Bisnis PDF: Hanya merekomendasikan kost berstatus READY
    const readyKosts = kosts.filter((k) => k.status === 'READY');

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
      if (q.includes('listrik') || q.includes('include')) {
        return k.lifestyle.listrikInclude;
      }
      if (q.includes('putri') || q.includes('cewek')) {
        return k.gender === 'Putri';
      }
      if (q.includes('putra') || q.includes('cowok')) {
        return k.gender === 'Putra';
      }
      return true;
    });

    if (matched.length === 0) {
      return {
        text: 'Saat ini belum ada kost READY yang cocok persis dengan kriteria tersebut. Coba ubah kata kunci atau cek semua kost READY di halaman utama.',
      };
    }

    return {
      text: `Ditemukan ${matched.length} kost berstatus READY yang cocok dengan preferensimu:`,
      recommendations: matched.slice(0, 3),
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
    <div className="fixed right-4 bottom-20 z-40 sm:right-5 sm:bottom-5">
      {open && (
        <div className="mb-3 flex h-[430px] w-[330px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[360px]">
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
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-[#5B21B6] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105 hover:bg-[#4C1D95]"
      >
        <MessageSquare className="h-5 w-5 text-amber-200" />
        <span>{open ? 'Tutup Chat' : 'Tanya Asisten'}</span>
      </button>
    </div>
  );
}
