import { Client } from '@elastic/elasticsearch';
import { Booking } from './types';
import dotenv from 'dotenv';
dotenv.config();
const node = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';
const indexName = process.env.ELASTICSEARCH_INDEX || 'bookings';
export const client = new Client({ node });

export const ensureIndex = async (): Promise<void> => {
  const exists = await client.indices.exists({ index: indexName });
  if (exists) return;
  await client.indices.create({
    index: indexName,
    body: {
      mappings: {
        properties: {
          customerName: { type: 'text' },
          companyName: { type: 'text' },
          date: { type: 'date', format: 'yyyy-MM-dd||epoch_millis' },
          description: { type: 'text' },
          products: { type: 'text' },
          internalNotes: { type: 'text' },
          classification: {
            properties: {
              hazardous: { type: 'boolean' },
              score: { type: 'double' },
              matched: { type: 'keyword' }
            }
          }
        }
      }
    }
  });
};

export const indexBooking = async (booking: Booking, doc: Record<string, unknown>) => {
  await client.index({
    index: indexName,
    id: booking.id,
    document: { ...booking, ...doc }
  });
};

export const bulkIndex = async (items: Array<{ booking: Booking; doc?: Record<string, unknown> }>) => {
  if (items.length === 0) return;
  const body: Array<Record<string, unknown>> = [];
  for (const it of items) {
    body.push({ index: { _index: indexName, _id: it.booking.id } });
    body.push({ ...it.booking, ...(it.doc || {}) });
  }
  await client.bulk({ refresh: true, body });
};

export const fetchAll = async (size = 1000) => {
  const resp = await client.search({
    index: indexName,
    size,
    body: {
      query: { match_all: {} },
      sort: [{ date: { order: 'desc', unmapped_type: 'date' } }]
    }
  });
  const hits = resp.hits.hits || [];
  return hits.map(h => ({ id: h._id, ...((h._source as any) || {}) }));
};
