
import React, { useState } from 'react';
import { Sparkles, Send, Loader2, Bot, User } from 'lucide-react';
import { getFinancialAdvice } from '../services/geminiService';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

const AIConsultant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: 'Halo! Saya Asisten AI SI-GAJI PA Gresik. Ada yang bisa saya bantu terkait gaji, tunjangan, atau perencanaan keuangan Anda?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    
    setIsLoading(true);
    const aiResp = await getFinancialAdvice(userMsg);
    setMessages(prev => [...prev, { role: 'ai', content: aiResp }]);
    setIsLoading(false);
  };

  return (
    <div className="p-8 h-full max-w-4xl mx-auto flex flex-col">
      <header className="mb-8 flex items-center gap-4 bg-pa-blue-dark text-white p-8 rounded-3xl shadow-xl border border-white/10 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-pa-yellow opacity-10 rounded-full -mr-16 -mt-16"></div>
        <div className="w-16 h-16 bg-pa-yellow rounded-2xl flex items-center justify-center shadow-lg rotate-3 z-10">
          <Sparkles className="w-8 h-8 text-pa-blue-dark" />
        </div>
        <div className="z-10">
          <h2 className="text-2xl font-black">Konsultan Finansial AI</h2>
          <p className="text-pa-yellow font-bold uppercase tracking-[0.2em] text-[10px]">Layanan Cerdas Pengadilan Agama Gresik</p>
        </div>
      </header>

      <div className="flex-1 bg-white rounded-3xl border border-pa-blue-dark/5 shadow-sm flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-pa-blue-bg/20">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                  msg.role === 'user' ? 'bg-pa-yellow text-pa-blue-dark shadow-sm' : 'bg-pa-blue-dark text-white shadow-sm'
                }`}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-pa-blue-mid text-white rounded-tr-none' 
                    : 'bg-white text-slate-800 border border-pa-blue-dark/5 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
               <div className="flex gap-3 bg-white p-4 rounded-2xl animate-pulse border border-pa-blue-dark/5">
                <Loader2 className="w-5 h-5 animate-spin text-pa-blue-dark" />
                <span className="text-sm font-medium text-slate-400 italic">Menganalisis...</span>
               </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-pa-blue-dark/5">
          <div className="relative flex items-center gap-3">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Tanya perihal Gaji, Tukin, Pajak atau Pinjaman..."
              className="flex-1 bg-pa-blue-bg border border-pa-blue-dark/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-pa-yellow outline-none pr-16 shadow-inner text-sm transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 bg-pa-blue-dark text-pa-yellow p-3 rounded-xl hover:bg-black transition-all shadow-md disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400 mt-3 font-bold tracking-widest uppercase">Teknologi AI Gemini 3 Pro untuk Transparansi Anggaran</p>
        </div>
      </div>
    </div>
  );
};

export default AIConsultant;
