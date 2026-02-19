
import React, { useState, useRef } from 'react';
import { MONTHS } from '../constants';
import { Employee, TukinEntry } from '../types';
import { Loader2, Printer, FileSpreadsheet, Trash2, X, Search, Info, Download, CalendarDays, Users, Calendar } from 'lucide-react';
import TukinPreview from './TukinPreview';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface TukinFormProps {
  entries: TukinEntry[];
  setEntries: React.Dispatch<React.SetStateAction<TukinEntry[]>>;
}

const TukinForm: React.FC<TukinFormProps> = ({ entries, setEntries }) => {
  const [previewEntry, setPreviewEntry] = useState<TukinEntry | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLDivElement>(null);

  const [currentMonth, setCurrentMonth] = useState(MONTHS[new Date().getMonth()]);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const parseCurrency = (val: any): number => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    const cleaned = String(val).replace(/[^\d]/g, '');
    return parseInt(cleaned) || 0;
  };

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

        const newEntries: TukinEntry[] = data.map((row, idx) => {
          const getVal = (keys: string[]) => {
            const key = Object.keys(row).find(k => keys.some(search => k.toUpperCase().includes(search.toUpperCase())));
            return key ? row[key] : null;
          };

          const tunjDasar = parseCurrency(getVal(['TUNJ.']) || getVal(['TUNJANGAN']));
          const netto = parseCurrency(getVal(['NETTO']));
          const bruto = parseCurrency(getVal(['BRUTO']));
          const potPph = parseCurrency(getVal(['POT. PPH']) || getVal(['PAJAK PPH']));
          const tunjPph = parseCurrency(getVal(['TUNJ. PPH']) || getVal(['TUNJANGAN PPH']));
          const totalPot = parseCurrency(getVal(['JUMLAH POT.']) || getVal(['TOTAL POTONGAN']));

          return {
            id: Math.random().toString(36).substring(7) + idx,
            month: getVal(['BULAN']) || currentMonth,
            year: parseInt(getVal(['TAHUN'])) || currentYear,
            employee: {
              id: Math.random().toString(36).substring(7),
              name: String(getVal(['NAMA']) || 'Tanpa Nama'),
              nip: String(getVal(['NIP']) || '-'),
              rank: String(getVal(['PANGKAT']) || getVal(['GOL']) || '-'),
              position: String(getVal(['JABATAN']) || 'Pegawai'),
              unit: 'PA Gresik'
            },
            grade: parseInt(getVal(['GRADE']) || getVal(['GR ADE'])) || 0,
            tunjanganDasar: tunjDasar,
            potonganAbsensi: parseCurrency(getVal(['POT. ABS'])),
            potonganKinerja: parseCurrency(getVal(['POT. KIN'])),
            totalPotongan: totalPot,
            tunjanganSetelahPot: parseCurrency(getVal(['SETELAH POT'])),
            tunjanganPph: tunjPph,
            bruto: bruto,
            potonganPph: potPph,
            netto: netto
          };
        });

        const existingKeys = new Set(entries.map(e => `${e.employee.nip}-${e.month}-${e.year}`));
        const uniqueNewEntries = newEntries.filter(ne => {
          const key = `${ne.employee.nip}-${ne.month}-${ne.year}`;
          return !existingKeys.has(key);
        });

        const duplicateCount = newEntries.length - uniqueNewEntries.length;
        if (duplicateCount > 0) {
          alert(`Peringatan: ${duplicateCount} data Tukin diabaikan karena data untuk periode ${currentMonth} ${currentYear} sudah ada di sistem.`);
        }

        setEntries([...entries, ...uniqueNewEntries]);
        if (uniqueNewEntries.length > 0) {
          alert(`${uniqueNewEntries.length} data Tukin untuk periode ${currentMonth} ${currentYear} berhasil diimpor.`);
        }
      } catch (err) {
        console.error("Import Error:", err);
        alert("Gagal membaca file Excel Tukin. Pastikan format file benar.");
      }
    };
    reader.readAsArrayBuffer(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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
      pdf.save(`Slip_Tukin_${previewEntry.employee.name.replace(/\s+/g, '_')}_${previewEntry.month}_${previewEntry.year}.pdf`);
    } catch (err) {
      console.error('PDF Export Error:', err);
      alert('Gagal mengunduh PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Hapus data tunjangan kinerja (Tukin) untuk ${name}? Data akan terhapus permanen dari riwayat.`)) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  const groupedEntries = entries.reduce((acc: Record<string, TukinEntry[]>, entry) => {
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
            <button 
              onClick={handleDownloadPDF} 
              disabled={isExporting}
              className="bg-amber-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-700 shadow-lg font-bold disabled:opacity-50"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isExporting ? 'Memproses...' : 'Download PDF'}
            </button>
            <button onClick={() => window.print()} className="bg-emerald-800 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-900 shadow-lg font-bold">
              <Printer className="w-4 h-4" /> Cetak Slip Tukin
            </button>
          </div>
        </div>
        <div ref={pdfRef}>
          <TukinPreview entry={previewEntry} />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Manajemen Slip Tukin</h2>
          <p className="text-slate-500">Import data remunerasi Mahkamah Agung sesuai format Komdanas/GPP.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-2.5 shadow-sm">
            <div className="flex items-center gap-2 border-r border-slate-100 pr-3">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Periode Impor:</span>
            </div>
            <div className="flex gap-2">
              <select 
                value={currentMonth} 
                onChange={(e) => setCurrentMonth(e.target.value)}
                className="text-xs font-bold text-slate-700 outline-none bg-transparent cursor-pointer hover:text-amber-600 transition-colors"
              >
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select 
                value={currentYear} 
                onChange={(e) => setCurrentYear(parseInt(e.target.value))}
                className="text-xs font-bold text-slate-700 outline-none bg-transparent cursor-pointer hover:text-amber-600 transition-colors"
              >
                {Array.from({length: 5}, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls, .csv" onChange={handleExcelImport} />
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-amber-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-amber-700 transition-all shadow-lg active:scale-95">
              <FileSpreadsheet className="w-5 h-5 text-amber-200" /> Import Data Tukin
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
                <th className="px-6 py-4">Grade</th>
                <th className="px-6 py-4 text-right">Tunj. Dasar</th>
                <th className="px-6 py-4 text-right">Potongan</th>
                <th className="px-6 py-4 text-right">Tunj. PPh</th>
                <th className="px-6 py-4 text-right">Bruto</th>
                <th className="px-6 py-4 text-right font-black">Diterima (Netto)</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-20 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <FileSpreadsheet className="w-12 h-12 opacity-20" />
                      <p className="font-medium italic">Belum ada data Tukin. Pilih periode and import file Excel Komdanas.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedPeriods.map(period => {
                  const periodEntries = groupedEntries[period];
                  const totalPeriodNetto = periodEntries.reduce((sum, e) => sum + e.netto, 0);

                  return (
                    <React.Fragment key={period}>
                      <tr className="bg-amber-50/50">
                        <td colSpan={8} className="px-6 py-3 border-y border-amber-100/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <CalendarDays className="w-4 h-4 text-amber-700" />
                              <span className="text-sm font-black text-amber-900 uppercase tracking-tight">Periode: {period}</span>
                              <span className="ml-2 px-2 py-0.5 bg-amber-600 text-white rounded text-[10px] font-bold uppercase flex items-center gap-1">
                                <Users className="w-3 h-3" /> {periodEntries.length} Pegawai
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-2">Total Netto Tukin Periode:</span>
                              <span className="text-sm font-black text-amber-900 font-mono">Rp {totalPeriodNetto.toLocaleString('id-ID')}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                      {periodEntries.map((entry) => (
                        <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800 text-sm leading-tight">{entry.employee.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-1">{entry.employee.nip}</div>
                          </td>
                          <td className="px-6 py-4">
                              <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded font-bold text-[10px]">Kelas {entry.grade}</span>
                          </td>
                          <td className="px-6 py-4 text-right text-xs font-mono text-slate-600">
                            {entry.tunjanganDasar.toLocaleString('id-ID')}
                          </td>
                          <td className="px-6 py-4 text-right text-xs font-mono text-rose-600">
                            {entry.totalPotongan.toLocaleString('id-ID')}
                          </td>
                          <td className="px-6 py-4 text-right text-xs font-mono text-blue-600">
                            {entry.tunjanganPph.toLocaleString('id-ID')}
                          </td>
                          <td className="px-6 py-4 text-right text-xs font-mono text-emerald-700">
                            {entry.bruto.toLocaleString('id-ID')}
                          </td>
                          <td className="px-6 py-4 text-right font-black text-slate-900 font-mono">
                            {entry.netto.toLocaleString('id-ID')}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-center gap-2">
                              <button 
                                onClick={() => setPreviewEntry(entry)}
                                className="p-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors"
                                title="Cetak"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(entry.id, entry.employee.name)}
                                className="p-2 bg-rose-50 text-rose-700 rounded-lg hover:bg-rose-100 transition-colors"
                                title="Hapus"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="mt-6 bg-slate-100 p-4 rounded-xl flex items-center gap-3">
        <Info className="w-5 h-5 text-slate-400" />
        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider leading-relaxed">
          Saran: Tentukan periode (Bulan & Tahun) sebelum klik tombol import. Sistem akan menetapkan periode tersebut ke semua data yang ada di file Excel jika file tidak memiliki kolom periode.
        </p>
      </div>
    </div>
  );
};

export default TukinForm;
