
import { GoogleGenAI } from "@google/genai";
import { SalaryComponents, DeductionComponents } from "../types";

// Always use process.env.API_KEY directly for initialization as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzePayslip = async (
  earnings: SalaryComponents,
  deductions: DeductionComponents,
  position: string
) => {
  try {
    // Fix: Explicitly cast Object.values to number[] to prevent arithmetic errors with unknown types
    const totalEarnings = (Object.values(earnings) as number[]).reduce((a, b) => a + b, 0);
    const totalDeductions = (Object.values(deductions) as number[]).reduce((a, b) => a + b, 0);
    const netSalary = totalEarnings - totalDeductions;

    // Enhanced prompt with detailed breakdowns for better reasoning
    const prompt = `
      Anda adalah konsultan keuangan ahli untuk Pegawai Negeri Sipil di lingkungan Mahkamah Agung RI, khususnya Pengadilan Agama Gresik.
      Berikut adalah rincian gaji untuk posisi dengan kode/nama "${position}":
      
      PENGHASILAN:
      - Gaji Pokok: Rp ${earnings.gjpokok.toLocaleString('id-ID')}
      - Tunjangan Kinerja (Remunerasi): Rp ${earnings.tjkompe.toLocaleString('id-ID')}
      - Tunjangan Beras: Rp ${earnings.tjberas.toLocaleString('id-ID')}
      - Tunjangan Jabatan (Struktural/Fungsional): Rp ${(earnings.tjstruk + earnings.tjfungs).toLocaleString('id-ID')}
      - Total Penghasilan: Rp ${totalEarnings.toLocaleString('id-ID')}

      POTONGAN:
      - IWP 10%: Rp ${deductions.potpfk10.toLocaleString('id-ID')}
      - BPJS Kesehatan: Rp ${deductions.bpjs.toLocaleString('id-ID')}
      - Pajak PPh 21: Rp ${deductions.potpph.toLocaleString('id-ID')}
      - Potongan Lain-lain: Rp ${(deductions.potlain + deductions.potswru + deductions.potkelbt + deductions.pottabru).toLocaleString('id-ID')}
      - Total Potongan: Rp ${totalDeductions.toLocaleString('id-ID')}

      TAKE HOME PAY (Bersih): Rp ${netSalary.toLocaleString('id-ID')}

      Berikan analisis singkat (maks 3 poin) mengenai:
      1. Efisiensi potongan pajak (PPh 21) dan iuran wajib (IWP) - apakah proporsinya wajar.
      2. Saran pengelolaan keuangan cerdas (investasi, dana darurat, konsumsi) berdasarkan sisa gaji bersih ini.
      3. Pesan motivasi singkat untuk integritas dan dedikasi di Pengadilan Agama Gresik.
      Gunakan bahasa Indonesia yang formal namun ramah.
    `;

    // Use gemini-3-pro-preview for complex reasoning tasks like financial analysis
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "Maaf, analisis AI saat ini tidak tersedia. Silakan cek kembali nanti.";
  }
};

export const getFinancialAdvice = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Pertanyaan Pegawai Pengadilan Agama Gresik: ${query}. Berikan jawaban edukatif mengenai keuangan/pajak/tunjangan PNS Mahkamah Agung.`,
    });
    return response.text;
  } catch (error) {
    return "Gagal mendapatkan saran finansial.";
  }
};
