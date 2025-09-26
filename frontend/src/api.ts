import axios from 'axios';
import type { Booking } from './types';

const base = import.meta.env.VITE_API_BASE || 'http://localhost:3333';

const client = axios.create({
  baseURL: base,
  timeout: 15000
});

export const fetchBookings = async (): Promise<Booking[]> => {
  const resp = await client.get('/api/bookings');
  return resp.data as Booking[];
};

export const classifyBooking = async (booking: Booking) => {
  const resp = await client.post('/api/classify', booking);
  return resp.data;
};
