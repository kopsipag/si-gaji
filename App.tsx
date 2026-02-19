
import React, { useState, useEffect, useRef } from 'react';
import { Page, PayslipEntry, TukinEntry } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import PayslipForm from './components/PayslipForm';
import TukinForm from './components/TukinForm';
import CombinedSlipForm, { CombinedEntry } from './components/CombinedSlipForm';
import AIConsultant from './components/AIConsultant';
import ReferenceData from './components/ReferenceData';
import DeductionSummary from './components/DeductionSummary';
import Settings from './components/Settings';
import Login from './components/Login';
import { Database, Search, FileText, Trash2, Eye, Calendar, Printer, Download, Filter, FileCheck, Loader2, ChevronRight, X, ArrowLeft, Layers, CheckCircle2, AlertCircle, LogOut } from 'lucide-react';
import { MONTHS } from './constants';
import PayslipPreview from './components/PayslipPreview';
import TukinPreview from './components/TukinPreview';
import CombinedSlipPreview from './components/CombinedSlipPreview';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('pa_gresik_auth') === 'true';
  });
  const [activePage, setActivePage] = useState<Page>(Page.DASHBOARD);
  const [selectedPeriod, setSelectedPeriod] = useState<{month: string, year: number} | null>(null);
  const [isBatchPrinting, setIsBatchPrinting] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0 });
  const [isExporting, setIsExporting] = useState(false);
  
  // State for previewing items from History
  const [viewingGaji, setViewingGaji] = useState<PayslipEntry | null>(null);
  const [viewingTukin, setViewingTukin] = useState<TukinEntry | null>(null);
  const [viewingCombined, setViewingCombined] = useState<CombinedEntry | null>(null);
  
  // Batch rendering states
  const [batchItem, setBatchItem] = useState<{ type: 'gaji' | 'tukin' | 'combined', data: any } | null>(null);
  
  const pdfRef = useRef<HTMLDivElement>(null);
  const batchRef = useRef<HTMLDivElement>(null);
  
  // Lifted States initialized from Local Storage (Database Sync)
  const [payslipEntries, setPayslipEntries] = useState<PayslipEntry[]>(() => {
    const saved = localStorage.getItem('pa_gresik_database_payslips');
    return saved ? JSON.parse(saved) : [];
  });

  const [tukinEntries, setTukinEntries] = useState<TukinEntry[]>(() => {
    const saved = localStorage.getItem('pa_gresik_database_tukin');
    return saved ? JSON.parse(saved) : [];
  });

  // Automatically sync to Local Database whenever data changes
  useEffect(() => {
    localStorage.setItem('pa_gresik_database_payslips', JSON.stringify(payslipEntries));
  }, [payslipEntries]);

  useEffect(() => {
    localStorage.setItem('pa_gresik_database_tukin', JSON.stringify(tukinEntries));
  }, [tukinEntries]);

  const handleLogin = (status: boolean) => {
    setIsAuthenticated(status);
    localStorage.setItem('pa_gresik_auth', status.toString());
  };

  const handleLogout = () => {
    if (confirm('Apakah Anda yakin ingin keluar dari sistem?')) {
      // Clear session state
      setIsAuthenticated(false);
      localStorage.removeItem('pa_gresik_auth');
      
      // Reset navigation and view states
      setActivePage(Page.DASHBOARD);
      setSelectedPeriod(null);
      setViewingGaji(null);
      setViewingTukin(null);
      setViewingCombined(null);
    }
  };

  // Grouping logic for History Summary
  const periods = Array.from(new Set([
    ...payslipEntries.map(e => `${e.month} ${e.year}`),
    ...tukinEntries.map(e => `${e.month} ${e.year}`)
  ])).map(p => {
    const [month, year] = p.split(' ');
    return { month, year: parseInt(year) };
  }).sort((a, b) => {
    const monthA = MONTHS.indexOf(a.month);
    const monthB = MONTHS.indexOf(b.month);
    return b.year - a.year || monthB - monthA;
  });

  const generatePDFBlob = async (element: HTMLElement): Promise<Blob> => {
    const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    return pdf.output('blob');
  };

  const handlePrintBatch = async (month: string, year: number) => {
    const gajiInPeriod = payslipEntries.filter(e => e.month === month && e.year === year);
    const tukinInPeriod = tukinEntries.filter(e => e.month === month && e.year === year);
    
    // Create Combined Entries for Batch
    const allNips = new Set([
      ...gajiInPeriod.map(g => g.employee.nip),
      ...tukinInPeriod.map(t => t.employee.nip)
    ]);

    const combinedEntries: CombinedEntry[] = Array.from(allNips).map(nip => {
      const gajiEntry = gajiInPeriod.find(g => g.employee.nip === nip);
      const tukinEntry = tukinInPeriod.find(t => t.employee.nip === nip);
      const primaryEmp = gajiEntry?.employee || tukinEntry?.employee;
      
      return {
        id: Math.random().toString(36).substring(7),
        month: month,
        year: year,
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
    
    const total = combinedEntries.length;
    if (total === 0) {
      alert("Tidak ada data untuk dicetak pada periode ini.");
      return;
    }

    setIsBatchPrinting(true);
    setBatchProgress({ current: 0, total });
    
    const zip = new JSZip();
    const folderName = `Arsip_Slip_Gabungan_${month}_${year}`;
    const rootFolder = zip.folder(folderName);

    try {
      // Process Combined Slips
      for (let i = 0; i < combinedEntries.length; i++) {
        const entry = combinedEntries[i];
        setBatchItem({ type: 'combined', data: entry });
        setBatchProgress(prev => ({ ...prev, current: prev.current + 1 }));
        
        // Wait for render to complete
        await new Promise(resolve => setTimeout(resolve, 600));
        
        if (batchRef.current) {
          const blob = await generatePDFBlob(batchRef.current);
          const fileName = `Slip_Gabungan_${entry.employee.nip}_${entry.employee.name.replace(/\s+/g, '_')}.pdf`;
          rootFolder?.file(fileName, blob);
        }
      }

      const content = await zip.generateAsync({ type: "blob" });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `${folderName}.zip`;
      link.click();
      
      alert(`Berhasil membuat arsip ZIP berisi ${total} slip gabungan.`);
    } catch (err) {
      console.error("Batch Print Error:", err);
      alert("Terjadi kesalahan saat membuat arsip kolektif.");
    } finally {
      setIsBatchPrinting(false);
      setBatchItem(null);
    }
  };

  const handleDownloadPDF = async (name: string, month: string, year: number) => {
    if (!pdfRef.current) return;
    setIsExporting(true);
    try {
      const element = pdfRef.current;
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Slip_${name.replace(/\s+/g, '_')}_${month}_${year}.pdf`);
    } catch (err) {
      alert('Gagal mengunduh PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteEntry = (type: 'gaji' | 'tukin', id: string) => {
    if(confirm('Hapus arsip ini secara permanen dari database?')) {
      if(type === 'gaji') setPayslipEntries(prev => prev.filter(e => e.id !== id));
      else setTukinEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  const renderContent = () => {
    if (viewingGaji) {
      return (
        <div className="p-8">
          <div className="no-print mb-6 flex justify-between items-center">
            <button onClick={() => setViewingGaji(null)} className="flex items-center gap-2 text-pa-blue-dark font-bold hover:underline">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Riwayat
            </button>
            <div className="flex gap-3">
              <button 
                onClick={() => handleDownloadPDF(viewingGaji.employee.name, viewingGaji.month, viewingGaji.year)} 
                disabled={isExporting}
                className="bg-amber-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-700 shadow-lg font-bold disabled:opacity-50"
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Unduh PDF
              </button>
              <button onClick={() => window.print()} className="bg-emerald-800 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-900 shadow-lg font-bold">
                <Printer className="w-4 h-4" /> Cetak Slip
              </button>
            </div>
          </div>
          <div ref={pdfRef}>
            <PayslipPreview 
              employee={viewingGaji.employee} 
              month={viewingGaji.month} 
              year={viewingGaji.year} 
              earnings={viewingGaji.earnings} 
              deductions={viewingGaji.deductions} 
            />
          </div>
        </div>
      );
    }

    if (viewingTukin) {
      return (
        <div className="p-8">
          <div className="no-print mb-6 flex justify-between items-center">
            <button onClick={() => setViewingTukin(null)} className="flex items-center gap-2 text-pa-blue-dark font-bold hover:underline">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Riwayat
            </button>
            <div className="flex gap-3">
              <button 
                onClick={() => handleDownloadPDF(viewingTukin.employee.name, viewingTukin.month, viewingTukin.year)} 
                disabled={isExporting}
                className="bg-amber-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-700 shadow-lg font-bold disabled:opacity-50"
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Unduh PDF
              </button>
              <button onClick={() => window.print()} className="bg-emerald-800 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-900 shadow-lg font-bold">
                <Printer className="w-4 h-4" /> Cetak Slip Tukin
              </button>
            </div>
          </div>
          <div ref={pdfRef}>
            <TukinPreview entry={viewingTukin} />
          </div>
        </div>
      );
    }

    if (viewingCombined) {
      return (
        <div className="p-8">
          <div className="no-print mb-6 flex justify-between items-center">
            <button onClick={() => setViewingCombined(null)} className="flex items-center gap-2 text-pa-blue-dark font-bold hover:underline">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Riwayat
            </button>
            <div className="flex gap-3">
              <button 
                onClick={() => handleDownloadPDF(viewingCombined.employee.name, viewingCombined.month, viewingCombined.year)} 
                disabled={isExporting}
                className="bg-amber-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-amber-700 shadow-lg font-bold disabled:opacity-50"
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Unduh PDF
              </button>
              <button onClick={() => window.print()} className="bg-emerald-950 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-black shadow-lg font-bold">
                <Printer className="w-4 h-4" /> Cetak Slip Gabungan
              </button>
            </div>
          </div>
          <div ref={pdfRef}>
            <CombinedSlipPreview entry={viewingCombined} />
          </div>
        </div>
      );
    }

    switch (activePage) {
      case Page.DASHBOARD:
        return <Dashboard payslipEntries={payslipEntries} tukinEntries={tukinEntries} />;
      case Page.GENERATE_SLIP:
        return <PayslipForm entries={payslipEntries} setEntries={setPayslipEntries} />;
      case Page.GENERATE_RENUM_SLIP:
        return <TukinForm entries={tukinEntries} setEntries={setTukinEntries} />;
      case Page.GENERATE_COMBINED_SLIP:
        return <CombinedSlipForm 
          sourceGaji={payslipEntries} 
          sourceTukin={tukinEntries} 
          setGaji={setPayslipEntries} 
          setTukin={setTukinEntries} 
        />;
      case Page.POTONGAN_INTERNAL:
        return <DeductionSummary entries={payslipEntries} setEntries={setPayslipEntries} />;
      case Page.REFERENCE:
        return <ReferenceData />;
      case Page.AI_CONSULTANT:
        return <AIConsultant />;
      case Page.SETTINGS:
        return <Settings />;
      case Page.HISTORY:
        if (selectedPeriod) {
          const gajiInPeriod = payslipEntries.filter(e => e.month === selectedPeriod.month && e.year === selectedPeriod.year);
          const tukinInPeriod = tukinEntries.filter(e => e.month === selectedPeriod.month && e.year === selectedPeriod.year);
          
          // Logic for generating Combined Entries for this specific period in UI
          const allNips = Array.from(new Set([
            ...gajiInPeriod.map(g => g.employee.nip),
            ...tukinInPeriod.map(t => t.employee.nip)
          ]));

          const combinedInPeriod: CombinedEntry[] = allNips.map(nip => {
            const gajiEntry = gajiInPeriod.find(g => g.employee.nip === nip);
            const tukinEntry = tukinInPeriod.find(t => t.employee.nip === nip);
            const primaryEmp = gajiEntry?.employee || tukinEntry?.employee;
            
            return {
              id: Math.random().toString(36).substring(7),
              month: selectedPeriod.month,
              year: selectedPeriod.year,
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

          return (
            <div className="p-8">
              <button onClick={() => setSelectedPeriod(null)} className="mb-6 flex items-center gap-2 text-pa-blue-dark font-bold hover:underline no-print">
                <X className="w-4 h-4" /> Kembali ke Ringkasan Periode
              </button>
              <header className="mb-8 bg-pa-blue-dark text-white p-8 rounded-3xl flex justify-between items-center shadow-xl">
                <div>
                  <h3 className="text-2xl font-black">Detail Arsip: {selectedPeriod.month} {selectedPeriod.year}</h3>
                  <p className="text-xs text-pa-yellow uppercase font-bold tracking-widest mt-1">Status: Tersinkronisasi dengan {allNips.length} pegawai terkonsolidasi</p>
                </div>
                <button 
                  onClick={() => handlePrintBatch(selectedPeriod.month, selectedPeriod.year)}
                  disabled={isBatchPrinting}
                  className="bg-pa-yellow text-pa-blue-dark px-8 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-white transition-all shadow-lg active:scale-95 disabled:opacity-50"
                >
                  {isBatchPrinting ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> {batchProgress.current}/{batchProgress.total}</>
                  ) : (
                    <><Printer className="w-5 h-5" /> Cetak Kolektif Gabungan</>
                  )}
                </button>
              </header>

              {/* NEW SECTION: Daftar Slip Gabungan Per Pegawai */}
              <div className="mb-12 bg-white rounded-3xl border border-pa-blue-dark/10 shadow-lg overflow-hidden flex flex-col">
                 <div className="p-6 bg-emerald-950 text-white font-black text-sm uppercase tracking-widest flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Layers className="w-5 h-5 text-emerald-400" /> 
                      Daftar Slip Gabungan Terkonsolidasi (Gaji + Tukin)
                    </div>
                    <span className="bg-emerald-900 px-3 py-1 rounded-full text-[10px]">{combinedInPeriod.length} Pegawai</span>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        <tr>
                          <th className="px-6 py-4">Nama / NIP Pegawai</th>
                          <th className="px-6 py-4 text-center">Status GPP</th>
                          <th className="px-6 py-4 text-center">Status Tukin</th>
                          <th className="px-6 py-4 text-right">Estimasi Netto Gabungan</th>
                          <th className="px-6 py-4 text-center">Tindakan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {combinedInPeriod.map(entry => {
                          const gajiNetto = entry.gaji ? (Object.values(entry.gaji.earnings) as number[]).reduce((a,b)=>a+b,0) - (Object.values(entry.gaji.deductions) as number[]).reduce((a,b)=>a+b,0) : 0;
                          const tukinNetto = entry.tukin?.netto || 0;
                          const totalNetto = gajiNetto + tukinNetto;
                          
                          return (
                            <tr key={entry.employee.nip} className="hover:bg-emerald-50/30 transition-colors">
                              <td className="px-6 py-4">
                                <div className="font-bold text-slate-800">{entry.employee.name}</div>
                                <div className="text-[9px] font-mono text-slate-400">{entry.employee.nip}</div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                {entry.gaji ? <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" /> : <AlertCircle className="w-4 h-4 text-slate-300 mx-auto" />}
                              </td>
                              <td className="px-6 py-4 text-center">
                                {entry.tukin ? <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" /> : <AlertCircle className="w-4 h-4 text-slate-300 mx-auto" />}
                              </td>
                              <td className="px-6 py-4 text-right font-mono font-bold text-emerald-900">
                                Rp {totalNetto.toLocaleString('id-ID')}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <button 
                                  onClick={() => setViewingCombined(entry)}
                                  className="bg-emerald-900 text-white px-4 py-1.5 rounded-lg font-bold flex items-center gap-2 hover:bg-black transition-all mx-auto shadow-sm text-[10px]"
                                >
                                  <Layers className="w-3 h-3 text-emerald-400" /> Cetak Gabungan
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                 </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Tabel Gaji - Tetap Ada */}
                <div className="bg-white rounded-3xl border border-pa-blue-dark/5 shadow-sm overflow-hidden flex flex-col">
                   <div className="p-4 bg-emerald-900 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                     <FileText className="w-4 h-4 text-emerald-400" /> Daftar Rincian Gaji GPP
                   </div>
                   <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        <tr>
                          <th className="px-6 py-4">Nama / NIP</th>
                          <th className="px-6 py-4 text-right">Netto GPP</th>
                          <th className="px-6 py-4 text-center">Preview</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {gajiInPeriod.length === 0 ? (
                          <tr><td colSpan={3} className="p-10 text-center italic text-slate-300">Tidak ada data gaji.</td></tr>
                        ) : gajiInPeriod.map(e => (
                          <tr key={e.id} className="hover:bg-slate-50/50">
                            <td className="px-6 py-4">
                              <div className="font-bold text-slate-800">{e.employee.name}</div>
                              <div className="text-[9px] font-mono text-slate-400">{e.employee.nip}</div>
                            </td>
                            <td className="px-6 py-4 text-right font-mono font-bold text-emerald-700">
                              Rp {((Object.values(e.earnings) as number[]).reduce((a,b) => a+b, 0) - (Object.values(e.deductions) as number[]).reduce((a,b) => a+b, 0)).toLocaleString('id-ID')}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <button onClick={() => setViewingGaji(e)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl"><Printer className="w-4 h-4" /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                   </div>
                </div>

                {/* Tabel Tukin - Tetap Ada */}
                <div className="bg-white rounded-3xl border border-pa-blue-dark/5 shadow-sm overflow-hidden flex flex-col">
                   <div className="p-4 bg-amber-600 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                     <FileText className="w-4 h-4 text-amber-200" /> Daftar Rincian Tukin
                   </div>
                   <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        <tr>
                          <th className="px-6 py-4">Nama / NIP</th>
                          <th className="px-6 py-4 text-right">Netto Tukin</th>
                          <th className="px-6 py-4 text-center">Preview</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {tukinInPeriod.length === 0 ? (
                          <tr><td colSpan={3} className="p-10 text-center italic text-slate-300">Tidak ada data tukin.</td></tr>
                        ) : tukinInPeriod.map(e => (
                          <tr key={e.id} className="hover:bg-slate-50/50">
                            <td className="px-6 py-4">
                              <div className="font-bold text-slate-800">{e.employee.name}</div>
                              <div className="text-[9px] font-mono text-slate-400">{e.employee.nip}</div>
                            </td>
                            <td className="px-6 py-4 text-right font-mono font-bold text-amber-700">Rp {e.netto.toLocaleString('id-ID')}</td>
                            <td className="px-6 py-4 text-center">
                              <button onClick={() => setViewingTukin(e)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl"><Printer className="w-4 h-4" /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                   </div>
                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="p-8">
            <header className="mb-8">
              <h2 className="text-2xl font-bold text-pa-blue-dark">Riwayat Slip Gaji</h2>
              <p className="text-slate-500">Daftar arsip penggajian yang dikelompokkan berdasarkan periode slip.</p>
            </header>

            <div className="bg-white rounded-3xl border border-pa-blue-dark/5 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-pa-blue-bg text-[10px] font-black text-pa-blue-dark uppercase tracking-widest border-b border-pa-blue-dark/10">
                  <tr>
                    <th className="px-8 py-5">Sinkronisasi Terakhir</th>
                    <th className="px-8 py-5">Periode Slip</th>
                    <th className="px-8 py-5">Status Arsip</th>
                    <th className="px-8 py-5 text-center">Tindakan Cepat</th>
                    <th className="px-8 py-5 text-center">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pa-blue-bg">
                  {periods.length === 0 ? (
                    <tr><td colSpan={5} className="py-24 text-center text-slate-400 italic">Belum ada riwayat slip yang tersimpan di database lokal.</td></tr>
                  ) : (
                    periods.map((p, idx) => {
                      const gajiInPeriod = payslipEntries.filter(e => e.month === p.month && e.year === p.year);
                      const tukinInPeriod = tukinEntries.filter(e => e.month === p.month && e.year === p.year);
                      const uniqueNips = new Set([
                        ...gajiInPeriod.map(g => g.employee.nip),
                        ...tukinInPeriod.map(t => t.employee.nip)
                      ]);
                      const combinedCount = uniqueNips.size;
                      
                      return (
                        <tr key={idx} className="hover:bg-pa-blue-bg/20 transition-colors">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-3 text-sm font-bold text-pa-blue-dark">
                              <Database className="w-4 h-4 text-pa-blue-muted" />
                              {/* Fix: changed day: 'digit' to day: 'numeric' as per JS standards */}
                              {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-pa-yellow/20 text-pa-blue-dark border border-pa-yellow/30 rounded-full text-xs font-black uppercase tracking-widest">
                              {p.month} {p.year}
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-3 px-3 py-2 bg-pa-blue-dark/5 rounded-2xl border border-pa-blue-dark/10">
                              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 shadow-[0_0_10px_rgba(5,150,105,0.4)] animate-pulse"></div>
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black text-pa-blue-dark uppercase tracking-tight">Slip Gabungan Tersedia</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{combinedCount} Dokumen Terkonsolidasi</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <button 
                              onClick={() => handlePrintBatch(p.month, p.year)}
                              disabled={isBatchPrinting}
                              className="bg-pa-blue-dark text-white px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 hover:bg-black transition-all shadow-md active:scale-95 disabled:opacity-50"
                            >
                              {isBatchPrinting ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> ZIP {batchProgress.current}/{batchProgress.total}</>
                              ) : (
                                <><Printer className="w-4 h-4 text-pa-yellow" /> Cetak Kolektif</>
                              )}
                            </button>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <button 
                              onClick={() => setSelectedPeriod(p)}
                              className="p-3 bg-pa-blue-bg text-pa-blue-dark rounded-xl hover:bg-pa-yellow transition-all border border-pa-blue-dark/5"
                            >
                              <ChevronRight className="w-5 h-5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-12 bg-pa-yellow/10 border border-pa-yellow/20 p-8 rounded-[2.5rem] flex gap-6 items-center">
              <div className="w-20 h-20 bg-pa-yellow rounded-3xl flex items-center justify-center shadow-xl rotate-3 shrink-0">
                <FileCheck className="w-10 h-10 text-pa-blue-dark" />
              </div>
              <div>
                <h4 className="text-xl font-black text-pa-blue-dark mb-1 uppercase tracking-tight">Kemandirian Arsip Digital</h4>
                <p className="text-sm text-pa-blue-dark/70 leading-relaxed max-w-3xl font-medium">
                  Seluruh data yang Anda import atau edit di menu Gaji dan Tukin tersimpan secara otomatis di dalam tab Riwayat ini. Anda dapat mengelola arsip, melakukan audit periode, dan mencetak ulang slip kapan pun dibutuhkan.
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return <Dashboard payslipEntries={payslipEntries} tukinEntries={tukinEntries} />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-pa-blue-bg flex">
      <Sidebar activePage={activePage} setActivePage={setActivePage} onLogout={handleLogout} />
      
      <main className="flex-1 ml-64 min-h-screen">
        <header className="no-print h-16 bg-white border-b border-pa-blue-dark/5 flex items-center justify-between px-8 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-2 text-pa-blue-dark/40 text-sm font-medium">
            <span className="opacity-50 tracking-widest uppercase text-[10px] font-black">SI-GAJI</span>
            <span>/</span>
            <span className="text-pa-blue-dark font-bold capitalize tracking-tight">{activePage.toLowerCase().replace('_', ' ')}</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100/50 border border-emerald-200 rounded-full">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest">Sistem Aktif</span>
            </div>
            
            <div className="flex items-center gap-4 border-l border-pa-blue-dark/5 pl-6">
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-pa-blue-dark leading-none">Bendahara Gaji</span>
                <span className="text-[10px] text-pa-blue-muted font-bold uppercase tracking-widest mt-0.5">Administrator</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-pa-blue-dark rounded-xl flex items-center justify-center text-pa-yellow font-bold shadow-sm">
                  BG
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2.5 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-sm group"
                  title="Keluar dari Sistem"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="relative">
          {renderContent()}
        </div>
        
        {/* Hidden area for batch rendering and capture */}
        <div style={{ position: 'absolute', left: '-9999px', top: '0', width: '1000px' }}>
          <div ref={batchRef}>
            {batchItem?.type === 'gaji' && (
              <PayslipPreview 
                employee={batchItem.data.employee} 
                month={batchItem.data.month} 
                year={batchItem.data.year} 
                earnings={batchItem.data.earnings} 
                deductions={batchItem.data.deductions} 
              />
            )}
            {batchItem?.type === 'tukin' && (
              <TukinPreview entry={batchItem.data} />
            )}
            {batchItem?.type === 'combined' && (
              <CombinedSlipPreview entry={batchItem.data} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
