
import React, { useState } from 'react';
import { Gavel, Lock, User, Eye, EyeOff, Loader2, ShieldCheck, Mail, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onLogin: (status: boolean) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [view, setView] = useState<'login' | 'forgot'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [emailForgot, setEmailForgot] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Mengambil kredensial dari localStorage atau default
    const storedUser = localStorage.getItem('pa_gresik_admin_user') || 'bendahara';
    const storedPass = localStorage.getItem('pa_gresik_admin_pass') || '123456';

    setTimeout(() => {
      if (username === storedUser && password === storedPass) {
        onLogin(true);
      } else {
        setError('Kombinasi Username atau Password salah.');
        setIsLoading(false);
      }
    }, 1200);
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    const storedEmail = localStorage.getItem('pa_gresik_admin_email') || 'admin@pa-gresik.go.id';

    setTimeout(() => {
      if (emailForgot.toLowerCase() === storedEmail.toLowerCase()) {
        setSuccessMsg(`Link reset password telah dikirim ke email: ${storedEmail}`);
        setIsLoading(false);
      } else {
        setError('Email tidak terdaftar di sistem.');
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-pa-blue-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dekorasi Latar Belakang */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-pa-yellow opacity-10 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pa-blue-dark opacity-10 rounded-full blur-[120px]"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden flex flex-col backdrop-blur-sm">
          {/* Header Login */}
          <div className="bg-pa-blue-dark p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-pa-blue-dark to-black opacity-50"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="bg-pa-yellow p-4 rounded-2xl shadow-xl mb-4 rotate-3">
                <Gavel className="w-10 h-10 text-pa-blue-dark" />
              </div>
              <h1 className="text-xl font-black text-white tracking-tight">SI-GAJI DIGITAL</h1>
              <p className="text-pa-yellow text-[10px] font-bold uppercase tracking-[0.3em] mt-1">PA Gresik Kelas IA</p>
            </div>
          </div>

          {/* Body */}
          <div className="p-10">
            {view === 'login' ? (
              <>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-pa-blue-dark">Selamat Datang</h2>
                  <p className="text-slate-400 text-sm mt-1">Silakan masuk untuk mengelola payroll.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                  {error && (
                    <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                      <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                      <span className="text-xs font-bold text-rose-700 uppercase tracking-tight">{error}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Username</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pa-blue-dark transition-colors">
                        <User className="w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Masukkan username"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                      <button 
                        type="button" 
                        onClick={() => setView('forgot')}
                        className="text-[10px] font-black text-pa-blue-dark hover:text-pa-yellow uppercase tracking-widest transition-colors"
                      >
                        Lupa Password?
                      </button>
                    </div>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pa-blue-dark transition-colors">
                        <Lock className="w-5 h-5" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-12 py-4 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-pa-blue-dark transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-pa-blue-dark text-white font-bold py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:bg-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 group overflow-hidden relative"
                  >
                    <div className="absolute inset-0 bg-pa-yellow opacity-0 group-hover:opacity-5 translate-x-[-100%] group-hover:translate-x-0 transition-all duration-500"></div>
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <span>Masuk Ke Dashboard</span>
                        <ShieldCheck className="w-5 h-5 text-pa-yellow" />
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="mb-8">
                  <button 
                    onClick={() => { setView('login'); setError(''); setSuccessMsg(''); }}
                    className="flex items-center gap-2 text-pa-blue-dark hover:text-pa-yellow transition-colors mb-4 text-xs font-bold uppercase tracking-widest"
                  >
                    <ArrowLeft className="w-4 h-4" /> Kembali ke Login
                  </button>
                  <h2 className="text-2xl font-bold text-pa-blue-dark">Lupa Password?</h2>
                  <p className="text-slate-400 text-sm mt-1">Masukkan email pemulihan Anda untuk menerima link reset password.</p>
                </div>

                <form onSubmit={handleForgot} className="space-y-6">
                  {error && (
                    <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                      <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                      <span className="text-xs font-bold text-rose-700 uppercase tracking-tight">{error}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-bold text-emerald-700 uppercase tracking-tight leading-relaxed">{successMsg}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Pemulihan</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pa-blue-dark transition-colors">
                        <Mail className="w-5 h-5" />
                      </div>
                      <input
                        type="email"
                        required
                        value={emailForgot}
                        onChange={(e) => setEmailForgot(e.target.value)}
                        placeholder="Masukkan email"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !!successMsg}
                    className="w-full bg-pa-blue-dark text-white font-bold py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:bg-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 group overflow-hidden relative"
                  >
                    <div className="absolute inset-0 bg-pa-yellow opacity-0 group-hover:opacity-5 translate-x-[-100%] group-hover:translate-x-0 transition-all duration-500"></div>
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <span>Kirim Link Pemulihan</span>
                        <ShieldCheck className="w-5 h-5 text-pa-yellow" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            <div className="mt-10 pt-8 border-t border-slate-100 text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] leading-relaxed">
                Akses Terbatas Hanya Untuk Bendahara<br />
                & Administrator Pengadilan Agama Gresik
              </p>
            </div>
          </div>
        </div>
        
        {/* Info Hint for Demo */}
        <div className="mt-6 text-center">
          <p className="text-[9px] text-pa-blue-dark/30 font-bold uppercase tracking-widest">
            {view === 'login' ? 'Hint: bendahara / 123456' : 'Hint: admin@pa-gresik.go.id'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
