import React, { useEffect, useMemo, useState } from 'react';
import { fetchBookings } from './api';
import type { Booking } from './types';
import BookingTable from './components/BookingTable';

export default function App() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [onlyHazardous, setOnlyHazardous] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');

  useEffect(() => {
    setLoading(true);
    fetchBookings()
      .then((data) => {
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    let list = bookings.slice();
    if (normalizedQuery) {
      list = list.filter((b) => {
        const s =
          `${b.customerName ?? ''} ${b.companyName ?? ''} ${b.description ?? ''} ${Array.isArray(b.products) ? b.products.join(' ') : b.products ?? ''} ${(b.classification?.matched || []).join(' ')}`.toLowerCase();
        return s.includes(normalizedQuery);
      });
    }
    if (onlyHazardous) {
      list = list.filter((b) => b.classification?.hazardous);
    }
    if (sortBy === 'date') {
      list.sort((a, b) => {
        const da = a.date ? new Date(a.date).getTime() : 0;
        const db = b.date ? new Date(b.date).getTime() : 0;
        return db - da;
      });
    } else {
      list.sort((a, b) => {
        const sa = a.classification?.score ?? 0;
        const sb = b.classification?.score ?? 0;
        return sb - sa;
      });
    }
    return list;
  }, [bookings, normalizedQuery, onlyHazardous, sortBy]);

  return (
    <div className="container">
      <header>
        <h1>Hazard Classifier — Dashboard</h1>
        <p className="subtitle">I monitor the world in service of clarity and safety.</p>
      </header>

      <section className="controls">
        <input
          placeholder="Search by customer, company, description, matched..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label className="checkbox">
          <input
            type="checkbox"
            checked={onlyHazardous}
            onChange={(e) => setOnlyHazardous(e.target.checked)}
          />
          only hazardous
        </label>
        <label className="select">
          <span>Sort</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="date">by date</option>
            <option value="score">by score</option>
          </select>
        </label>
        <button
          onClick={() => {
            setLoading(true);
            fetchBookings()
              .then((data) => setBookings(Array.isArray(data) ? data : []))
              .finally(() => setLoading(false));
          }}
        >
          refresh
        </button>
      </section>

      <main>
        {loading ? <div className="loading">Loading…</div> : <BookingTable bookings={filtered} />}
        {!loading && filtered.length === 0 && <div className="empty">No bookings found.</div>}
      </main>

      <footer>
        <small>Elasticsearch-backed · Local dev</small>
      </footer>
    </div>
  );
}
