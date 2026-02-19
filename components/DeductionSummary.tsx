import React, { useState, useRef } from 'react';
import { PayslipEntry, DeductionComponents, SalaryComponents, Employee } from '../types';
import { Search, FileSpreadsheet, Info, Download, Upload, Edit2, Save, X, CheckCircle2, Trash2, Calendar, AlertTriangle, DownloadCloud } from 'lucide-react';
import { MONTHS } from '../constants';
import * as XLSX from 'xlsx';

interface DeductionSummaryProps {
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

const DeductionSummary: React.FC<DeductionSummaryProps> = ({ entries, setEntries }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentMonth, setCurrentMonth] = useState(MONTHS[new Date().getMonth()]);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const internalKeys: (keyof DeductionComponents)[] = [
    'pphim', 'iuranDyk', 'ipaspi', 'arisanPa', 'arisanPaguyuban', 'ptwp', 'ikahi',
    'angsuranDyk', 'danaSosialDyk', 'baznas', 'simWajibKop', 'angsKopGaji',
    'angsKopTukin', 'tabKurban', 'tabHariRaya'
  ];

  const labels: Record<string, string> = {
    pphim: 'PPHIM', iuranDyk: 'DYK', ipaspi: 'IPASPI', arisanPa: 'Arisan PA',
    arisanPaguyuban: 'Paguyuban', ptwp: 'PTWP', ikahi: 'IKAHI',
    angsuranDyk: 'Angs DYK', danaSosialDyk: 'Sosial DYK', baznas: 'Baznas',
    simWajibKop: 'Simp Kop', angsKopGaji: 'Angs Kop (G)',
    angsKopTukin: 'Angs Kop (T)', tabKurban: 'Kurban', tabHariRaya: 'THR'
  };

  const filteredEntries = entries.filter(e => 
    (e.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.employee.nip.includes(searchTerm)) &&
    e.month === currentMonth &&
    e.year === currentYear
  );

  const handleInputChange = (entryId: string, key: keyof DeductionComponents, value: string) => {
    const numValue = parseInt(value) || 0;
    setEntries(prev => prev.map(entry => 
      entry.id === entryId 
        ? { ...entry, deductions: { ...entry.deductions, [key]: numValue } } 
        : entry
    ));
  };

  const calculateTotal = (key: keyof DeductionComponents) => {
    return filteredEntries.reduce((sum, entry) => sum + (entry.deductions[key] || 0), 0);
  };

  const handleDelete = (id: string, name: string) => {
    const entry = entries.find(e => e.id === id);
    if (!entry) return;

    // Cek apakah data ini memiliki nilai penghasilan (berarti dari GPP)
    const hasEarnings = (Object.values(entry.earnings) as number[]).some(val => val > 0);

    if (hasEarnings) {
      if (confirm(`Reset semua potongan internal untuk ${name}? (Data Gaji Pokok/GPP tetap dipertahankan)`)) {
        setEntries(prev => prev.map(e => {
          if (e.id === id) {
            const updatedDeductions = { ...e.deductions };
            internalKeys.forEach(k => { updatedDeductions[k] = 0; });
            return { ...e, deductions: updatedDeductions };
          }
          return e;
        }));
      }
    } else {
      if (confirm(`Hapus data potongan untuk ${name}? Ini akan menghapus baris tersebut secara permanen.`)) {
        setEntries(prev => prev.filter(e => e.id !== id));
      }
    }
  };

