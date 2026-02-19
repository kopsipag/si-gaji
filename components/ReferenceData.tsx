
import React, { useState, useEffect } from 'react';
import { Info, Search, List, Database, Percent, UserCheck, Plus, Edit2, Trash2, X, Check } from 'lucide-react';

interface Bendahara {
  id: string;
  nama: string;
  nip: string;
  jabatan: string;
}

const GOLONGAN_DATA = [
  { kode: '4E', pangkat: 'Pembina Utama', ruang: 'IV/e' },
  { kode: '4D', pangkat: 'Pembina Utama Madya', ruang: 'IV/d' },
  { kode: '4C', pangkat: 'Pembina Utama Muda', ruang: 'IV/c' },
  { kode: '4B', pangkat: 'Pembina Tk. I', ruang: 'IV/b' },
  { kode: '4A', pangkat: 'Pembina', ruang: 'IV/a' },
  { kode: '3D', pangkat: 'Penata Tk. I', ruang: 'III/d' },
  { kode: '3C', pangkat: 'Penata', ruang: 'III/c' },
  { kode: '3B', pangkat: 'Penata Muda Tk. I', ruang: 'III/b' },
  { kode: '3A', pangkat: 'Penata Muda', ruang: 'III/a' },
  { kode: '2D', pangkat: 'Pengatur Tk. I', ruang: 'II/d' },
  { kode: '2C', pangkat: 'Pengatur', ruang: 'II/c' },
  { kode: '2B', pangkat: 'Pengatur Muda Tk. I', ruang: 'II/b' },
  { kode: '2A', pangkat: 'Pengatur Muda', ruang: 'II/a' },
];

const JABATAN_CODES = [
  { kode: '00001', nama: 'Ketua Pengadilan Agama' },
  { kode: '00002', nama: 'Wakil Ketua Pengadilan Agama' },
  { kode: '00003', nama: 'Hakim Utama / Utama Muda' },
  { kode: '00004', nama: 'Hakim Madya / Madya Pratama' },
  { kode: '00021', nama: 'Panitera' },
  { kode: '00022', nama: 'Sekretaris' },
  { kode: '00025', nama: 'Panitera Muda Hukum' },
  { kode: '00026', nama: 'Panitera Muda Permohonan' },
  { kode: '00027', nama: 'Panitera Muda Gugatan' },
  { kode: '00100', nama: 'Kasubbag Kepegawaian, Organisasi, dan Tata Laksana' },
  { kode: '00101', nama: 'Kasubbag Umum dan Keuangan' },
  { kode: '00102', nama: 'Kasubbag Perencanaan, TI, dan Pelaporan' },
  { kode: '00030', nama: 'Panitera Pengganti' },
  { kode: '00031', nama: 'Jurusita' },
  { kode: '00032', nama: 'Jurusita Pengganti' },
  { kode: '00600', nama: 'Pranata Komputer' },
  { kode: '00610', nama: 'Analis Perkara Peradilan' },
  { kode: '00999', nama: 'Staf / Pelaksana Administrasi' },
];

const KOMPONEN_GAJI = [
  { field: 'gjpokok', label: 'Gaji Pokok', desc: 'Gaji dasar berdasarkan golongan/ruang (GPP)' },
  { field: 'tjistri', label: 'Tj. Istri/Suami', desc: '10% dari Gaji Pokok' },
  { field: 'tjkompe', label: 'Tj. Kinerja', desc: 'Remunerasi (Tukin) Mahkamah Agung' },
  { field: 'pphim', label: 'PPHIM', desc: 'Potongan Persatuan Hakim Islam Indonesia (Khusus Hakim)' },
  { field: 'iuranDyk', label: 'Iuran DYK', desc: 'Dharmayukti Karini (Organisasi Wanita Peradilan)' },
  { field: 'ipaspi', label: 'IPASPI', desc: 'Ikatan Panitera dan Sekretaris Pengadilan Indonesia' },
  { field: 'arisanPa', label: 'Arisan PA/PN', desc: 'Iuran arisan internal kantor' },
  { field: 'ptwp', label: 'PTWP', desc: 'Persatuan Tenis Warga Pengadilan' },
  { field: 'ikahi', label: 'IKAHI', desc: 'Ikatan Hakim Indonesia' },
  { field: 'baznas', label: 'NH/BMH/Baznas', desc: 'Potongan zakat, infaq, atau sedekah pegawai' },
  { field: 'simWajibKop', label: 'Simp. Wajib Koperasi', desc: 'Simpanan rutin koperasi pegawai' },
  { field: 'angsKopGaji', label: 'Angs. Kop. (Gaji)', desc: 'Angsuran pinjaman koperasi via gaji' },
  { field: 'tabKurban', label: 'Tab. Kurban', desc: 'Tabungan persiapan Idul Adha' },
  { field: 'tabHariRaya', label: 'Tab. Hari Raya', desc: 'Tabungan persiapan Idul Fitri (THR Internal)' },
];

