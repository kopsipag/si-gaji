
import React from 'react';
import { LayoutDashboard, FilePlus, History, Sparkles, LogOut, Gavel, BookOpen, BadgeDollarSign, Layers, ClipboardList, Settings } from 'lucide-react';
import { Page } from '../types';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, onLogout }) => {
  const menuItems = [
    { id: Page.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: Page.GENERATE_SLIP, label: 'Buat Slip Gaji', icon: FilePlus },
    { id: Page.GENERATE_RENUM_SLIP, label: 'Buat Slip Tukin', icon: BadgeDollarSign },
    { id: Page.GENERATE_COMBINED_SLIP, label: 'Slip Gabungan', icon: Layers },
    { id: Page.POTONGAN_INTERNAL, label: 'Daftar Potongan', icon: ClipboardList },
    { id: Page.HISTORY, label: 'Riwayat Slip', icon: History },
    { id: Page.REFERENCE, label: 'Referensi', icon: BookOpen },
    { id: Page.AI_CONSULTANT, label: 'Asisten AI', icon: Sparkles },
    { id: Page.SETTINGS, label: 'Pengaturan Akun', icon: Settings },
  ];

  return (
    <div className="w-64 bg-pa-blue-dark text-white h-screen flex flex-col fixed left-0 top-0 z-40 no-print border-r border-pa-blue-dark/10">
      <div className="p-6 flex items-center gap-3 border-b border-white/10">
        <div className="bg-pa-yellow p-2 rounded-lg">
          <Gavel className="w-6 h-6 text-pa-blue-dark" />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight text-white">SI-GAJI DIGITAL</h1>
          <p className="text-[10px] text-pa-yellow font-bold uppercase tracking-wider">PA Gresik Kelas IA</p>
        </div>
      </div>

      <nav className="flex-1 mt-6 px-3 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-all duration-200 ${
              activePage === item.id
                ? 'bg-pa-yellow text-pa-blue-dark font-bold shadow-md'
                : 'hover:bg-white/5 text-white/70 hover:text-white'
            }`}
          >
            <item.icon className={`w-5 h-5 ${activePage === item.id ? 'text-pa-blue-dark' : 'text-white/40'}`} />
            <span className="text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="bg-pa-blue-mid/20 p-4 rounded-xl mb-4 border border-white/10">
          <p className="text-[10px] text-white/50 mb-1 font-bold uppercase tracking-widest">Status Sistem</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-pa-yellow animate-pulse"></div>
            <span className="text-[10px] font-bold text-white uppercase">Server Sinkron</span>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-white/40 hover:text-white transition-colors group"
        >
          <LogOut className="w-4 h-4 group-hover:text-pa-yellow transition-colors" />
          Keluar
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
