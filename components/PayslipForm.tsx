
import React, { useState, useRef } from 'react';
import { MONTHS } from '../constants';
import { Employee, SalaryComponents, DeductionComponents, PayslipEntry } from '../types';
import { Loader2, Sparkles, Printer, Save, FileSpreadsheet, Trash2, Edit3, X, Check, Eye, Download, AlertCircle, CalendarDays, Users, Calendar, Info } from 'lucide-react';
import PayslipPreview from './PayslipPreview';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface PayslipFormProps {
  entries: PayslipEntry[];
  setEntries: React.Dispatch<React.SetStateAction<PayslipEntry[]>>;
}

const INITIAL_EARNINGS: SalaryComponents = {
  gjpokok: 0, tjistri: 0, tjanak: 0, tjupns: 0, tjstruk: 0, tjfungs: 0,
  tjdaerah: 0, tjpencil: 0, tjlain: 0, tjkompe: 0, pembul: 0, tjberas: 0, tjpph: 0,
};

const INITIAL_DEDUCTIONS: DeductionComponents = {
  potpfk10: 0, potpfk2: 0, potpph: 0, potswru: 0, potkelbt: 0, potlain: 0,
  pottabru: 0, bpjs: 0, bpjs2: 0,
  pphim: 0, iuranDyk: 0, ipaspi: 0, arisanPa: 0, arisanPaguyuban: 0, ptwp: 0, ikahi: 0,
  angsuranDyk: 0, danaSosialDyk: 0, baznas: 0, simWajibKop: 0, angsKopGaji: 0, angsKopTukin: 0,
  tabKurban: 0, tabHariRaya: 0
};

