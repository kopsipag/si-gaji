
import React from 'react';
import { CombinedEntry } from './CombinedSlipForm';
import { DeductionComponents } from '../types';

const CombinedSlipPreview: React.FC<{ entry: CombinedEntry }> = ({ entry }) => {
  // Ambil data bendahara dari Referensi
  const savedBendahara = localStorage.getItem('pa_gresik_ref_bendahara');
  const bendaharas = savedBendahara ? JSON.parse(savedBendahara) : [];
  const bendahara = bendaharas.length > 0 ? bendaharas[0] : { 
    nama: 'H. MOHAMMAD ANWAR, S.H.', 
    nip: '196805121992031002', 
    jabatan: 'Bendahara Pengeluaran' 
  };

  // Gaji Calculations
  const gajiEarningsTotal = entry.gaji ? (Object.values(entry.gaji.earnings) as number[]).reduce((a, b) => a + b, 0) : 0;
  
  // Pisahkan Potongan Gaji (GPP)
  const mandatoryKeys = ['potpfk10', 'potpfk2', 'potpph', 'potswru', 'potkelbt', 'potlain', 'pottabru', 'bpjs', 'bpjs2'];
  const gajiDeductions = entry.gaji?.deductions || {} as DeductionComponents;
  
  const totalMandatory = mandatoryKeys.reduce((acc, key) => acc + (gajiDeductions[key as keyof DeductionComponents] || 0), 0);
  
  const internalKeys = Object.keys(gajiDeductions).filter(k => !mandatoryKeys.includes(k));
  const totalInternal = internalKeys.reduce((acc, key) => acc + (gajiDeductions[key as keyof DeductionComponents] || 0), 0);
  
  const gajiNetto = entry.gaji ? (gajiEarningsTotal - (totalMandatory + totalInternal)) : 0;
  
  // Tukin Calculations
  const tukinNetto = entry.tukin ? entry.tukin.netto : 0;
  
  // Grand Total
  const grandTotal = gajiNetto + tukinNetto;

  const deductionLabels: Record<string, string> = {
    pphim: 'PPHIM', iuranDyk: 'Iuran DYK', ipaspi: 'IPASPI', arisanPa: 'Arisan PA/PN',
    arisanPaguyuban: 'Arisan Paguyuban', ptwp: 'PTWP', ikahi: 'IKAHI',
    angsuranDyk: 'Angsuran DYK', danaSosialDyk: 'D. Sosial DYK', baznas: 'NH/Baznas',
    simWajibKop: 'Simp. Wajib Koperasi', angsKopGaji: 'Angs. Kop. Gaji',
    angsKopTukin: 'Angs. Kop. Tukin', tabKurban: 'Tab. Kurban',
    tabHariRaya: 'Tab. Hari Raya'
  };

  return (
    <div className="bg-white p-12 max-w-5xl mx-auto shadow-2xl border-t-[12px] border-emerald-950 print:shadow-none print:p-0 print:border-t-0 font-serif">
      <div className="border-b-2 border-slate-900 pb-6 mb-8">
        <div className="text-center">
          <h1 className="text-xl font-bold uppercase tracking-tight">Mahkamah Agung Republik Indonesia</h1>
          <h2 className="text-2xl font-black uppercase text-emerald-900">Pengadilan Agama Gresik Kelas IA</h2>
          <p className="text-xs text-slate-500 font-medium mt-1 italic">Jl. Dr. Wahidin Sudirohusodo No.45, Gresik, Jawa Timur 61161</p>
        </div>
      </div>

      <div className="text-center mb-10">
        <h3 className="text-2xl font-bold underline decoration-2 underline-offset-4">DAFTAR RINCIAN PENGHASILAN BULANAN (GABUNGAN)</h3>
        <p className="text-slate-600 font-bold uppercase tracking-[0.2em] text-sm mt-2">Periode: {entry.month} {entry.year}</p>
      </div>

      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8 grid grid-cols-2 gap-y-2 gap-x-12 text-xs">
        <div className="flex gap-4"><span className="w-32 text-slate-500 font-bold uppercase">Nama Pegawai</span><span className="font-bold">: {entry.employee.name}</span></div>
        <div className="flex gap-4"><span className="w-32 text-slate-500 font-bold uppercase">NIP</span><span className="font-mono">: {entry.employee.nip}</span></div>
        <div className="flex gap-4"><span className="w-32 text-slate-500 font-bold uppercase">Pangkat/Gol</span><span>: {entry.employee.rank}</span></div>
        <div className="flex gap-4"><span className="w-32 text-slate-500 font-bold uppercase">Jabatan</span><span>: {entry.employee.position}</span></div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-10">
        {/* Kolom Kiri: Gaji Satker (GPP) + Potongan */}
        <div className="space-y-6">
          <div className="border-b-2 border-emerald-800 pb-2">
            <h4 className="text-sm font-black text-emerald-900 uppercase tracking-widest">I. Rincian Gaji & Potongan GPP</h4>
          </div>
          {entry.gaji ? (
            <div className="space-y-2 text-xs">
               <div className="flex justify-between"><span>Gaji Pokok</span><span className="font-mono">Rp {entry.gaji.earnings.gjpokok.toLocaleString('id-ID')}</span></div>
               <div className="flex justify-between"><span>Tunj. Keluarga</span><span className="font-mono">Rp {((entry.gaji.earnings.tjistri + entry.gaji.earnings.tjanak) as number).toLocaleString('id-ID')}</span></div>
               <div className="flex justify-between"><span>Tunj. Jabatan</span><span className="font-mono">Rp {((entry.gaji.earnings.tjstruk + entry.gaji.earnings.tjfungs) as number).toLocaleString('id-ID')}</span></div>
               <div className="flex justify-between"><span>Tunj. Pangan</span><span className="font-mono">Rp {entry.gaji.earnings.tjberas.toLocaleString('id-ID')}</span></div>
               <div className="flex justify-between"><span>Tunjangan Lainnya</span><span className="font-mono">Rp {((entry.gaji.earnings.tjdaerah + entry.gaji.earnings.tjlain + entry.gaji.earnings.pembul) as number).toLocaleString('id-ID')}</span></div>
               <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-emerald-800">
                  <span>TOTAL BRUTO GAJI</span><span className="font-mono">Rp {gajiEarningsTotal.toLocaleString('id-ID')}</span>
               </div>
               
               <div className="pt-4 border-t border-slate-100">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Potongan GPP Wajib</span>
                  <div className="space-y-1 text-rose-700 italic">
                    <div className="flex justify-between"><span>Pajak PPh 21</span><span className="font-mono">- Rp {entry.gaji.deductions.potpph.toLocaleString('id-ID')}</span></div>
                    <div className="flex justify-between"><span>IWP 10% / PFK</span><span className="font-mono">- Rp {(entry.gaji.deductions.potpfk10 + entry.gaji.deductions.potpfk2).toLocaleString('id-ID')}</span></div>
                    <div className="flex justify-between"><span>BPJS Kes/JKK/JKM</span><span className="font-mono">- Rp {(entry.gaji.deductions.bpjs + entry.gaji.deductions.bpjs2).toLocaleString('id-ID')}</span></div>
                    <div className="flex justify-between"><span>Pot. GPP Lainnya</span><span className="font-mono">- Rp {(entry.gaji.deductions.potswru + entry.gaji.deductions.potkelbt + entry.gaji.deductions.pottabru + entry.gaji.deductions.potlain).toLocaleString('id-ID')}</span></div>
                  </div>
               </div>

               <div className="pt-2 border-t-2 border-emerald-800 flex justify-between font-black text-sm text-emerald-900">
                  <span>NETTO GAJI (A)</span><span className="font-mono">Rp {(gajiEarningsTotal - totalMandatory).toLocaleString('id-ID')}</span>
               </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">Data gaji tidak tersedia untuk periode ini.</p>
          )}
        </div>

        {/* Kolom Kanan: Tunjangan Kinerja (Remun) */}
        <div className="space-y-6">
           <div className="border-b-2 border-amber-700 pb-2">
            <h4 className="text-sm font-black text-amber-900 uppercase tracking-widest">II. Rincian Remunerasi (Tukin)</h4>
          </div>
          {entry.tukin ? (
            <div className="space-y-2 text-xs">
               <div className="flex justify-between"><span>Tunjangan Kinerja Dasar</span><span className="font-mono">Rp {entry.tukin.tunjanganDasar.toLocaleString('id-ID')}</span></div>
               <div className="flex justify-between"><span>Tunjangan Pajak (PPh)</span><span className="font-mono">Rp {entry.tukin.tunjanganPph.toLocaleString('id-ID')}</span></div>
               <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-amber-800">
                  <span>Grade {entry.tukin.grade} - Total Bruto</span><span className="font-mono">Rp {entry.tukin.bruto.toLocaleString('id-ID')}</span>
               </div>
               <div className="pt-4 space-y-1 text-rose-700 italic">
                  <div className="flex justify-between"><span>Potongan Absensi/Kinerja</span><span className="font-mono">- Rp {entry.tukin.totalPotongan.toLocaleString('id-ID')}</span></div>
                  <div className="flex justify-between"><span>Potongan Pajak (PPh)</span><span className="font-mono">- Rp {entry.tukin.potonganPph.toLocaleString('id-ID')}</span></div>
               </div>
               <div className="pt-2 border-t-2 border-amber-800 flex justify-between font-black text-sm text-amber-900">
                  <span>NETTO TUKIN (B)</span><span className="font-mono">Rp {entry.tukin.netto.toLocaleString('id-ID')}</span>
               </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">Data tunjangan kinerja tidak tersedia.</p>
          )}
        </div>
      </div>

      {/* Rincian Potongan Internal (Lainnya) */}
      <div className="mb-10">
        <div className="border-b-2 border-rose-900 pb-2 mb-4">
          <h4 className="text-sm font-black text-rose-900 uppercase tracking-widest">III. Rincian Potongan Internal & Organisasi</h4>
        </div>
        <div className="bg-rose-50/30 p-4 rounded-2xl border border-rose-100 grid grid-cols-2 md:grid-cols-3 gap-4">
          {entry.gaji ? (
            internalKeys.map(key => {
              const val = entry.gaji?.deductions[key as keyof DeductionComponents] || 0;
              if (val === 0) return null;
              return (
                <div key={key} className="flex justify-between text-[11px] border-b border-rose-100 pb-1 last:border-0">
                  <span className="text-slate-600 font-medium">{deductionLabels[key] || key}</span>
                  <span className="font-mono font-bold text-rose-900">Rp {val.toLocaleString('id-ID')}</span>
                </div>
              );
            })
          ) : null}
          {totalInternal === 0 && <p className="text-[11px] text-slate-400 italic col-span-full">Tidak ada potongan internal terdaftar.</p>}
        </div>
        <div className="flex justify-end mt-4">
          <div className="flex gap-4 items-center px-6 py-2 bg-rose-900 text-white rounded-xl">
             <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Total Potongan Internal (C)</span>
             <span className="text-lg font-black font-mono">Rp {totalInternal.toLocaleString('id-ID')}</span>
          </div>
        </div>
      </div>

      <div className="bg-emerald-950 text-white p-10 rounded-3xl flex justify-between items-center mb-16 shadow-2xl ring-8 ring-emerald-50">
        <div>
          <h3 className="text-xs font-bold opacity-70 uppercase tracking-[0.4em] mb-2">Total Take Home Pay Sebenarnya (A + B - C)</h3>
          <p className="text-xs font-medium text-emerald-400 italic leading-tight">Penghasilan Bersih Akhir Setelah Seluruh Potongan Wajib & Internal</p>
        </div>
        <div className="text-right">
          <span className="text-5xl font-black font-mono">Rp {grandTotal.toLocaleString('id-ID')}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-20">
        <div className="text-center">
            <p className="text-sm mb-24 text-slate-700 italic">Diterima Oleh,</p>
            <p className="text-sm font-bold underline">{entry.employee.name}</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold mt-1">Pegawai Yang Bersangkutan</p>
        </div>
        <div className="text-center">
            <p className="text-sm mb-24 text-slate-700">Gresik, {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
            {/* Fix: removed trailing brace that caused syntax error */}
            <p className="text-sm font-bold underline">{bendahara.nama}</p>
            <p className="text-xs text-slate-500 uppercase font-bold mt-1">NIP. {bendahara.nip}</p>
            <p className="text-[10px] text-slate-400 mt-1 italic font-medium">{bendahara.jabatan}</p>
        </div>
      </div>

      <div className="mt-20 pt-8 border-t-2 border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-emerald-700 rounded-full"></div>
          <span>Slip Gabungan Digital Terpadu - PA Gresik Kelas IA</span>
        </div>
        <span className="font-mono bg-slate-50 px-3 py-1.5 rounded-full">TRANS-ID: {Math.random().toString(36).substring(2, 12).toUpperCase()}</span>
      </div>
    </div>
  );
};

export default CombinedSlipPreview;
