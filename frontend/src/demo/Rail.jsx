import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { USE_CASE } from './katalog.js';
import { ACARA_DEMO, bacaAktif, bacaCek, setCek } from './jejak.js';

export default function Rail({ onTutup }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cek, setCekState] = useState(bacaCek);
  const [aktif, setAktif] = useState(bacaAktif);
  const total = USE_CASE.reduce((n, item) => n + item.skenario.length, 0);
  const selesai = USE_CASE.reduce((n, item) => n + item.skenario.filter((s) => cek[s.id]).length, 0);

  useEffect(() => {
    const muat = (event) => {
      setCekState(bacaCek());
      setAktif(event.detail?.id || bacaAktif());
    };
    window.addEventListener(ACARA_DEMO, muat);
    return () => window.removeEventListener(ACARA_DEMO, muat);
  }, []);

  useEffect(() => {
    if (!aktif) return;
    document.querySelector(`[data-skenario="${aktif}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [aktif]);

  function toggle(id) {
    setCek(id, !cek[id]);
  }

  return (
    <aside className="rail">
      <div className="rail-h">
        <span>Checklist demo <b>{selesai}/{total}</b></span>
        <button type="button" onClick={onTutup} aria-label="Tutup checklist">✕</button>
      </div>
      <div className="rail-body">
        {USE_CASE.map((uc) => {
          const n = uc.skenario.filter((s) => cek[s.id]).length;
          const buka = uc.peran === user?.peran || uc.skenario.some((s) => s.id === aktif);
          return (
            <details key={uc.id} open={buka}>
              <summary>
                <span><b>{uc.id}</b> {uc.judul}<em>Aktor: {uc.peran}</em></span>
                <small className={n === uc.skenario.length ? 'ok' : ''}>{n}/{uc.skenario.length}</small>
              </summary>
              {uc.skenario.map((s) => (
                <label key={s.id} data-skenario={s.id} className={`${cek[s.id] ? 'selesai' : 'belum'}${aktif === s.id ? ' aktif' : ''}`}>
                  <input type="checkbox" checked={!!cek[s.id]} onChange={() => toggle(s.id)} />
                  <span><b>{s.id}</b> {s.judul}<em>Dapat dilakukan oleh {uc.peran}</em></span>
                </label>
              ))}
            </details>
          );
        })}
      </div>
      <button type="button" className="rail-more" onClick={() => navigate('/demo')}>FR, NFR, BR, dan riwayat</button>
    </aside>
  );
}
