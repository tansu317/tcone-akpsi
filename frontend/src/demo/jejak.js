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

export function setCek(id, nilai) {
  const cek = bacaCek();
  cek[id] = nilai;
  localStorage.setItem(CEK, JSON.stringify(cek));
  catat(nilai ? 'centang' : 'batal-centang', id, nilai ? 'Ditandai selesai' : 'Centang dibatalkan');
  if (nilai) sessionStorage.setItem(AKTIF, id);
  kabarkan(id);
  return cek;
}

export function sorot(id) {
  if (!id) return;
  sessionStorage.setItem(AKTIF, id);
  kabarkan(id);
}

export function tandai(id, keterangan) {
  if (!id) return bacaCek();
  const cek = bacaCek();
  if (!cek[id]) {
    cek[id] = true;
    localStorage.setItem(CEK, JSON.stringify(cek));
    catat('centang', id, keterangan || 'Selesai dari tampilan utama');
  }
  sessionStorage.setItem(AKTIF, id);
  kabarkan(id);
  return cek;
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
