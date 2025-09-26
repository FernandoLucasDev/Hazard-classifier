import React from 'react';
import type { Booking } from '../types';

const rowClass = (hazardous?: boolean) =>
  hazardous ? 'row hazardous' : 'row';

export default function BookingRow({ b }: { b: Booking }) {
  const cls = b.classification;
  return (
    <tr className={rowClass(cls?.hazardous)}>
      <td>{b.customerName ?? '—'}</td>
      <td>{b.companyName ?? '—'}</td>
      <td>{b.date ?? '—'}</td>
      <td className="center">{cls?.hazardous ? 'Yes' : 'No'}</td>
      <td>{(cls?.matched || []).join(', ')}</td>
      <td className="tiny">{cls?.score ?? '—'}</td>
    </tr>
  );
}
