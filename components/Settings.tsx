
import React, { useState } from 'react';
import { User, Lock, Save, CheckCircle2, ShieldAlert, KeyRound, Mail } from 'lucide-react';

const Settings: React.FC = () => {
  const [username, setUsername] = useState(() => localStorage.getItem('pa_gresik_admin_user') || 'bendahara');
  const [email, setEmail] = useState(() => localStorage.getItem('pa_gresik_admin_email') || 'admin@pa-gresik.go.id');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setMessage({ text: 'Username tidak boleh kosong.', type: 'error' });
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setMessage({ text: 'Email tidak valid.', type: 'error' });
      return;
    }
    localStorage.setItem('pa_gresik_admin_user', username);
    localStorage.setItem('pa_gresik_admin_email', email);
    setMessage({ text: 'Profil akun berhasil diperbarui.', type: 'success' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    const currentPass = localStorage.getItem('pa_gresik_admin_pass') || '123456';

    if (password !== currentPass) {
      setMessage({ text: 'Password saat ini salah.', type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ text: 'Konfirmasi password baru tidak cocok.', type: 'error' });
      return;
    }
    if (newPassword.length < 4) {
      setMessage({ text: 'Password baru minimal 4 karakter.', type: 'error' });
      return;
    }

    localStorage.setItem('pa_gresik_admin_pass', newPassword);
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setMessage({ text: 'Password berhasil diperbarui.', type: 'success' });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-pa-blue-dark">Pengaturan Keamanan Akun</h2>
        <p className="text-slate-500 font-medium">Kelola akses bendahara dan administrator sistem SI-GAJI.</p>
      </header>

      {message && (
        <div className={`mb-6 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
          message.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          <span className="text-sm font-bold uppercase tracking-tight">{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Update Profile (Username & Email) */}
        <div className="bg-white rounded-3xl border border-pa-blue-dark/5 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 bg-pa-blue-dark text-white">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pa-yellow rounded-lg">
                <User className="w-5 h-5 text-pa-blue-dark" />
              </div>
              <h3 className="font-bold text-sm uppercase tracking-widest">Profil Pengelola</h3>
            </div>
          </div>
          <form onSubmit={handleUpdateProfile} className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Username</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Pemulihan</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@pa-gresik.go.id"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-pa-blue-dark text-white font-bold py-3.5 rounded-2xl shadow-lg hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Simpan Profil
            </button>
          </form>
        </div>

        {/* Update Password */}
        <div className="bg-white rounded-3xl border border-pa-blue-dark/5 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 bg-pa-blue-dark text-white">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pa-yellow rounded-lg">
                <KeyRound className="w-5 h-5 text-pa-blue-dark" />
              </div>
              <h3 className="font-bold text-sm uppercase tracking-widest">Ubah Password</h3>
            </div>
          </div>
          <form onSubmit={handleUpdatePassword} className="p-8 space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Password Saat Ini</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Password Baru</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Konfirmasi Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-pa-yellow focus:bg-white transition-all shadow-inner"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-pa-blue-dark text-white font-bold py-3.5 rounded-2xl shadow-lg hover:bg-black transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
            >
              <Save className="w-4 h-4" />
              Simpan Password Baru
            </button>
          </form>
        </div>
      </div>

      <div className="mt-12 bg-pa-yellow/10 border border-pa-yellow/20 p-8 rounded-[2.5rem] flex gap-6 items-center">
        <div className="w-16 h-16 bg-pa-yellow rounded-2xl flex items-center justify-center shadow-xl rotate-3 shrink-0">
          <ShieldAlert className="w-8 h-8 text-pa-blue-dark" />
        </div>
        <div>
          <h4 className="text-lg font-black text-pa-blue-dark mb-1 uppercase tracking-tight">Perhatian Keamanan</h4>
          <p className="text-sm text-pa-blue-dark/70 leading-relaxed font-medium">
            Email pemulihan digunakan untuk mengirimkan link reset password jika Anda lupa kredensial login. Pastikan email yang didaftarkan aktif dan dapat diakses.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
