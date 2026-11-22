import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { pool } from '../db.js';
import { bad } from '../lib/errors.js';
import { wajibMasuk } from '../middleware/auth.js';

const router = Router();
const berkasSql = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../database/siproperti_local.sql');

router.post('/reset', wajibMasuk, async (req, res) => {
  if (req.body?.konfirmasi !== 'RESET DEMO') {
    throw bad('Konfirmasi reset tidak sesuai.');
  }
  const sql = await readFile(berkasSql, 'utf8');
  const klien = await pool.connect();
  try {
    await klien.query(sql);
  } catch (error) {
    const gagal = new Error(error.message || 'Reset demo gagal.');
    gagal.status = 500;
    gagal.expose = true;
    throw gagal;
  } finally {
    klien.release();
  }
  res.json({ ok: true, pesan: 'Data demo dikembalikan ke skema dan data dummy awal.' });
});

export default router;
