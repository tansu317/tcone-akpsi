import { sorot, tandai, tandaiSemua } from './jejak.js';

export function tandaiKebutuhan(ids, keterangan) {
  return tandaiSemua(ids, keterangan, { sorot: false });
}

const PREDIKSI = {
  '000437162025': 'US-01.1',
  '000502162025': 'US-01.2',
  '000451162025': 'US-01.3',
  '000468162025': 'US-01.4',
  '000489162025': 'US-01.5',
};

const DISPARITAS_GAGAL = {
  '000389152025': 'US-09.4',
  '000377152025': 'US-09.5',
  '000365152025': 'US-09.6',
};

const EVALUASI = {
  DITERIMA: 'US-05.1',
  DIKOREKSI: 'US-05.2',
  DITOLAK: 'US-05.3',
  DITANDAI: 'US-05.4',
};

export function sorotSengketa(nomor) {
  const id = PREDIKSI[nomor] || (nomor === '000517162025' ? 'US-02.2' : '');
  if (id) sorot(id);
}

export function tandaiPrediksi(nomor, keterangan, ekstra = {}) {
  tandai(PREDIKSI[nomor], keterangan || `Generate ${nomor}`);
  const ids = [];
  if (keterangan === 'Prediksi tersimpan') ids.push('FR-2.1', 'FR-2.2', 'FR-2.4');
  if (nomor === '000451162025') ids.push('FR-2.1');
  if (ekstra.ms != null && ekstra.ms <= 30000 && keterangan === 'Prediksi tersimpan') ids.push('NFR-2.2');
  tandaiKebutuhan(ids, keterangan || `Generate ${nomor}`);
}

export function tandaiAnalisis(data, percobaan) {
  if (!data) return;
  if (percobaan > 0) {
    tandai('US-03.6', 'Analisis berhasil setelah coba lagi');
    return;
  }
  if (!data.perkara) tandai('US-03.2', 'Informasi perkara tidak ditemukan');
  else if (!data.argumen?.length) tandai('US-03.3', 'Argumen tidak ditemukan');
  else if (!data.dasarHukum?.length) tandai('US-03.4', 'Dasar hukum tidak ditemukan');
  else if (!data.putusanPembanding?.length) tandai('US-03.5', 'Putusan relevan tidak ditemukan');
  else tandai('US-03.1', data.perkara.nomorSengketa);
  const kebutuhan = [];
  if (data.faktor?.length) kebutuhan.push('FR-3.2');
  if (data.argumen?.length || data.dasarHukum?.length) kebutuhan.push('FR-3.3');
  tandaiKebutuhan(kebutuhan, 'Analisis hasil prediksi');
}

export function tandaiBandingKosong(nomor) {
  if (nomor === '000489162025') tandai('US-04.2', 'Tidak ada putusan yang memenuhi ambang');
  else sorot('US-04.1');
}

export function tandaiDokumen(data) {
  const nomor = data?.nomorPutusan || '';
  if (nomor.includes('PUT-012345')) tandai('US-04.1', nomor);
  else if (!data?.sorotan && nomor.includes('PUT-007712')) tandai('US-04.4', 'OCR gagal, dokumen tanpa sorotan');
  else sorot('US-04.1');
  if ((data?.aspek?.length || 0) >= 5) tandaiKebutuhan(['FR-4.4'], 'Perbandingan lima aspek');
}

export function tandaiEvaluasi(status) {
  tandai(EVALUASI[status], `Evaluasi ${status}`);
  const ids = ['FR-5.4'];
  if (status === 'DITOLAK') ids.push('FR-5.2');
  tandaiKebutuhan(ids, `Evaluasi ${status}`);
}

export function tandaiChat(indeksJenis) {
  const id = ['US-07.1', 'US-07.2', 'US-07.3', 'US-07.4'][indeksJenis];
  if (id) tandai(id, `Pertanyaan S-${indeksJenis + 1}`);
}

export function sorotDisparitas(nomor) {
  sorot(DISPARITAS_GAGAL[nomor] || (nomor === '000351152025' ? 'US-09.7' : nomor === '000412162025' ? 'US-09.1' : 'US-09.2'));
}

export function tandaiDisparitasGagal(nomor, pesan) {
  tandai(DISPARITAS_GAGAL[nomor], pesan || nomor);
  if (nomor === '000365152025') tandaiKebutuhan(['FR-7.6'], pesan || 'Hitung disparitas ditolak');
}

export { sorot, tandai };
