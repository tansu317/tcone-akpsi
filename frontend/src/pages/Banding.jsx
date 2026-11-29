import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { koma } from '../format.js';
import { Alert, Disc, Icon, Shell } from '../ui.jsx';
import { tandai, tandaiBandingKosong, tandaiKebutuhan } from '../demo/kait.js';

export default function Banding() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [data, setData] = useState(null);
  useEffect(() => {
    const mulai = performance.now();
    api(`/prediksi/${id}`).then((hasil) => {
      setData(hasil);
      const ms = performance.now() - mulai;
      if (!hasil.putusanSejenis?.length) tandaiBandingKosong(hasil.perkara?.nomorSengketa);
      else tandaiKebutuhan(['FR-4.1', 'FR-4.2'], 'Daftar putusan sejenis');
      if (ms <= 10000) tandaiKebutuhan(['NFR-2.3'], `Putusan sejenis ${Math.round(ms)} ms`);
    });
  }, [id]);
  useEffect(() => { if (state?.galat) tandai('US-04.3', state.galat); }, [state?.galat]);
  const daftar = data?.putusanSejenis || [];
  return (
    <Shell crumb={<>Prediksi Putusan › <b>Bandingkan Putusan Sejenis</b></>}>
      <Disc />
      <div className="box">
        <div className="bh">Daftar Putusan Relevan – {data?.perkara.nomorSengketa}</div>
        <div className="bb">
          {data && !daftar.length ? <Alert jenis="w"><b>Tidak ada putusan sejenis yang memenuhi ambang batas kemiripan.</b> Proses perbandingan dihentikan.</Alert> : null}
          <table><thead><tr><th>No. Putusan</th><th>Amar Putusan</th><th>Persentase Kemiripan</th><th>Alasan Kemiripan</th><th>Aksi</th></tr></thead>
            <tbody>
              {daftar.map((item) => (
                <tr key={item.id}>
                  <td>{item.nomor}</td><td>{item.amar}</td>
                  <td><b>{koma(item.kemiripan)}%</b><div className="bar" style={{ width: 90, marginTop: 3 }}><i style={{ width: `${item.kemiripan}%` }} /></div></td>
                  <td className="small">{item.alasan}</td>
                  <td><button className="btn bp" onClick={() => navigate(`/banding/${id}/putusan/${item.id}`)}><Icon name="eye" />Lihat & Bandingkan</button></td>
                </tr>
              ))}
              {data && !daftar.length ? <tr><td colSpan="5" className="small">Tidak ada data</td></tr> : null}
            </tbody>
          </table>
          {state?.galat ? <div style={{ marginTop: 10 }}><Alert jenis="d"><b>{state.galat}</b></Alert></div> : null}
        </div>
      </div>
      <button className="btn" onClick={() => navigate(`/prediksi/${id}`)}>Kembali ke Hasil Prediksi</button>
    </Shell>
  );
}