const INITIAL_BENDAHARA: Bendahara[] = [
  { id: '1', nama: 'H. MOHAMMAD ANWAR, S.H.', nip: '196805121992031002', jabatan: 'Bendahara Pengeluaran' },
];

const ReferenceData: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'golongan' | 'jabatan' | 'komponen' | 'bendahara'>('golongan');
  const [search, setSearch] = useState('');
  
  const [bendaharas, setBendaharas] = useState<Bendahara[]>(() => {
    const saved = localStorage.getItem('pa_gresik_ref_bendahara');
    return saved ? JSON.parse(saved) : INITIAL_BENDAHARA;
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Bendahara, 'id'>>({ nama: '', nip: '', jabatan: '' });

  useEffect(() => {
    localStorage.setItem('pa_gresik_ref_bendahara', JSON.stringify(bendaharas));
  }, [bendaharas]);

  const handleOpenModal = (bendahara?: Bendahara) => {
    if (bendahara) {
      setEditingId(bendahara.id);
      setFormData({ nama: bendahara.nama, nip: bendahara.nip, jabatan: bendahara.jabatan });
    } else {
      setEditingId(null);
      setFormData({ nama: '', nip: '', jabatan: '' });
    }
    setIsModalOpen(true);
  };

  const handleSaveBendahara = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setBendaharas(prev => prev.map(b => b.id === editingId ? { ...formData, id: editingId } : b));
    } else {
      const newBendahara = { ...formData, id: Math.random().toString(36).substring(7) };
      setBendaharas(prev => [...prev, newBendahara]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteBendahara = (id: string) => {
    if (confirm('Hapus referensi bendahara ini?')) {
      setBendaharas(prev => prev.filter(b => b.id !== id));
    }
  };

  const filterData = (data: any[]) => 
    data.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(search.toLowerCase())
      )
    );

  return (
    <div className="p-8">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Pusat Referensi Data</h2>
        <p className="text-slate-500">Panduan kode standar GPP Satker, Gajiweb Kemenkeu, dan Komponen Internal PA Gresik.</p>
      </header>

      <div className="flex flex-wrap gap-4 mb-8 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm inline-flex">
        <button 
          onClick={() => setActiveTab('golongan')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'golongan' ? 'bg-emerald-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <List className="w-4 h-4" /> Golongan
        </button>
        <button 
          onClick={() => setActiveTab('jabatan')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'jabatan' ? 'bg-emerald-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Database className="w-4 h-4" /> Kode Jabatan
        </button>
        <button 
          onClick={() => setActiveTab('komponen')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'komponen' ? 'bg-emerald-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <Percent className="w-4 h-4" /> Komponen
        </button>
        <button 
          onClick={() => setActiveTab('bendahara')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'bendahara' ? 'bg-emerald-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
        >
          <UserCheck className="w-4 h-4" /> Bendahara
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/30">
          <div className="flex items-center gap-2 text-emerald-800">
            <Info className="w-5 h-5" />
            <span className="font-bold uppercase tracking-wider text-xs">
              Daftar Referensi {activeTab}
            </span>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            {activeTab === 'bendahara' && (
              <button 
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2 bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-800 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" /> Tambah Bendahara
              </button>
            )}
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari referensi..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none shadow-inner"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            {activeTab === 'golongan' && (
              <>
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Kode (KDGAPOK)</th>
                    <th className="px-8 py-4">Nama Pangkat</th>
                    <th className="px-8 py-4">Ruang/Golongan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterData(GOLONGAN_DATA).map(item => (
                    <tr key={item.kode} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-8 py-4 font-mono font-bold text-emerald-700 text-sm">{item.kode}</td>
                      <td className="px-8 py-4 text-sm font-medium text-slate-800">{item.pangkat}</td>
                      <td className="px-8 py-4 text-sm text-slate-500">{item.ruang}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}

            {activeTab === 'jabatan' && (
              <>
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Kode Gajiweb (KDJAB)</th>
                    <th className="px-8 py-4">Nama Jabatan Satker</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterData(JABATAN_CODES).map(item => (
                    <tr key={item.kode} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-8 py-4 font-mono font-bold text-amber-700 text-sm">{item.kode}</td>
                      <td className="px-8 py-4 text-sm font-medium text-slate-800 uppercase tracking-tight">{item.nama}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}

            {activeTab === 'komponen' && (
              <>
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Field Database</th>
                    <th className="px-8 py-4">Nama Komponen</th>
                    <th className="px-8 py-4">Keterangan / Aturan Kalkulasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterData(KOMPONEN_GAJI).map(item => (
                    <tr key={item.field} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-8 py-4 font-mono text-emerald-800 bg-emerald-50/30 text-xs">{item.field}</td>
                      <td className="px-8 py-4 text-sm font-bold text-slate-800">{item.label}</td>
                      <td className="px-8 py-4 text-sm text-slate-500 italic">{item.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}

            {activeTab === 'bendahara' && (
              <>
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Nama Lengkap</th>
                    <th className="px-8 py-4">NIP</th>
                    <th className="px-8 py-4">Jabatan</th>
                    <th className="px-8 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterData(bendaharas).map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-8 py-4 text-sm font-bold text-slate-800">{item.nama}</td>
                      <td className="px-8 py-4 font-mono text-emerald-700 text-sm">{item.nip}</td>
                      <td className="px-8 py-4 text-sm text-slate-500">{item.jabatan}</td>
                      <td className="px-8 py-4">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => handleOpenModal(item)}
                            className="p-1.5 text-slate-400 hover:text-amber-600 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteBendahara(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
          </table>
        </div>
        
        {filterData(
          activeTab === 'golongan' ? GOLONGAN_DATA : 
          activeTab === 'jabatan' ? JABATAN_CODES : 
          activeTab === 'komponen' ? KOMPONEN_GAJI : 
          bendaharas
        ).length === 0 && (
          <div className="p-12 text-center">
            <p className="text-slate-400 text-sm">Tidak ada referensi ditemukan untuk kata kunci "{search}"</p>
          </div>
        )}
      </div>
      
      {/* Modal Bendahara */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-emerald-900 px-6 py-4 text-white flex justify-between items-center">
              <h3 className="font-bold">{editingId ? 'Ubah Bendahara' : 'Tambah Bendahara'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="hover:opacity-70"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveBendahara} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nama Lengkap & Gelar</label>
                <input 
                  required
                  type="text"
                  value={formData.nama}
                  onChange={e => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">NIP (18 Digit)</label>
                <input 
                  required
                  type="text"
                  value={formData.nip}
                  onChange={e => setFormData({ ...formData, nip: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Jabatan Spesifik</label>
                <input 
                  required
                  type="text"
                  value={formData.jabatan}
                  onChange={e => setFormData({ ...formData, jabatan: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Contoh: Bendahara Pengeluaran"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors text-sm"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-800 text-white font-bold rounded-xl hover:bg-emerald-900 shadow-lg flex items-center justify-center gap-2 text-sm"
                >
                  <Check className="w-4 h-4" /> Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <div className="mt-8 bg-amber-50 border border-amber-100 p-6 rounded-2xl flex gap-4 items-start">
        <Info className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-amber-900 text-sm mb-1">Catatan Penting</h4>
          <p className="text-xs text-amber-800 leading-relaxed">
            Kode-kode di atas adalah referensi standar yang digunakan pada aplikasi GPP Satker (Desktop) dan Gajiweb (Cloud) Direktorat Jenderal Perbendaharaan Kemenkeu. Pastikan data bendahara dan komponen gaji sudah sesuai dengan SK terbaru untuk akurasi slip gaji digital.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReferenceData;