  const handleClearAllInternal = () => {
    if (filteredEntries.length === 0) return;
    
    const count = filteredEntries.length;
    if (confirm(`PERINGATAN: Anda akan MENGHAPUS SELURUH data potongan internal untuk ${count} pegawai pada periode ${currentMonth} ${currentYear}.\n\nPegawai yang hanya memiliki data potongan (tanpa data gaji GPP) akan dihapus sepenuhnya dari daftar.`)) {
      if (confirm(`KONFIRMASI TERAKHIR: Tindakan ini tidak dapat dibatalkan. Bersihkan semua data potongan periode ini?`)) {
        setEntries(prev => {
          // 1. Filter out entries that only have deduction data (no GPP earnings) for this period
          const remainingEntries = prev.filter(entry => {
            if (entry.month === currentMonth && entry.year === currentYear) {
              const hasEarnings = (Object.values(entry.earnings) as number[]).some(val => val > 0);
              return hasEarnings; // Only keep if it has GPP data
            }
            return true; // Keep everything from other periods
          });

          // 2. Reset the internal deduction values for the remaining entries in current period
          return remainingEntries.map(entry => {
            if (entry.month === currentMonth && entry.year === currentYear) {
              const updatedDeductions = { ...entry.deductions };
              internalKeys.forEach(key => { updatedDeductions[key] = 0; });
              return { ...entry, deductions: updatedDeductions };
            }
            return entry;
          });
        });
        alert(`Berhasil membersihkan data potongan internal untuk periode ${currentMonth} ${currentYear}.`);
      }
    }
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

        const updatedEntries = [...entries];

        data.forEach((row) => {
          const getVal = (searchKeys: string[]) => {
            const foundKey = Object.keys(row).find(k => 
              searchKeys.some(search => k.toUpperCase().replace(/\s/g, '').includes(search.toUpperCase()))
            );
            return foundKey ? parseInt(row[foundKey]) || 0 : 0;
          };

          const nip = String(row.nip || row.NIP || '').trim();
          if (!nip || nip === '-') return;

          const existingIdx = updatedEntries.findIndex(e => e.employee.nip === nip && e.month === currentMonth && e.year === currentYear);

          const internalDeductions = {
            pphim: getVal(['PPHIM']),
            iuranDyk: getVal(['DYK', 'IURANDYK', 'IURAN DYK']),
            ipaspi: getVal(['IPASPI']),
            arisanPa: getVal(['ARISANPA', 'ARISANKANTOR', 'ARISAN PA']),
            arisanPaguyuban: getVal(['PAGUYUBAN', 'ARISANPAGUYUBAN', 'PAGUYUBAN']),
            ptwp: getVal(['PTWP']),
            ikahi: getVal(['IKAHI']),
            angsuranDyk: getVal(['ANGSURANDYK', 'ANGSURAN DYK']),
            danaSosialDyk: getVal(['DANASOSIAL', 'SOCIALDYK', 'DANA SOSIAL DYK']),
            baznas: getVal(['BAZNAS', 'ZAKAT', 'NH', 'BMH', 'INFAG', 'INFAQ']),
            simWajibKop: getVal(['SIMPWAJIB', 'KOPERASIWAJIB', 'SIMPANAN WAJIB']),
            angsKopGaji: getVal(['ANGSKOPGAJI', 'PINJAMANKOP', 'ANGS KOP GAJI']),
            angsKopTukin: getVal(['ANGSKOPTUKIN', 'KOPTUKIN', 'ANGS KOP TUKIN']),
            tabKurban: getVal(['KURBAN', 'TABKURBAN', 'TABUNGAN KURBAN']),
            tabHariRaya: getVal(['HARIRAYA', 'TABHARIRAYA', 'THRINTERNAL', 'TABUNGAN HARI RAYA']),
          };

          if (existingIdx !== -1) {
            updatedEntries[existingIdx] = {
              ...updatedEntries[existingIdx],
              deductions: {
                ...updatedEntries[existingIdx].deductions,
                ...internalDeductions
              }
            };
          } else {
            updatedEntries.push({
              id: Math.random().toString(36).substring(7),
              month: currentMonth,
              year: currentYear,
              employee: {
                id: Math.random().toString(36).substring(7),
                name: row.nmpeg || row.nama || 'Tanpa Nama',
                nip: nip,
                rank: row.kdgapok || row.kdgol || row.pangkat || '-',
                position: String(row.kdjab || row.jabatan || 'Pegawai'),
                unit: row.kdsubar || row.unit || 'PA Gresik'
              },
              earnings: { ...INITIAL_EARNINGS },
              deductions: {
                ...INITIAL_DEDUCTIONS,
                ...internalDeductions
              }
            });
          }
        });

        setEntries(updatedEntries);
        alert(`Berhasil mengimpor data untuk periode ${currentMonth} ${currentYear}. ${data.length} baris diproses.`);
      } catch (err) {
        console.error("Import Error:", err);
        alert("Gagal membaca file Excel Potongan. Pastikan format file benar.");
      }
    };
    reader.readAsArrayBuffer(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const exportToExcel = () => {
    const reportData = filteredEntries.map(e => {
      const row: any = {
        'Nama Pegawai': e.employee.name,
        'NIP': e.employee.nip,
      };
      internalKeys.forEach(key => {
        row[labels[key]] = e.deductions[key] || 0;
      });
      return row;
    });

    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Rekap Potongan");
    XLSX.writeFile(wb, `Rekap_Potongan_PA_Gresik_${currentMonth}_${currentYear}.xlsx`);
  };

  const downloadTemplate = () => {
    // Ambil semua pegawai unik dari database untuk mempermudah bendahara
    // Fix: Explicitly type Map generic parameters to ensure values() is correctly typed as Employee
    const uniqueEmployees: Employee[] = Array.from(new Map<string, Employee>(entries.map(e => [e.employee.nip, e.employee])).values());
    
    const templateData = uniqueEmployees.map(emp => {
      const row: any = {
        'NIP': emp.nip,
        'Nama Pegawai': emp.name,
      };
      internalKeys.forEach(key => {
        row[labels[key]] = 0;
      });
      return row;
    });

    if (templateData.length === 0) {
      const headerRow: any = { 'NIP': '', 'Nama Pegawai': '' };
      internalKeys.forEach(key => { headerRow[labels[key]] = ''; });
      templateData.push(headerRow);
    }

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Potongan");
    XLSX.writeFile(wb, `Template_Potongan_Internal_${currentMonth}_${currentYear}.xlsx`);
  };

  return (
    <div className="p-8">
      <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Daftar Potongan Internal</h2>
          <p className="text-slate-500">Input nominal potongan organisasi, arisan, dan iuran wajib lainnya periode {currentMonth} {currentYear}.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-2.5 shadow-sm">
            <div className="flex items-center gap-2 border-r border-slate-100 pr-3">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Periode:</span>
            </div>
            <div className="flex gap-2">
              <select 
                value={currentMonth} 
                onChange={(e) => setCurrentMonth(e.target.value)}
                className="text-xs font-bold text-slate-700 outline-none bg-transparent cursor-pointer hover:text-emerald-600 transition-colors"
              >
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select 
                value={currentYear} 
                onChange={(e) => setCurrentYear(parseInt(e.target.value))}
                className="text-xs font-bold text-slate-700 outline-none bg-transparent cursor-pointer hover:text-emerald-600 transition-colors"
              >
                {Array.from({length: 5}, (_, i) => new Date().getFullYear() - 2 + i).map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".xlsx, .xls, .csv" 
              onChange={handleExcelImport} 
            />
            <button 
              onClick={() => setIsEditMode(!isEditMode)}
              className={`px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95 ${
                isEditMode ? 'bg-amber-100 text-amber-800 border-2 border-amber-300' : 'bg-slate-800 text-white'
              }`}
            >
              {isEditMode ? <Save className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
              {isEditMode ? 'Selesai Edit' : 'Mode Edit Input'}
            </button>
            <button 
              onClick={downloadTemplate}
              className="bg-pa-blue-muted text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-pa-blue-dark shadow-lg transition-all active:scale-95"
            >
              <DownloadCloud className="w-5 h-5" /> Download Template
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-800 shadow-lg transition-all active:scale-95"
            >
              <Upload className="w-5 h-5" /> Import Excel
            </button>
            <button 
              onClick={exportToExcel}
              disabled={filteredEntries.length === 0}
              className="bg-slate-100 text-slate-700 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-200 shadow-sm transition-all active:scale-95 disabled:opacity-50"
            >
              <Download className="w-5 h-5" /> Ekspor Rekap
            </button>
            <button 
              onClick={handleClearAllInternal}
              disabled={filteredEntries.length === 0}
              className="bg-rose-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-rose-700 shadow-lg transition-all active:scale-95 disabled:opacity-50"
              title="Hapus Seluruh Nilai Potongan Internal Periode Ini"
            >
              <Trash2 className="w-5 h-5 text-rose-200" /> Hapus Semua
            </button>
          </div>
        </div>
      </header>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Cari nama pegawai atau NIP di periode ini..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none shadow-inner"
            />
          </div>
          <div className="flex gap-4 items-center">
            {isEditMode && (
              <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl border border-amber-100 text-[10px] font-bold uppercase tracking-widest animate-pulse">
                <CheckCircle2 className="w-4 h-4" />
                Mode Input Manual Aktif
              </div>
            )}
            <div className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl border border-slate-200 text-[10px] font-bold uppercase tracking-widest">
              Total: {filteredEntries.length} Pegawai
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-5 sticky left-0 bg-slate-50 z-20 shadow-[4px_0_10px_rgba(0,0,0,0.03)] min-w-[200px]">Pegawai</th>
                {internalKeys.map(key => (
                  <th key={key} className="px-4 py-5 text-right min-w-[100px]">{labels[key]}</th>
                ))}
                <th className="px-6 py-5 text-center min-w-[80px]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={internalKeys.length + 2} className="px-6 py-20 text-center text-slate-400 font-medium italic">
                    Data tidak ditemukan untuk periode {currentMonth} {currentYear}. Silakan tambahkan pegawai atau impor data Excel.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 sticky left-0 bg-white group-hover:bg-slate-50 z-10 shadow-[4px_0_10px_rgba(0,0,0,0.02)]">
                      <div className="font-bold text-slate-800 text-xs">{entry.employee.name}</div>
                      <div className="text-[9px] text-slate-400 font-mono mt-0.5">{entry.employee.nip}</div>
                    </td>
                    {internalKeys.map(key => (
                      <td key={key} className="px-2 py-3">
                        {isEditMode ? (
                          <input 
                            type="number"
                            value={entry.deductions[key] || ''}
                            onChange={(e) => handleInputChange(entry.id, key, e.target.value)}
                            placeholder="0"
                            className="w-full text-right bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] font-mono focus:ring-2 focus:ring-emerald-500 outline-none hover:border-emerald-300 transition-colors"
                          />
                        ) : (
                          <div className={`px-2 py-1.5 text-right text-[11px] font-mono rounded-lg transition-colors ${entry.deductions[key] > 0 ? 'text-rose-600 font-black bg-rose-50/50' : 'text-slate-300'}`}>
                            {entry.deductions[key] > 0 ? entry.deductions[key].toLocaleString('id-ID') : '-'}
                          </div>
                        )}
                      </td>
                    ))}
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => handleDelete(entry.id, entry.employee.name)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                        title="Hapus Data Baris Ini"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="bg-emerald-900 border-t-2 border-emerald-950">
              <tr className="font-black text-white">
                <td className="px-6 py-5 sticky left-0 bg-emerald-900 z-10 text-[11px] uppercase tracking-widest">TOTAL {currentMonth} {currentYear}</td>
                {internalKeys.map(key => (
                  <td key={key} className="px-4 py-5 text-right text-[11px] font-mono border-l border-emerald-800/50">
                    {calculateTotal(key).toLocaleString('id-ID')}
                  </td>
                ))}
                <td className="px-6 py-5 bg-emerald-900 border-l border-emerald-800/50"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl flex gap-5 items-start">
          <div className="bg-amber-100 p-3 rounded-2xl shrink-0">
             <AlertTriangle className="w-6 h-6 text-amber-700" />
          </div>
          <div>
            <h4 className="font-bold text-amber-900 text-sm mb-1">Peringatan Penghapusan</h4>
            <p className="text-xs text-amber-800 leading-relaxed">
              Tombol <strong>Hapus Semua</strong> akan membersihkan seluruh data potongan internal di tabel ini untuk periode terpilih. Gunakan dengan hati-hati.
            </p>
          </div>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl flex gap-5 items-start">
          <div className="bg-emerald-100 p-3 rounded-2xl shrink-0">
             <FileSpreadsheet className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h4 className="font-bold text-emerald-900 text-sm mb-1">Integritas Data Gaji</h4>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Penghapusan ini hanya berdampak pada potongan internal. Penggajian Pokok/GPP yang sudah diimpor tidak akan terhapus demi menjaga keutuhan slip gabungan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeductionSummary;