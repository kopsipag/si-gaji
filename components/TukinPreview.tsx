
import React from 'react';
import { TukinEntry } from '../types';

const TukinPreview: React.FC<{ entry: TukinEntry }> = ({ entry }) => {
  // Ambil data bendahara dari Referensi
  const savedBendahara = localStorage.getItem('pa_gresik_ref_bendahara');
  const bendaharas = savedBendahara ? JSON.parse(savedBendahara) : [];
  const bendahara = bendaharas.length > 0 ? bendaharas[0] : { 
    nama: 'H. MOHAMMAD ANWAR, S.H.', 
    nip: '196805121992031002', 
    jabatan: 'Bendahara Pengeluaran' 
  };

  return (
    <div className="bg-white p-12 max-w-4xl mx-auto shadow-2xl border-t-[12px] border-amber-600 print:shadow-none print:p-0 print:border-t-0">
      <div className="border-b-2 border-slate-900 pb-6 mb-8">
        <div className="text-center">
          <h1 className="text-xl font-bold uppercase tracking-tight">Mahkamah Agung Republik Indonesia</h1>
          <h2 className="text-2xl font-black uppercase text-amber-900 leading-tight">Pengadilan Agama Gresik Kelas IA</h2>
          <p className="text-xs text-slate-500 font-medium mt-1 italic">Jl. Dr. Wahidin Sudirohusodo No.45, Gresik, Jawa Timur 61161</p>
        </div>
      </div>

      <div className="text-center mb-10">
        <h3 className="text-xl font-bold underline decoration-2 underline-offset-4">SLIP TUNJANGAN KINERJA (REMUNERASI)</h3>
        <p className="text-slate-600 font-bold uppercase tracking-[0.2em] text-xs mt-2">Bulan: {entry.month} {entry.year}</p>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-3 mb-10 bg-amber-50/50 p-6 rounded-2xl border border-amber-100">
        <div className="flex gap-4 items-baseline"><span className="w-28 text-slate-500 text-[10px] font-bold uppercase shrink-0">Nama Pegawai</span><span className="font-bold text-sm text-slate-900">: {entry.employee.name}</span></div>
        <div className="flex gap-4 items-baseline"><span className="w-28 text-slate-500 text-[10px] font-bold uppercase shrink-0">NIP</span><span className="text-sm font-mono">: {entry.employee.nip}</span></div>
        <div className="flex gap-4 items-baseline"><span className="w-28 text-slate-500 text-[10px] font-bold uppercase shrink-0">Jabatan</span><span className="text-sm font-medium uppercase tracking-tight">: {entry.employee.position}</span></div>
        <div className="flex gap-4 items-baseline"><span className="w-28 text-slate-500 text-[10px] font-bold uppercase shrink-0">Pangkat/Gol</span><span className="text-sm font-medium">: {entry.employee.rank}</span></div>
        <div className="flex gap-4 items-baseline"><span className="w-28 text-slate-500 text-[10px] font-bold uppercase shrink-0">Kelas Jabatan</span><span className="text-sm font-black text-amber-900">: Grade {entry.grade}</span></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        <div className="space-y-4">
          <div className="border-b-2 border-slate-900 pb-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Penghasilan & Pajak</h4>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-slate-600">Tunjangan Kinerja (A)</span>
                <span className="font-mono font-bold">Rp {entry.tunjanganDasar.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-sm text-blue-700">
                <span className="font-medium italic">Tunjangan Pajak (PPh 21)</span>
                <span className="font-mono font-bold">+ Rp {entry.tunjanganPph.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-slate-900">
                <span className="text-xs uppercase">Jumlah Bruto</span>
                <span className="font-mono">Rp {entry.bruto.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="border-b-2 border-rose-800 pb-2">
            <h4 className="text-xs font-black uppercase tracking-widest text-rose-900">Rincian Potongan</h4>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-rose-700">
                <span className="italic">Potongan Absensi</span>
                <span className="font-mono">- Rp {entry.potonganAbsensi.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-sm text-rose-700">
                <span className="italic">Potongan Kinerja</span>
                <span className="font-mono">- Rp {entry.potonganKinerja.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-sm text-rose-900 font-bold">
                <span className="text-xs uppercase">Potongan Pajak (PPh 21)</span>
                <span className="font-mono">- Rp {entry.potonganPph.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-rose-100 font-bold text-rose-900">
                <span className="text-xs uppercase">Total Potongan (B)</span>
                <span className="font-mono">Rp {(entry.totalPotongan + entry.potonganPph).toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-emerald-900 text-white p-8 rounded-3xl flex justify-between items-center mb-12 shadow-xl ring-4 ring-emerald-50">
        <div>
          <h3 className="text-xs font-bold opacity-70 uppercase tracking-[0.3em] mb-1">Jumlah Bersih Diterima</h3>
          <p className="text-[10px] font-medium text-emerald-300 italic">Netto (Bruto - Total Potongan)</p>
        </div>
        <div className="text-right">
          <span className="text-4xl font-black font-mono">Rp {entry.netto.toLocaleString('id-ID')}</span>
        </div>
      </div>

      <div className="flex justify-end mt-16 px-8">
        <div className="text-center w-72">
            <p className="text-sm mb-24 text-slate-700">Gresik, {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
            <p className="text-sm font-bold underline decoration-1 underline-offset-4">{bendahara.nama}</p>
            <p className="text-xs text-slate-500 uppercase font-bold mt-1">NIP. {bendahara.nip}</p>
            <p className="text-[10px] text-slate-400 mt-1 italic font-medium">{bendahara.jabatan}</p>
        </div>
      </div>

      <div className="mt-16 pt-6 border-t border-slate-200 flex justify-between items-center text-[9px] text-slate-400 font-bold uppercase tracking-widest">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
          <span>SISTEM INFORMASI GAJI & REMUNERASI DIGITAL</span>
        </div>
        <span className="font-mono bg-slate-50 px-2 py-1 rounded">TRX-REMU-{Math.random().toString(36).substring(2, 8).toUpperCase()}</span>
      </div>
    </div>
  );
};

export default TukinPreview;
