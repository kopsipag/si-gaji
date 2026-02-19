
import React from 'react';
import { Employee, SalaryComponents, DeductionComponents } from '../types';

interface PayslipPreviewProps {
  employee: Employee;
  month: string;
  year: number;
  earnings: SalaryComponents;
  deductions: DeductionComponents;
}

const PayslipPreview: React.FC<PayslipPreviewProps> = ({ employee, month, year, earnings, deductions }) => {
  const totalEarnings = (Object.values(earnings) as number[]).reduce((a, b) => a + b, 0);
  
  // Ambil data bendahara dari Referensi
  const savedBendahara = localStorage.getItem('pa_gresik_ref_bendahara');
  const bendaharas = savedBendahara ? JSON.parse(savedBendahara) : [];
  const bendahara = bendaharas.length > 0 ? bendaharas[0] : { 
    nama: 'H. MOHAMMAD ANWAR, S.H.', 
    nip: '196805121992031002', 
    jabatan: 'Bendahara Pengeluaran' 
  };

  // Pisahkan potongan wajib dan potongan internal
  const mandatoryKeys = ['potpfk10', 'potpfk2', 'potpph', 'potswru', 'potkelbt', 'potlain', 'pottabru', 'bpjs', 'bpjs2'];
  const totalMandatory = mandatoryKeys.reduce((acc, key) => acc + (deductions[key as keyof DeductionComponents] || 0), 0);
  
  const internalKeys = Object.keys(deductions).filter(k => !mandatoryKeys.includes(k));
  const totalInternal = internalKeys.reduce((acc, key) => acc + (deductions[key as keyof DeductionComponents] || 0), 0);
  
  const totalDeductions = totalMandatory + totalInternal;
  const netSalary = totalEarnings - totalDeductions;

  const deductionLabels: Record<string, string> = {
    pphim: 'PPHIM', iuranDyk: 'Iuran DYK', ipaspi: 'IPASPI', arisanPa: 'Arisan PA/PN',
    arisanPaguyuban: 'Arisan Paguyuban', ptwp: 'PTWP', ikahi: 'IKAHI',
    angsuranDyk: 'Angsuran DYK', danaSosialDyk: 'D. Sosial DYK', baznas: 'NH/Baznas',
    simWajibKop: 'Simp. Wajib Koperasi', angsKopGaji: 'Angs. Kop. Gaji',
    angsKopTukin: 'Angs. Kop. Tukin', tabKurban: 'Tab. Kurban',
    tabHariRaya: 'Tab. Hari Raya'
  };

  return (
    <div className="bg-white p-10 max-w-4xl mx-auto shadow-2xl border-t-[12px] border-pa-blue-dark print:shadow-none print:p-0 print:border-t-0 font-serif">
      <div className="border-b-2 border-pa-blue-dark pb-6 mb-8">
        <div className="text-center">
          <h1 className="text-lg font-bold uppercase text-pa-blue-dark">Mahkamah Agung Republik Indonesia</h1>
          <h2 className="text-xl font-black uppercase text-pa-blue-dark leading-tight">Pengadilan Agama Gresik Kelas IA</h2>
          <p className="text-[10px] text-slate-500 mt-1 italic font-sans">Jl. Dr. Wahidin Sudirohusodo No.45, Gresik, Jawa Timur 61161</p>
        </div>
      </div>

      <div className="text-center mb-8 font-sans">
        <h3 className="text-lg font-bold underline decoration-pa-yellow decoration-4 underline-offset-8 text-pa-blue-dark">SLIP GAJI & RINCIAN POTONGAN</h3>
        <p className="text-slate-600 font-bold uppercase tracking-[0.3em] text-[10px] mt-4">Bulan: {month} {year}</p>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-1 mb-8 bg-pa-blue-bg p-5 rounded-2xl border border-pa-blue-dark/10 text-[11px] font-sans">
        <div className="flex gap-2"><span className="w-24 text-slate-400 font-bold uppercase">Nama Pegawai</span><span className="font-bold text-pa-blue-dark">: {employee.name}</span></div>
        <div className="flex gap-2"><span className="w-24 text-slate-400 font-bold uppercase">NIP</span><span className="text-pa-blue-dark font-mono">: {employee.nip}</span></div>
        <div className="flex gap-2"><span className="w-24 text-slate-400 font-bold uppercase">Pangkat/Gol</span><span className="text-pa-blue-dark">: {employee.rank}</span></div>
        <div className="flex gap-2"><span className="w-24 text-slate-400 font-bold uppercase">Jabatan</span><span className="text-pa-blue-dark">: {employee.position}</span></div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8 font-sans">
        {/* Kolom Penghasilan */}
        <div>
          <h4 className="font-black text-[10px] border-b-2 border-pa-blue-dark pb-1 mb-3 text-pa-blue-dark uppercase tracking-widest">I. Rincian Penghasilan Bruto</h4>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between"><span>Gaji Pokok</span><span className="font-mono">Rp {earnings.gjpokok.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between"><span>Tj. Keluarga</span><span className="font-mono">Rp {(earnings.tjistri + earnings.tjanak).toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between"><span>Tj. Jabatan</span><span className="font-mono">Rp {(earnings.tjstruk + earnings.tjfungs).toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between"><span>Tj. Kinerja (Remunerasi)</span><span className="font-mono">Rp {earnings.tjkompe.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between"><span>Tj. Pangan (Beras)</span><span className="font-mono">Rp {earnings.tjberas.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between"><span>Lain-lain / Pembulatan</span><span className="font-mono">Rp {(earnings.tjdaerah + earnings.tjlain + earnings.pembul).toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between pt-3 border-t-2 border-pa-blue-dark font-black text-pa-blue-dark mt-3">
              <span className="uppercase text-[10px]">Total Penghasilan (A)</span><span className="font-mono text-sm">Rp {totalEarnings.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>

        {/* Kolom Potongan */}
        <div>
          <h4 className="font-black text-[10px] border-b-2 border-pa-blue-muted pb-1 mb-3 text-pa-blue-muted uppercase tracking-widest">II. Rincian Seluruh Potongan</h4>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between text-pa-blue-muted font-medium italic"><span>PPh 21 (Pajak)</span><span className="font-mono">Rp {deductions.potpph.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between text-pa-blue-muted font-medium italic"><span>IWP 10% / PFK 2%</span><span className="font-mono">Rp {(deductions.potpfk10 + deductions.potpfk2).toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between text-pa-blue-muted font-medium italic"><span>BPJS (Kes/JKK/JKM)</span><span className="font-mono">Rp {(deductions.bpjs + deductions.bpjs2).toLocaleString('id-ID')}</span></div>
            
            {/* Rincian Potongan Internal */}
            <div className="pt-3 border-t border-pa-blue-bg font-bold text-slate-300 uppercase text-[8px] tracking-[0.2em] mt-2 mb-1">Potongan Internal / Organisasi</div>
            <div className="max-h-32 overflow-hidden space-y-1">
              {internalKeys.map(key => {
                const val = deductions[key as keyof DeductionComponents] || 0;
                if (val === 0) return null;
                return (
                  <div key={key} className="flex justify-between text-slate-600 font-medium">
                    <span>{deductionLabels[key] || key}</span>
                    <span className="font-mono text-[10px]">Rp {val.toLocaleString('id-ID')}</span>
                  </div>
                );
              })}
              {totalInternal === 0 && <p className="text-[9px] text-slate-300 italic">Tidak ada potongan internal.</p>}
            </div>
            
            <div className="flex justify-between pt-3 border-t-2 border-pa-blue-muted font-black text-pa-blue-muted mt-3">
              <span className="uppercase text-[10px]">Total Potongan (B)</span><span className="font-mono text-sm">Rp {totalDeductions.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-pa-blue-dark text-white p-8 rounded-3xl flex justify-between items-center mb-10 shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-pa-yellow opacity-5 -skew-x-12 translate-x-full group-hover:translate-x-0 transition-transform duration-700"></div>
        <div className="z-10">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-pa-yellow mb-1">Take Home Pay (THP)</h3>
          <p className="text-[9px] text-white/50 italic font-sans uppercase">Sisa gaji bersih setelah seluruh potongan (A - B)</p>
        </div>
        <div className="text-right z-10"><span className="text-4xl font-black font-mono">Rp {netSalary.toLocaleString('id-ID')}</span></div>
      </div>

      <div className="flex justify-end pr-8 font-sans">
        <div className="text-center w-64">
            <p className="text-xs mb-24 text-slate-700">Gresik, {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
            <p className="text-xs font-bold underline uppercase text-pa-blue-dark leading-tight">{bendahara.nama}</p>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">NIP. {bendahara.nip}</p>
            <p className="text-[9px] text-slate-400 mt-2 italic font-medium uppercase tracking-wider">{bendahara.jabatan}</p>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-pa-blue-bg flex justify-between text-[9px] text-slate-300 font-bold tracking-[0.2em] uppercase font-sans">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-pa-yellow"></div>
          <span>Digital Payroll System • Pengadilan Agama Gresik</span>
        </div>
        <span>TRX-ID: {Math.random().toString(36).substring(2, 10).toUpperCase()}</span>
      </div>
    </div>
  );
};

export default PayslipPreview;
