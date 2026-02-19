
import React, { useState } from 'react';
import { UserPlus, Search, MoreVertical, X, Check } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeManagementProps {
  employees: Employee[];
  onAdd: (emp: Employee) => void;
}

const RANK_OPTIONS = [
  'Pembina Utama (IV/e)', 'Pembina Utama Madya (IV/d)', 'Pembina Utama Muda (IV/c)',
  'Pembina Tk. I (IV/b)', 'Pembina (IV/a)', 'Penata Tk. I (III/d)',
  'Penata (III/c)', 'Penata Muda Tk. I (III/b)', 'Penata Muda (III/a)',
  'Pengatur Tk. I (II/d)', 'Pengatur (II/c)', 'Pengatur Muda Tk. I (II/b)', 'Pengatur Muda (II/a)'
];

const EmployeeManagement: React.FC<EmployeeManagementProps> = ({ employees, onAdd }) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newEmp, setNewEmp] = useState<Omit<Employee, 'id'>>({
    name: '',
    nip: '',
    rank: RANK_OPTIONS[6],
    position: '',
    unit: 'Kepaniteraan'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...newEmp,
      id: Math.random().toString(36).substr(2, 9)
    });
    setNewEmp({ name: '', nip: '', rank: RANK_OPTIONS[6], position: '', unit: 'Kepaniteraan' });
    setShowModal(false);
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    emp.nip.includes(searchTerm)
  );

  return (
    <div className="p-8">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Manajemen Pegawai</h2>
          <p className="text-slate-500">Kelola data kepegawaian Pengadilan Agama Gresik Kelas IA.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-800 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-900 shadow-lg transition-all active:scale-95"
        >
          <UserPlus className="w-5 h-5" /> Tambah Pegawai
        </button>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Cari berdasarkan nama atau NIP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Menampilkan {filteredEmployees.length} dari {employees.length} Pegawai
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="px-6 py-4">Nama & NIP</th>
                <th className="px-6 py-4">Jabatan</th>
                <th className="px-6 py-4">Golongan</th>
                <th className="px-6 py-4">Unit Kerja</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800 text-sm">{emp.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono">{emp.nip}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md text-xs font-bold uppercase tracking-tight border border-emerald-100">
                      {emp.position}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                    {emp.rank}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {emp.unit}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-400 hover:text-emerald-700 transition-all">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Pegawai */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-emerald-900 px-8 py-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Tambah Pegawai Baru</h3>
                <p className="text-emerald-300 text-xs mt-1">Lengkapi data identitas pegawai PA Gresik</p>
              </div>
              <button onClick={() => setShowModal(false)} className="hover:bg-emerald-800 p-2 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Nama Lengkap & Gelar</label>
                    <input 
                      required
                      type="text"
                      placeholder="Contoh: Dr. Ahmad Fauzi, M.H.I."
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newEmp.name}
                      onChange={e => setNewEmp({...newEmp, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">NIP (18 Digit)</label>
                    <input 
                      required
                      type="text"
                      maxLength={18}
                      placeholder="Contoh: 198001012010011001"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                      value={newEmp.nip}
                      onChange={e => setNewEmp({...newEmp, nip: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">Pangkat / Golongan</label>
                  <select 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={newEmp.rank}
                    onChange={e => setNewEmp({...newEmp, rank: e.target.value})}
                  >
                    {RANK_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Jabatan</label>
                    <input 
                      required
                      type="text"
                      placeholder="Jurusita / Panitera..."
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newEmp.position}
                      onChange={e => setNewEmp({...newEmp, position: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Unit Kerja</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={newEmp.unit}
                      onChange={e => setNewEmp({...newEmp, unit: e.target.value})}
                    >
                      <option value="Pimpinan">Pimpinan</option>
                      <option value="Kepaniteraan">Kepaniteraan</option>
                      <option value="Kesekretariatan">Kesekretariatan</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 px-4 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 px-4 bg-emerald-800 text-white font-bold rounded-xl hover:bg-emerald-900 shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Check className="w-5 h-5" /> Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
