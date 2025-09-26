import React from 'react';
import type { Booking } from '../types';
import BookingRow from './BookingRow';

export default function BookingTable({
  bookings
}: {
  bookings: Booking[];
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Company</th>
            <th>Date</th>
            <th>Hazardous</th>
            <th>Matched</th>
            <th>Score</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <BookingRow key={b.id} b={b} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
