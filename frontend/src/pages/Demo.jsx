import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast, Shell } from '../ui.jsx';
import { AKUN_DEMO, BR, BUKAN_OTOMATIS, FR, NFR, SYARAT_UKUR, US_UTAMA_BR, USE_CASE } from '../demo/katalog.js';
import { ACARA_DEMO, bacaCek, bacaJejak, catat, resetLokal, setCek, sorot } from '../demo/jejak.js';

const TAB = [
  ['skenario', 'Use case & skenario'],
  ['kebutuhan', 'FR, NFR, BR'],
  ['log', 'Riwayat demo'],
];

function waktu(iso) {
  return new Date(iso).toLocaleString('id-ID');
}

export default function Demo() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, masuk } = useAuth();
  const [tab, setTab] = useState('skenario');
  const [aktif, setAktif] = useState(USE_CASE[0].id);
  const [cek, setCekState] = useState(bacaCek);
  const [jejak, setJejak] = useState(bacaJejak);
  const [resetBuka, setResetBuka] = useState(false);
  const [resetTeks, setResetTeks] = useState('');
  const [sibuk, setSibuk] = useState(false);

  const uc = USE_CASE.find((item) => item.id === aktif) || USE_CASE[0];
  const totalSkenario = USE_CASE.reduce((n, item) => n + item.skenario.length, 0);
  const selesaiSkenario = USE_CASE.reduce(
    (n, item) => n + item.skenario.filter((s) => cek[s.id]).length,
    0,
  );

  const kelompok = useMemo(() => ({
    best: uc.skenario.filter((s) => s.jenis === 'best'),
    alt: uc.skenario.filter((s) => s.jenis === 'alt'),
    worst: uc.skenario.filter((s) => s.jenis === 'worst'),
  }), [uc]);

  function segarkan() {
    setCekState(bacaCek());
    setJejak(bacaJejak());
  }

  useEffect(() => {
    const muat = () => segarkan();
    window.addEventListener(ACARA_DEMO, muat);
    return () => window.removeEventListener(ACARA_DEMO, muat);
  }, []);

  function toggle(id) {
    setCek(id, !cek[id]);
    segarkan();
  }

  async function gantiPeran(peran) {
    const akun = AKUN_DEMO[peran];
    setSibuk(true);
    try {
      await masuk(akun.nip, akun.kataSandi);
      catat('peran', peran, `Masuk sebagai ${akun.label}`);
      segarkan();
      toast(`Peran demo: ${akun.label}`);
    } catch (error) {
      toast(error.message);
    } finally {
      setSibuk(false);
    }
  }

  function buka(skenario) {
    sorot(skenario.id);
    catat('buka', skenario.id, `${skenario.judul} · data ${skenario.data}`);
    segarkan();
    if (uc.peran !== user?.peran) {
      toast(`Skenario ini untuk peran ${uc.peran}. Ganti peran demo terlebih dahulu.`);
      return;
    }
    navigate(skenario.path);
  }

  async function resetDemo() {
    if (resetTeks !== 'RESET DEMO') {
      toast('Ketik RESET DEMO untuk mengonfirmasi.');
      return;
    }
    setSibuk(true);
    try {
      await api('/demo/reset', { method: 'POST', body: { konfirmasi: 'RESET DEMO' } });
      resetLokal();
      const akun = AKUN_DEMO[user?.peran] || AKUN_DEMO.Panitera;
      await masuk(akun.nip, akun.kataSandi);
      segarkan();
      setResetBuka(false);
      setResetTeks('');
      toast('Data demo dikembalikan ke kondisi awal. Sesi masuk ulang.');
    } catch (error) {
      toast(error.message);
    } finally {
      setSibuk(false);
    }
  }

  return (
    <Shell crumb={<><b>Pengecekan Demo</b></>}>
      <div className="demo-bar">
        <div className="demo-peran">
          {Object.entries(AKUN_DEMO).map(([peran, akun]) => (
            <button key={peran} type="button" className={user?.peran === peran ? 'on' : ''} disabled={sibuk} onClick={() => gantiPeran(peran)}>
              <b>{akun.label}</b><small>{akun.sub}</small>
            </button>
          ))}
        </div>
        <button type="button" className="btn" onClick={() => setResetBuka(true)}>↺ Reset demo</button>
      </div>

      <div className="demo-tabs">
        {TAB.map(([id, label]) => (
          <button key={id} type="button" className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
        <span className="demo-hitung">{selesaiSkenario}/{totalSkenario} skenario</span>
      </div>

      {tab === 'skenario' ? (
        <div className="demo-grid">
          <aside className="box demo-daftar">
            <div className="bh">Jejak use case {USE_CASE.filter((item) => item.skenario.every((s) => cek[s.id])).length}/{USE_CASE.length}</div>
            <div className="bb">
              {USE_CASE.map((item) => {
                const n = item.skenario.filter((s) => cek[s.id]).length;
                return (
                  <button key={item.id} type="button" className={aktif === item.id ? 'on' : ''} onClick={() => setAktif(item.id)}>
                    <span className={n === item.skenario.length ? 'ok' : ''}>{n === item.skenario.length ? '●' : '○'}</span>
                    <span><b>{item.id}</b> {item.judul}<small>{n}/{item.skenario.length} · {item.peran}</small></span>
                  </button>
                );
              })}
            </div>
          </aside>
          <section className="box">
            <div className="bh">{uc.id} {uc.judul}<span>{uc.peran}</span></div>
            <div className="bb demo-detail">
              <p className="small">BR: {uc.br.join(', ')} · FR: {uc.fr.join(', ')}</p>
              {[['best', 'Best case (normal flow)'], ['alt', 'Alternate / subflow'], ['worst', 'Worst case']].map(([kunci, judul]) => (
                kelompok[kunci].length ? (
                  <div key={kunci}>
                    <h3 className={`demo-jenis ${kunci}`}>{judul}</h3>
                    {kelompok[kunci].map((s) => (
                      <article key={s.id} className="demo-sk">
                        <label>
                          <input type="checkbox" checked={!!cek[s.id]} onChange={() => toggle(s.id)} />
                          <span><b>{s.id}</b> {s.judul}</span>
                        </label>
                        <p>{s.alur}. Data uji: <b>{s.data}</b>. {s.langkah}</p>
                        <button type="button" className="btn bp" onClick={() => buka(s)}>Buka di aplikasi</button>
                      </article>
                    ))}
                  </div>
                ) : null
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {tab === 'kebutuhan' ? (
        <div className="demo-req">
          <Req judul="Functional requirements" daftar={FR} cek={cek} onToggle={toggle} />
          <Req judul="Non-functional requirements" daftar={NFR} cek={cek} onToggle={toggle} />
          <Req judul="Business requirements" daftar={BR} cek={cek} onToggle={toggle} />
        </div>
      ) : null}

      {tab === 'log' ? (
        <div className="box">
          <div className="bh">Riwayat / log demo<span>{jejak.length} entri</span></div>
          <div className="bb">
            {jejak.length ? (
              <table className="tbl">
                <thead><tr><th>Waktu</th><th>Jenis</th><th>Item</th><th>Keterangan</th></tr></thead>
                <tbody>
                  {jejak.map((item) => (
                    <tr key={item.id}>
                      <td>{waktu(item.waktu)}</td>
                      <td>{item.jenis}</td>
                      <td>{item.item}</td>
                      <td>{item.keterangan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="small">Belum ada jejak. Centang skenario atau buka aplikasi dari panel use case.</p>}
          </div>
        </div>
      ) : null}

      {resetBuka ? (
        <div className="modal">
          <div className="mb">
            <div className="mh2">Reset demo<button className="linkish" onClick={() => setResetBuka(false)}>✕</button></div>
            <div className="mc">
              <p>Basis data dikembalikan ke data dummy awal. Prediksi, evaluasi, chat, dan laporan yang dibuat saat demo akan hilang. Checklist dan log di peramban ini juga dikosongkan.</p>
              <label className="f">Ketik RESET DEMO
                <input value={resetTeks} onChange={(e) => setResetTeks(e.target.value)} />
              </label>
            </div>
            <div className="mf">
              <button className="btn" onClick={() => setResetBuka(false)}>Batal</button>
              <button className="btn bp" disabled={sibuk} onClick={resetDemo}>Reset demo</button>
            </div>
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

function Req({ judul, daftar, cek, onToggle }) {
  const otomatis = daftar.filter(([id]) => !BUKAN_OTOMATIS[id]);
  const selesai = otomatis.filter(([id]) => cek[id]).length;
  const pernyataan = daftar.length - otomatis.length;
  return (
    <div className="box">
      <div className="bh">{judul}<span>{selesai}/{otomatis.length} otomatis{pernyataan ? ` · ${pernyataan} pernyataan` : ''}</span></div>
      <div className="bb demo-req-list">
        {daftar.map(([id, teks, meta]) => {
          const penjelasan = BUKAN_OTOMATIS[id];
          if (penjelasan) {
            return (
              <div key={id} className="demo-nyata">
                <b>{id}</b> {teks} {meta ? <small>{meta}</small> : null}
                <em>{penjelasan}</em>
              </div>
            );
          }
          return (
            <label key={id}>
              <input type="checkbox" checked={!!cek[id]} onChange={() => onToggle(id)} />
              <span>
                <b>{id}</b> {teks} {meta ? <small>{meta}</small> : null}
                {(SYARAT_UKUR[id] || US_UTAMA_BR[id]) ? (
                  <small className="demo-syarat">
                    {SYARAT_UKUR[id] || `Tercentang bila US utama selesai: ${US_UTAMA_BR[id].join(', ')}.`}
                  </small>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
