import { US_UTAMA_BR } from './katalog.js';

const KUNCI = 'siproperti_demo_jejak';
const CEK = 'siproperti_demo_cek';
const AKTIF = 'siproperti_demo_aktif';
export const ACARA_DEMO = 'siproperti:demo';

function kabarkan(id) {
  window.dispatchEvent(new CustomEvent(ACARA_DEMO, { detail: { id: id || '' } }));
}

export function bacaJejak() {
  try { return JSON.parse(localStorage.getItem(KUNCI) || '[]'); } catch { return []; }
}

export function bacaCek() {
  try { return JSON.parse(localStorage.getItem(CEK) || '{}'); } catch { return {}; }
}

export function catat(jenis, id, keterangan) {
  const jejak = bacaJejak();
  jejak.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    waktu: new Date().toISOString(),
    jenis,
    item: id,
    keterangan,
  });
  localStorage.setItem(KUNCI, JSON.stringify(jejak.slice(0, 300)));
  return jejak;
}

function samakanBr(cek, pemicu, nilai) {
  let berubah = false;
  for (const [br, utama] of Object.entries(US_UTAMA_BR)) {
    const lengkap = utama.length > 0 && utama.every((id) => cek[id]);
    if (lengkap && !cek[br] && !(pemicu === br && nilai === false)) {
      cek[br] = true;
      catat('centang', br, `US utama lengkap: ${utama.join(', ')}`);
      berubah = true;
    } else if (!lengkap && cek[br] && pemicu?.startsWith('US-') && nilai === false && utama.includes(pemicu)) {
      cek[br] = false;
      catat('batal-centang', br, 'US utama belum lengkap');
      berubah = true;
    }
  }
  return berubah;
}

export function setCek(id, nilai) {
  const cek = bacaCek();
  cek[id] = nilai;
  catat(nilai ? 'centang' : 'batal-centang', id, nilai ? 'Ditandai selesai' : 'Centang dibatalkan');
  samakanBr(cek, id, nilai);
  localStorage.setItem(CEK, JSON.stringify(cek));
  if (nilai) sessionStorage.setItem(AKTIF, id);
  kabarkan(id);
  return cek;
}

export function sorot(id) {
  if (!id) return;
  sessionStorage.setItem(AKTIF, id);
  kabarkan(id);
}

export function tandaiSemua(ids, keterangan, opsi = {}) {
  const daftar = [...new Set((Array.isArray(ids) ? ids : [ids]).filter(Boolean))];
  if (!daftar.length) return bacaCek();
  const cek = bacaCek();
  let adaBaru = false;
  for (const id of daftar) {
    if (!cek[id]) {
      cek[id] = true;
      catat('centang', id, keterangan || 'Selesai dari tampilan utama');
      adaBaru = true;
    }
  }
  const brBerubah = samakanBr(cek);
  if (adaBaru || brBerubah) localStorage.setItem(CEK, JSON.stringify(cek));
  if (opsi.sorot !== false) sessionStorage.setItem(AKTIF, daftar.at(-1));
  if (adaBaru || brBerubah || opsi.sorot !== false) kabarkan(daftar.at(-1));
  return cek;
}

if (typeof localStorage !== 'undefined') {
  const awal = bacaCek();
  if (samakanBr(awal)) localStorage.setItem(CEK, JSON.stringify(awal));
}

export function tandai(id, keterangan) {
  return tandaiSemua(id, keterangan);
}

export function bacaAktif() {
  return sessionStorage.getItem(AKTIF) || '';
}

export function resetLokal() {
  localStorage.removeItem(KUNCI);
  localStorage.removeItem(CEK);
  sessionStorage.removeItem(AKTIF);
  kabarkan('');
}
