import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { classifyBooking } from './classifier';
import { ensureIndex, indexBooking, fetchAll } from './elasticsearch';
import { Booking, ClassificationResult } from './types';
dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());
const samplePath = path.resolve(__dirname, '..', 'sample_bookings.json');
let sampleData: Booking[] = [];
try {
  const raw = fs.readFileSync(samplePath, 'utf-8');
  sampleData = JSON.parse(raw) as Booking[];
} catch {
  sampleData = [];
}
const port = Number(process.env.PORT || 3333);
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/bookings', async (_req, res) => {
  try {
    await ensureIndex();
    const docs = await fetchAll();
    if (docs.length === 0 && sampleData.length > 0) {
      return res.json(sampleData.map(b => ({ ...b, classification: classifyBooking(b) })));
    }
    return res.json(docs);
  } catch (e: any) {
    return res.status(500).json({ error: e.message || 'error' });
  }
});
app.post('/api/classify', async (req, res) => {
  const body = req.body;
  if (Array.isArray(body)) {
    const out: { id: any; result: ClassificationResult }[] = [];
    for (const b of body) {
      const c = classifyBooking(b);
      try {
        await ensureIndex();
        await indexBooking(b, { classification: c });
      } catch {}
      out.push({ id: b.id, result: c });
    }
    return res.json(out);
  }
  const booking: Booking = body;
  const result = classifyBooking(booking);
  try {
    await ensureIndex();
    await indexBooking(booking, { classification: result });
  } catch {}
  return res.json({ id: booking.id || null, result });
});
app.post('/api/update', (_req, res) => res.json({ ok: true }));
app.listen(port, async () => {
  try {
    await ensureIndex();
  } catch {}
  console.log('server running on', port);
});
