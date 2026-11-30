// Ditangguhkan: ChatAI memakai templat lokal agar permintaan tidak menunggu Ollama.
// Berkas ini tidak dipanggil dari alur chat. Aktifkan kembali hanya bila inferensi lokal siap.

export const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
export const GRANITE_MODEL = process.env.GRANITE_MODEL || 'granite3.3:2b';

const SISTEM = `Anda adalah asisten reasoning Pengadilan Pajak yang berjalan di jaringan internal.
Jawab dalam bahasa Indonesia, singkat, dan hanya berdasarkan SUMBER yang diberikan.
Jangan mengarang pasal, nomor putusan, atau fakta di luar SUMBER.
Jika SUMBER tidak cukup untuk menjawab, isi jawaban dengan string kosong dan rujukan dengan array kosong.
Balas hanya JSON dengan bentuk {"jawaban":"...","rujukan":["label persis dari SUMBER"]}.
Setiap label pada rujukan harus sama persis dengan salah satu label SUMBER.`;

function bacaJson(teks) {
  const mentah = String(teks || '').trim();
  const mulai = mentah.indexOf('{');
  const akhir = mentah.lastIndexOf('}');
  if (mulai < 0 || akhir <= mulai) return null;
  try {
    const obj = JSON.parse(mentah.slice(mulai, akhir + 1));
    const jawaban = String(obj.jawaban || '').trim();
    const rujukan = Array.isArray(obj.rujukan) ? obj.rujukan.map((item) => String(item)) : [];
    return { jawaban, rujukan };
  } catch {
    return null;
  }
}

async function minta(pesan, ekstra) {
  const respon = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: GRANITE_MODEL,
      stream: false,
      options: { temperature: 0.2, num_predict: 420 },
      messages: pesan,
      ...ekstra,
    }),
    signal: AbortSignal.timeout(38000),
  });
  if (!respon.ok) {
    const gagal = new Error(await respon.text());
    gagal.status = respon.status;
    throw gagal;
  }
  const data = await respon.json();
  return bacaJson(data?.message?.content);
}

export async function jawabGranite({ jenis, pertanyaan, konteks, riwayat, sumber }) {
  const daftar = sumber.map((item) => `- ${item.label}: ${item.teks}`).join('\n');
  const pesan = [
    { role: 'system', content: SISTEM },
    ...(riwayat || []).slice(-6),
    {
      role: 'user',
      content: `Jenis pertanyaan: ${jenis}
Konteks teranonimkan: ${JSON.stringify(konteks)}
SUMBER:
${daftar || '(tidak ada)'}
Pertanyaan: ${pertanyaan}`,
    },
  ];
  try {
    return await minta(pesan, { format: 'json', think: false });
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') return null;
    try {
      return await minta(pesan, { format: 'json' });
    } catch {
      return null;
    }
  }
}
