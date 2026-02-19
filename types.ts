
export interface Employee {
  id: string;
  name: string;
  nip: string;
  rank: string; // Pangkat/Golongan
  position: string; // Jabatan
  unit: string;
}

export interface SalaryComponents {
  gjpokok: number;
  tjistri: number;
  tjanak: number;
  tjupns: number;
  tjstruk: number;
  tjfungs: number;
  tjdaerah: number;
  tjpencil: number;
  tjlain: number;
  tjkompe: number;
  pembul: number;
  tjberas: number;
  tjpph: number;
}

export interface DeductionComponents {
  potpfk10: number;
  potpfk2: number;
  potpph: number;
  potswru: number;
  potkelbt: number;
  potlain: number;
  pottabru: number;
  bpjs: number;
  bpjs2: number;
  // Potongan Lainnya yang baru ditambahkan
  pphim: number;
  iuranDyk: number;
  ipaspi: number;
  arisanPa: number;
  arisanPaguyuban: number;
  ptwp: number;
  ikahi: number;
  angsuranDyk: number;
  danaSosialDyk: number;
  baznas: number;
  simWajibKop: number;
  angsKopGaji: number;
  angsKopTukin: number;
  tabKurban: number;
  tabHariRaya: number;
}

export interface PayslipEntry {
  id: string;
  employee: Employee;
  earnings: SalaryComponents;
  deductions: DeductionComponents;
  month: string;
  year: number;
}

export interface TukinEntry {
  id: string;
  employee: Employee;
  grade: number;
  tunjanganDasar: number;
  potonganAbsensi: number;
  potonganKinerja: number;
  totalPotongan: number;
  tunjanganSetelahPot: number;
  tunjanganPph: number;
  bruto: number;
  potonganPph: number;
  netto: number;
  month: string;
  year: number;
}

export enum Page {
  DASHBOARD = 'DASHBOARD',
  GENERATE_SLIP = 'GENERATE_SLIP',
  GENERATE_RENUM_SLIP = 'GENERATE_RENUM_SLIP',
  GENERATE_COMBINED_SLIP = 'GENERATE_COMBINED_SLIP',
  POTONGAN_INTERNAL = 'POTONGAN_INTERNAL',
  HISTORY = 'HISTORY',
  REFERENCE = 'REFERENCE',
  AI_CONSULTANT = 'AI_CONSULTANT',
  SETTINGS = 'SETTINGS'
}
