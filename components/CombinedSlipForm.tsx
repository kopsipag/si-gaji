
import React, { useState, useEffect, useRef } from 'react';
import { MONTHS } from '../constants';
import { Employee, PayslipEntry, TukinEntry, DeductionComponents } from '../types';
import { Printer, Trash2, X, Search, Info, RefreshCw, Layers, Download, Loader2 } from 'lucide-react';
import CombinedSlipPreview from './CombinedSlipPreview';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export interface CombinedEntry {
  id: string;
  employee: Employee;
  month: string;
  year: number;
  gaji: {
    id: string; // Add original ID for deletion
    earnings: PayslipEntry['earnings'];
    deductions: PayslipEntry['deductions'];
  } | null;
  tukin: TukinEntry | null;
}

interface CombinedSlipFormProps {
  sourceGaji: PayslipEntry[];
  sourceTukin: TukinEntry[];
  setGaji: React.Dispatch<React.SetStateAction<PayslipEntry[]>>;
  setTukin: React.Dispatch<React.SetStateAction<TukinEntry[]>>;
}

const CombinedSlipForm: React.FC<CombinedSlipFormProps> = ({ sourceGaji, sourceTukin, setGaji, setTukin }) => {
  const [entries, setEntries] = useState<CombinedEntry[]>([]);
  const [previewEntry, setPreviewEntry] = useState<CombinedEntry | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);
  
  const [currentMonth] = useState(MONTHS[new Date().getMonth()]);
  const [currentYear] = useState(new Date().getFullYear());

  const syncData = () => {
    const allNips = new Set([
      ...sourceGaji.map(g => g.employee.nip),
      ...sourceTukin.map(t => t.employee.nip)
    ]);

    const merged: CombinedEntry[] = Array.from(allNips).map(nip => {
      const gajiEntry = sourceGaji.find(g => g.employee.nip === nip);
      const tukinEntry = sourceTukin.find(t => t.employee.nip === nip);
      const primaryEmp = gajiEntry?.employee || tukinEntry?.employee;
      
      return {
        id: Math.random().toString(36).substring(7),
        month: gajiEntry?.month || tukinEntry?.month || currentMonth,
        year: gajiEntry?.year || tukinEntry?.year || currentYear,
        employee: {
          id: primaryEmp?.id || '',
          name: primaryEmp?.name || 'Tanpa Nama',
          nip: nip,
          rank: primaryEmp?.rank || '-',
          position: primaryEmp?.position || 'Pegawai',
          unit: primaryEmp?.unit || 'PA Gresik'
        },
        gaji: gajiEntry ? { id: gajiEntry.id, earnings: gajiEntry.earnings, deductions: gajiEntry.deductions } : null,
        tukin: tukinEntry || null
      };
    });

    setEntries(merged);
  };

  useEffect(() => {
    syncData();
  }, [sourceGaji, sourceTukin]);

  const handleDownloadPDF = async () => {
    if (!pdfRef.current || !previewEntry) return;
    setIsExporting(true);
    try {
      const element = pdfRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Slip_Gabungan_${previewEntry.employee.name.replace(/\s+/g, '_')}_${previewEntry.month}_${previewEntry.year}.pdf`);
    } catch (err) {
      console.error('PDF Export Error:', err);
      alert('Gagal mengunduh PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const calculateTotalBersih = (entry: CombinedEntry) => {
    let total = 0;
    if (entry.gaji) {
      const bruto = (Object.values(entry.gaji.earnings) as number[]).reduce((a, b) => a + b, 0);
      const pot = (Object.values(entry.gaji.deductions) as number[]).reduce((a, b) => a + b, 0);
      total += (bruto - pot);
    }
    if (entry.tukin) {
      total += entry.tukin.netto;
    }
    return total;
  };

  const handleDelete = (nip: string, month: string, year: number, name: string) => {
    if (confirm(`Hapus data slip untuk ${name} periode ${month} ${year}? Aksi ini akan menghapus data tersebut dari database Gaji dan Tukin secara permanen.`)) {
      // Deleting only the specific period entry for that NIP
      setGaji(prev => prev.filter(g => !(g.employee.nip === nip && g.month === month && g.year === year)));
      setTukin(prev => prev.filter(t => !(t.employee.nip === nip && t.month === month && t.year === year)));
      alert(`Data slip untuk ${name} periode ${month} ${year} berhasil dihapus.`);
    }
  };

  const hasInternalDeductions = (entry: CombinedEntry): boolean => {
    if (!entry.gaji) return false;
    const internalKeys: (keyof DeductionComponents)[] = [
      'pphim', 'iuranDyk', 'ipaspi', 'arisanPa', 'arisanPaguyuban', 'ptwp', 'ikahi',
      'angsuranDyk', 'danaSosialDyk', 'baznas', 'simWajibKop', 'angsKopGaji',
      'angsKopTukin', 'tabKurban', 'tabHariRaya'
    ];
    return internalKeys.some(key => (entry.gaji?.deductions[key] || 0) > 0);
  };

  if (previewEntry) {
    return (
      <div className="p-8">
        <div className="no-print mb-6 flex justify-between items-center">
          <button onClick={() => setPreviewEntry(null)} className="text-slate-600 hover:text-slate-900 font-bold flex items-center gap-2">
            <X className="w-5 h-5" /> Kembali ke Daftar
          </button>
          <div className="flex gap-3">
            <button 
              onClick={handleDownloadPDF} 
              disabled={isExporting}
              className="bg-amber-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-700 shadow-lg font-bold disabled:opacity-50"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isExporting ? 'Memproses...' : 'Download PDF'}
            </button>
            <button onClick={() => window.print()} className="bg-emerald-800 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-900 shadow-lg font-bold">
              <Printer className="w-4 h-4" /> Cetak Slip Gabungan
            </button>
          </div>
        </div>
        <div ref={pdfRef}>
          <CombinedSlipPreview entry={previewEntry} />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Sinkronisasi Slip Gabungan</h2>
          <p className="text-slate-500">Otomatis menggabungkan data GPP dan Remunerasi berdasarkan NIP.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={syncData}
            className="flex items-center gap-2 bg-emerald-800 text-white px-6 py-3 rounded-2xl font-bold hover:bg-emerald-900 transition-all shadow-lg active:scale-95"
          >
            <RefreshCw className="w-5 h-5" /> Refresh Sinkronisasi
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sumber Data Gaji</p>
            <p className="text-lg font-black text-slate-800">{sourceGaji.length} Pegawai</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sumber Data Tukin</p>
            <p className="text-lg font-black text-slate-800">{sourceTukin.length} Pegawai</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Hasil Gabungan</p>
            <p className="text-lg font-black text-slate-800">{entries.length} Pegawai</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Identitas Pegawai</th>
                <th className="px-6 py-4 text-center">Status GPP</th>
                <th className="px-6 py-4 text-center">Status Tukin</th>
                <th className="px-6 py-4 text-center">Status Potongan</th>
                <th className="px-6 py-4 text-right">Total Netto (THP)</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-12 h-12 opacity-20" />
                      <p className="font-medium italic">Data sumber kosong. Silakan import data di menu 'Buat Slip Gaji' atau 'Buat Slip Tukin'.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800 text-sm leading-tight">{entry.employee.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{entry.employee.nip}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {entry.gaji ? (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[9px] font-black uppercase tracking-tighter">TERSEDIA</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-400 rounded-full text-[9px] font-black uppercase tracking-tighter">BELUM ADA</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {entry.tukin ? (
                        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-[9px] font-black uppercase tracking-tighter">TERSEDIA</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-400 rounded-full text-[9px] font-black uppercase tracking-tighter">BELUM ADA</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {hasInternalDeductions(entry) ? (
                        <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full text-[9px] font-black uppercase tracking-tighter">DIISI</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-400 rounded-full text-[9px] font-black uppercase tracking-tighter">KOSONG</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900 font-mono">
                      Rp {calculateTotalBersih(entry).toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => setPreviewEntry(entry)}
                          className="p-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors"
                          title="Cetak Slip Gabungan"
                          disabled={!entry.gaji && !entry.tukin}
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(entry.employee.nip, entry.month, entry.year, entry.employee.name)}
                          className="p-2 bg-rose-50 text-rose-700 rounded-lg hover:bg-rose-100 transition-colors"
                          title="Hapus Data Slip Periode Ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="mt-8 bg-slate-100 p-6 rounded-2xl flex gap-4 items-start">
        <Info className="w-6 h-6 text-slate-400 shrink-0" />
        <div className="text-[11px] text-slate-600 font-medium leading-relaxed">
          <p className="font-bold text-slate-800 mb-1">PROSES GENERATE DATA OTOMATIS:</p>
          <p>Halaman ini mengambil data yang telah diimpor di menu sebelumnya secara real-time. Jika Anda mengimpor file baru di menu Gaji atau Tukin, daftar ini akan otomatis diperbarui.</p>
          <ul className="list-disc ml-4 mt-2 space-y-1">
            <li>NIP yang sama akan digabungkan menjadi satu slip.</li>
            <li>Status Potongan menunjukkan apakah rincian iuran internal (DYK, PTWP, dsb) sudah diinput atau diimpor.</li>
            <li>NIP yang hanya ada di satu sumber akan tetap tampil dengan status "BELUM ADA" pada salah satu komponen.</li>
            <li>Pastikan penulisan NIP identik (tanpa spasi/titik) untuk hasil sinkronisasi terbaik.</li>
            <li><strong>Tombol Hapus:</strong> Akan menghapus data dari menu Gaji GPP dan Tukin untuk NIP & Periode terpilih.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CombinedSlipForm;
