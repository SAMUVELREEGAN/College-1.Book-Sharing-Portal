import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../api/client';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="loader" />;

  const { stats, monthly } = data;
  const cards = [
    ['Total users', stats.totalUsers],
    ['Total books', stats.totalBooks],
    ['Active borrowings', stats.activeBorrowings],
    ['Exchange requests', stats.exchangeRequests],
    ['Categories', stats.categories],
    ['Open reports', stats.reports],
  ];

  return (
    <div>
      <div className="grid grid-3" style={{ marginBottom: '1.25rem' }}>
        {cards.map(([label, value]) => (
          <div className="stat" key={label}>
            <div className="label">{label}</div>
            <div className="value">{value}</div>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2>Monthly statistics</h2>
        <div style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis dataKey="label" stroke="var(--muted)" />
              <YAxis stroke="var(--muted)" allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="users" fill="#0d7377" name="Users" />
              <Bar dataKey="books" fill="#1f7a4c" name="Books" />
              <Bar dataKey="borrows" fill="#c47d1a" name="Borrows" />
              <Bar dataKey="exchanges" fill="#2bb8bc" name="Exchanges" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