const PayslipForm: React.FC<PayslipFormProps> = ({ entries, setEntries }) => {
  const [editingEntry, setEditingEntry] = useState<PayslipEntry | null>(null);
  const [previewEntry, setPreviewEntry] = useState<PayslipEntry | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLDivElement>(null);

  const [currentMonth, setCurrentMonth] = useState(MONTHS[new Date().getMonth()]);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataArr = evt.target?.result;
      if (!dataArr) return;
      
      try {
        const wb = XLSX.read(dataArr, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const newEntries: PayslipEntry[] = data.map((row, idx) => {
          const getVal = (keys: string[]) => {
            const foundKey = Object.keys(row).find(k => 
              keys.some(search => k.toUpperCase().replace(/\s/g, '').includes(search.toUpperCase()))
            );
            return foundKey ? parseInt(row[foundKey]) || 0 : 0;
          };

          const getRawVal = (keys: string[]) => {
            const foundKey = Object.keys(row).find(k => 
              keys.some(search => k.toUpperCase().replace(/\s/g, '').includes(search.toUpperCase()))
            );
            return foundKey ? row[foundKey] : null;
          };

          const fileMonth = getRawVal(['BULAN']);
          const fileYear = getRawVal(['TAHUN']);
          
          const finalMonth = fileMonth ? (MONTHS[parseInt(fileMonth) - 1] || currentMonth) : currentMonth;
          const finalYear = fileYear ? parseInt(fileYear) : currentYear;

          return {
            id: Math.random().toString(36).substring(7) + idx,
            month: finalMonth,
            year: finalYear,
            employee: {
              id: Math.random().toString(36).substring(7),
              name: row.nmpeg || row.nama || 'Tanpa Nama',
              nip: String(row.nip || '-'),
              rank: row.kdgapok || row.kdgol || row.pangkat || '-',
              position: String(row.kdjab || row.jabatan || 'Pegawai'),
              unit: row.kdsubar || row.unit || 'PA Gresik'
            },
            earnings: {
              gjpokok: getVal(['GJPOKOK', 'GAJIPOKOK']),
              tjistri: getVal(['TJISTRI', 'ISTRI']),
              tjanak: getVal(['TJANAK', 'ANAK']),
              tjupns: getVal(['TJUPNS', 'TUNJANGANUMUM']),
              tjstruk: getVal(['TJSTRUK', 'STRUKTURAL']),
              tjfungs: getVal(['TJFUNGS', 'FUNGSIONAL']),
              tjdaerah: getVal(['TJDAERAH']),
              tjpencil: getVal(['TJPENCIL']),
              tjlain: getVal(['TJLAIN']),
              tjkompe: getVal(['TJKOMPE', 'TUKIN', 'REMUNERASI']),
              pembul: getVal(['PEMBUL', 'PEMBULATAN']),
              tjberas: getVal(['TJBERAS', 'PANGAN']),
              tjpph: getVal(['TJPPH', 'PAJAK']),
            },
            deductions: {
              potpfk10: getVal(['POTPFK10', 'IWP10']),
              potpfk2: getVal(['POTPFK2', 'PFK2']),
              potpph: getVal(['POTPPH', 'PAJAKPPH']),
              potswru: getVal(['POTSWRU', 'SEWARUMAH']),
              potkelbt: getVal(['POTKELBT', 'KELEBIHAN']),
              potlain: getVal(['POTLAIN']),
              pottabru: getVal(['POTTABRU', 'TABRUM']),
              bpjs: getVal(['BPJS', 'BPJSKES']),
              bpjs2: getVal(['BPJS2', 'BPJSJKK']),
              pphim: getVal(['PPHIM']),
              iuranDyk: getVal(['DYK', 'IURANDYK']),
              ipaspi: getVal(['IPASPI']),
              arisanPa: getVal(['ARISANPA', 'ARISANKANTOR']),
              arisanPaguyuban: getVal(['PAGUYUBAN', 'ARISANPAGUYUBAN']),
              ptwp: getVal(['PTWP']),
              ikahi: getVal(['IKAHI']),
              angsuranDyk: getVal(['ANGSURANDYK']),
              danaSosialDyk: 'DANA SOSIAL DYK' in row ? parseInt(row['DANA SOSIAL DYK']) || 0 : getVal(['DANASOSIAL']),
              baznas: getVal(['BAZNAS', 'ZAKAT', 'NH', 'BMH']),
              simWajibKop: getVal(['SIMPWAJIB', 'KOPERASIWAJIB']),
              angsKopGaji: getVal(['ANGSKOPGAJI', 'PINJAMANKOP']),
              angsKopTukin: getVal(['ANGSKOPTUKIN', 'KOPTUKIN']),
              tabKurban: getVal(['KURBAN', 'TABKURBAN']),
              tabHariRaya: getVal(['HARIRAYA', 'TABHARIRAYA', 'THRINTERNAL']),
            }
          };
        });

        const existingKeys = new Set(entries.map(e => `${e.employee.nip}-${e.month}-${e.year}`));
        const uniqueNewEntries = newEntries.filter(ne => {
          const key = `${ne.employee.nip}-${ne.month}-${ne.year}`;
          return !existingKeys.has(key);
        });

        const duplicateCount = newEntries.length - uniqueNewEntries.length;
        if (duplicateCount > 0) {
          alert(`Peringatan: ${duplicateCount} data diabaikan karena periode tersebut sudah ada di sistem.`);
        }

        setEntries(prev => [...prev, ...uniqueNewEntries]);
        if (uniqueNewEntries.length > 0) {
          alert(`${uniqueNewEntries.length} data baru periode ${currentMonth} ${currentYear} berhasil diimpor.`);
        }
      } catch (err) {
        console.error("Import Error:", err);
        alert("Gagal membaca file Excel. Pastikan format file benar.");
      }
    };
    reader.readAsArrayBuffer(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Hapus data slip gaji untuk ${name}? Data akan terhapus secara permanen dari riwayat sistem.`)) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  const handleUpdateEntry = (updated: PayslipEntry) => {
    setEntries(prev => prev.map(e => e.id === updated.id ? updated : e));
    setEditingEntry(null);
  };

  const handleDownloadPDF = async () => {
    if (!pdfRef.current || !previewEntry) return;
    setIsExporting(true);
    try {
      const element = pdfRef.current;
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Slip_Gaji_${previewEntry.employee.name.replace(/\s+/g, '_')}_${previewEntry.month}_${previewEntry.year}.pdf`);
    } catch (err) {
      alert('Gagal mengunduh PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const calculateTotal = (obj: any) => Object.values(obj).reduce((a: any, b: any) => a + (parseInt(b) || 0), 0) as number;

  const deductionLabels: Record<keyof DeductionComponents, string> = {
    potpfk10: 'IWP 10%', potpfk2: 'Pot. PFK 2%', potpph: 'Pajak PPh 21', 
    potswru: 'Pot. Sewa Rumah', potkelbt: 'Pot. Kelebihan Bayar', potlain: 'Pot. Lain-lain',
    pottabru: 'Tabungan Perumahan', bpjs: 'BPJS Kesehatan', bpjs2: 'BPJS JKK/JKM',
    pphim: 'PPHIM', iuranDyk: 'Iuran DYK', ipaspi: 'IPASPI', arisanPa: 'Arisan PA/PN',
    arisanPaguyuban: 'Arisan Paguyuban', ptwp: 'PTWP', ikahi: 'IKAHI',
    angsuranDyk: 'Angsuran DYK', danaSosialDyk: 'Dana Sosial DYK', baznas: 'NH/BMH/Baznas',
    simWajibKop: 'Simpanan Wajib Koperasi', angsKopGaji: 'Angsuran Koperasi (Gaji)',
    angsKopTukin: 'Angsuran Koperasi (Tukin)', tabKurban: 'Tabungan Kurban',
    tabHariRaya: 'Tabungan Hari Raya'
  };

  const groupedEntries = entries.reduce((acc: Record<string, PayslipEntry[]>, entry) => {
    const key = `${entry.month} ${entry.year}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  const sortedPeriods = Object.keys(groupedEntries).sort((a, b) => {
    const [monthA, yearA] = a.split(' ');
    const [monthB, yearB] = b.split(' ');
    if (yearA !== yearB) return parseInt(yearB) - parseInt(yearA);
    return MONTHS.indexOf(monthB) - MONTHS.indexOf(monthA);
  });

  if (previewEntry) {
    return (
      <div className="p-8">
        <div className="no-print mb-6 flex justify-between items-center">
          <button onClick={() => setPreviewEntry(null)} className="text-slate-600 hover:text-slate-900 font-bold flex items-center gap-2">
            <X className="w-5 h-5" /> Tutup Preview
          </button>
          <div className="flex gap-3">
            <button onClick={handleDownloadPDF} disabled={isExporting} className="bg-amber-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-700 shadow-lg font-bold disabled:opacity-50">
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Unduh PDF
            </button>
            <button onClick={() => window.print()} className="bg-emerald-800 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-900 shadow-lg font-bold">
              <Printer className="w-4 h-4" /> Cetak Sekarang
            </button>
          </div>
        </div>
        <div ref={pdfRef}><PayslipPreview employee={previewEntry.employee} month={previewEntry.month} year={previewEntry.year} earnings={previewEntry.earnings} deductions={previewEntry.deductions} /></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Daftar Pembuatan Slip Gaji</h2>
          <p className="text-slate-500">Kelola rincian penghasilan dan potongan pegawai PA Gresik.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-2.5 shadow-sm">
            <div className="flex items-center gap-2 border-r border-slate-100 pr-3">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Periode Impor:</span>
            </div>
            <div className="flex gap-2">
              <select value={currentMonth} onChange={(e) => setCurrentMonth(e.target.value)} className="text-xs font-bold text-slate-700 outline-none bg-transparent cursor-pointer hover:text-emerald-600 transition-colors">
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={currentYear} onChange={(e) => setCurrentYear(parseInt(e.target.value))} className="text-xs font-bold text-slate-700 outline-none bg-transparent cursor-pointer hover:text-emerald-600 transition-colors">
                {Array.from({length: 5}, (_, i) => new Date().getFullYear() - 2 + i).map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls, .csv" onChange={handleExcelImport} />
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-emerald-800 text-white px-6 py-3 rounded-2xl font-bold hover:bg-emerald-900 transition-all shadow-lg active:scale-95">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" /> Import File Gaji
            </button>
          </div>
        </div>
      </header>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Pegawai</th>
                <th className="px-6 py-4 text-right">Bruto</th>
                <th className="px-6 py-4 text-right">Potongan</th>
                <th className="px-6 py-4 text-right font-black">Bersih (THP)</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-medium italic">
                    <div className="flex flex-col items-center gap-2">
                      <FileSpreadsheet className="w-12 h-12 opacity-20" />
                      <p className="font-medium italic">Belum ada data. Pilih periode dan import file Excel GPP/Gajiweb.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedPeriods.map(period => (
                  <React.Fragment key={period}>
                    <tr className="bg-pa-blue-dark/5">
                      <td colSpan={5} className="px-6 py-3 border-y border-pa-blue-dark/5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="w-4 h-4 text-pa-blue-dark" />
                            <span className="text-sm font-black text-pa-blue-dark uppercase tracking-tight">Periode: {period}</span>
                            <span className="ml-2 px-2 py-0.5 bg-pa-blue-dark text-white rounded text-[10px] font-bold uppercase flex items-center gap-1"><Users className="w-3 h-3" /> {groupedEntries[period].length} Pegawai</span>
                          </div>
                        </div>
                      </td>
                    </tr>
                    {groupedEntries[period].map((entry) => {
                      const bruto = calculateTotal(entry.earnings);
                      const potongan = calculateTotal(entry.deductions);
                      return (
                        <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800 text-sm leading-tight">{entry.employee.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-1">{entry.employee.nip}</div>
                          </td>
                          <td className="px-6 py-4 text-right text-xs font-mono text-emerald-700">Rp {bruto.toLocaleString('id-ID')}</td>
                          <td className="px-6 py-4 text-right text-xs font-mono text-rose-600">Rp {potongan.toLocaleString('id-ID')}</td>
                          <td className="px-6 py-4 text-right text-sm font-black text-slate-900 font-mono">Rp {(bruto - potongan).toLocaleString('id-ID')}</td>
                          <td className="px-6 py-4">
                            <div className="flex justify-center gap-2">
                              <button onClick={() => setPreviewEntry(entry)} className="p-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-all" title="Cetak"><Printer className="w-4 h-4" /></button>
                              <button onClick={() => setEditingEntry(entry)} className="p-2 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-all" title="Ubah"><Edit3 className="w-4 h-4" /></button>
                              <button onClick={() => handleDelete(entry.id, entry.employee.name)} className="p-2 bg-rose-50 text-rose-700 rounded-lg hover:bg-rose-100 transition-all" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-emerald-900 px-8 py-6 text-white flex justify-between items-center shrink-0">
              <div><h3 className="text-xl font-bold">Ubah Rincian Penghasilan & Potongan</h3><p className="text-emerald-300 text-xs mt-1">{editingEntry.employee.name}</p></div>
              <button onClick={() => setEditingEntry(null)} className="p-2 rounded-full hover:bg-emerald-800"><X className="w-6 h-6" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 bg-slate-50 space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-bold text-emerald-800 mb-6 pb-2 border-b border-emerald-50 text-xs tracking-widest uppercase">I. Penghasilan</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.keys(editingEntry.earnings).map(key => (
                      <div key={key}>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{key}</label>
                        <input type="number" value={editingEntry.earnings[key as keyof SalaryComponents]} onChange={e => setEditingEntry({...editingEntry, earnings: {...editingEntry.earnings, [key]: parseInt(e.target.value) || 0}})} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono focus:ring-2 focus:ring-emerald-500 outline-none" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="font-bold text-rose-800 mb-6 pb-2 border-b border-rose-50 text-xs tracking-widest uppercase">II. Potongan Wajib (GPP)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {['potpfk10', 'potpfk2', 'potpph', 'potswru', 'potkelbt', 'potlain', 'pottabru', 'bpjs', 'bpjs2'].map(key => (
                      <div key={key}>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{deductionLabels[key as keyof DeductionComponents]}</label>
                        <input type="number" value={editingEntry.deductions[key as keyof DeductionComponents]} onChange={e => setEditingEntry({...editingEntry, deductions: {...editingEntry.deductions, [key]: parseInt(e.target.value) || 0}})} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono focus:ring-2 focus:ring-rose-500 outline-none" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="p-8 bg-white border-t border-slate-100 flex justify-end gap-3 shrink-0">
              <button onClick={() => setEditingEntry(null)} className="px-6 py-2.5 text-slate-600 font-bold">Batal</button>
              <button onClick={() => handleUpdateEntry(editingEntry)} className="px-8 py-2.5 bg-emerald-800 text-white font-bold rounded-xl shadow-lg">Simpan Perubahan</button>
            </div>
          </div>
        </div>
      )}
      <div className="mt-6 bg-slate-100 p-4 rounded-xl flex items-center gap-3"><Info className="w-5 h-5 text-slate-400" /><p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider leading-relaxed">Saran: Tentukan periode sebelum klik tombol import untuk sinkronisasi arsip yang lebih baik.</p></div>
    </div>
  );
};

export default PayslipForm;
