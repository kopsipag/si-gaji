
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Wallet, Users, FileText, TrendingUp } from 'lucide-react';
import { APP_THEME, MONTHS } from '../constants';
import { PayslipEntry, TukinEntry } from '../types';

interface DashboardProps {
  payslipEntries: PayslipEntry[];
  tukinEntries: TukinEntry[];
}

const Dashboard: React.FC<DashboardProps> = ({ payslipEntries, tukinEntries }) => {
  const currentMonth = MONTHS[new Date().getMonth()];
  const currentYear = new Date().getFullYear();

  // Kalkulasi statistik dinamis
  const stats = useMemo(() => {
    const allNips = new Set([
      ...payslipEntries.map(e => e.employee.nip),
      ...tukinEntries.map(e => e.employee.nip)
    ]);

    const gajiThisMonth = payslipEntries.filter(e => e.month === currentMonth && e.year === currentYear);
    const tukinThisMonth = tukinEntries.filter(e => e.month === currentMonth && e.year === currentYear);

    const totalNettoGaji = gajiThisMonth.reduce((sum, e) => {
      const bruto = (Object.values(e.earnings) as number[]).reduce((a, b) => a + b, 0);
      const pot = (Object.values(e.deductions) as number[]).reduce((a, b) => a + b, 0);
      return sum + (bruto - pot);
    }, 0);

    const totalNettoTukin = tukinThisMonth.reduce((sum, e) => sum + e.netto, 0);
    const totalExpense = totalNettoGaji + totalNettoTukin;

    const uniqueSlipsIssued = new Set([
      ...gajiThisMonth.map(e => e.employee.nip),
      ...tukinThisMonth.map(e => e.employee.nip)
    ]);

    return [
      { label: 'Total Pegawai', value: allNips.size.toString(), icon: Users, color: 'bg-pa-blue-dark' },
      { label: 'Pengeluaran Bulan Ini', value: `Rp ${(totalExpense / 1000000).toFixed(1)} Juta`, icon: Wallet, color: 'bg-pa-blue-mid' },
      { label: `Slip Terbit (${currentMonth})`, value: `${uniqueSlipsIssued.size}/${allNips.size}`, icon: FileText, color: 'bg-pa-yellow' },
      { label: 'Database Terarsip', value: (payslipEntries.length + tukinEntries.length).toString(), icon: TrendingUp, color: 'bg-pa-blue-muted text-white' },
    ];
  }, [payslipEntries, tukinEntries, currentMonth, currentYear]);

  // Data grafik 6 bulan terakhir
  const chartData = useMemo(() => {
    const now = new Date();
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = MONTHS[d.getMonth()];
      const y = d.getFullYear();

      const gInM = payslipEntries.filter(e => e.month === m && e.year === y);
      const tInM = tukinEntries.filter(e => e.month === m && e.year === y);

      const sumG = gInM.reduce((sum, e) => {
        const bruto = (Object.values(e.earnings) as number[]).reduce((a, b) => a + b, 0);
        const pot = (Object.values(e.deductions) as number[]).reduce((a, b) => a + b, 0);
        return sum + (bruto - pot);
      }, 0);
      const sumT = tInM.reduce((sum, e) => sum + e.netto, 0);

      result.push({
        name: m.substring(0, 3),
        total: sumG + sumT
      });
    }
    return result;
  }, [payslipEntries, tukinEntries]);

  // Riwayat Aktivitas Terbaru (5 entri terakhir)
  const recentActivities = useMemo(() => {
    const all = [
      ...payslipEntries.map(e => ({ name: e.employee.name, type: 'Gaji GPP', time: 'Arsip Sistem' })),
      ...tukinEntries.map(e => ({ name: e.employee.name, type: 'Tukin / Remun', time: 'Arsip Sistem' }))
    ].slice(-5).reverse();
    return all;
  }, [payslipEntries, tukinEntries]);

  return (
    <div className="p-8">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-pa-blue-dark">Dashboard Analitik Gaji</h2>
        <p className="text-slate-500">Ringkasan aktivitas dan pengeluaran riil Pengadilan Agama Gresik.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-pa-blue-dark/5 flex items-start justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-pa-blue-dark">{stat.value}</p>
            </div>
            <div className={`${stat.color.includes('text') ? stat.color : stat.color + (stat.color === 'bg-pa-yellow' ? ' text-pa-blue-dark' : ' text-white')} p-3 rounded-xl shadow-inner`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-pa-blue-dark/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-pa-blue-dark">Grafik Realisasi Anggaran Gaji</h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">6 Bulan Terakhir</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} tickFormatter={(value) => `Rp ${value/1000000}jt`} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: '#fff'}}
                  formatter={(value: number) => [`Rp ${value.toLocaleString('id-ID')}`, 'Total Pengeluaran']}
                />
                <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? APP_THEME.secondary : APP_THEME.accent} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-pa-blue-dark/5 flex flex-col">
          <h3 className="text-lg font-bold mb-4 text-pa-blue-dark">Aktivitas Terkini</h3>
          <div className="space-y-4 flex-1">
            {recentActivities.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2 opacity-50">
                <FileText className="w-12 h-12" />
                <p className="text-xs italic font-medium">Belum ada aktivitas.</p>
              </div>
            ) : recentActivities.map((activity, i) => (
              <div key={i} className="flex gap-4 pb-4 border-b border-pa-blue-bg last:border-0 last:pb-0">
                <div className={`w-10 h-10 rounded-full ${i % 2 === 0 ? 'bg-pa-yellow/10 text-pa-yellow' : 'bg-pa-blue-mid/10 text-pa-blue-mid'} flex items-center justify-center shrink-0`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-pa-blue-dark truncate" title={activity.name}>{activity.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{activity.type} • {activity.time}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-pa-blue-bg/30 rounded-xl border border-pa-blue-dark/5">
             <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-relaxed">
               Data disinkronkan otomatis dari database lokal browser Anda.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
