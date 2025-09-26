import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { classifyBooking } from './classifier';
import { Booking } from './types';
import { ensureIndex, bulkIndex } from './elasticsearch';
dotenv.config();
const samplePath = path.resolve(__dirname, '..', 'sample_bookings.json');
const loadSample = (): Booking[] => {
  try {
    const raw = fs.readFileSync(samplePath, 'utf-8');
    return JSON.parse(raw) as Booking[];
  } catch {
    return [];
  }
};
const generateBulk = (base: Booking[], total = 10000) => {
  const out: { booking: Booking; doc: Record<string, unknown> }[] = [];
  for (let i = 0; i < total; i++) {
    const template = base[i % base.length] || {
      id: `generated-${i}`,
      customerName: `Client ${i}`,
      companyName: `Company ${i % 100}`,
      date: '2025-09-01',
      description: 'household waste',
      products: ['Household']
    };
    const booking: Booking = { ...template, id: template.id || `generated-${i}` };
    const classification = classifyBooking(booking);
    out.push({ booking, doc: { classification } });
  }
  return out;
};
const run = async () => {
  await ensureIndex();
  const sample = loadSample();
  const items = generateBulk(sample.length > 0 ? sample : [{ id: 'seed-1', description: 'household', products: ['Household'] }], 10000);
  const batchSize = 500;
  for (let i = 0; i < items.length; i += batchSize) {
    const slice = items.slice(i, i + batchSize);
    const payload = slice.map(s => ({ booking: s.booking, doc: s.doc }));
    await bulkIndex(payload);
  }
  console.log('backfill completed');
};
if (require.main === module) {
  run().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
