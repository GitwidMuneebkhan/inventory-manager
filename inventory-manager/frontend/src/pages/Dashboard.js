import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App';

export default function Dashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    const h = { headers: { Authorization: `Bearer ${token}` } };
    axios.get('/api/products/stats/summary', h).then(r => setStats(r.data));
    axios.get('/api/products?lowStock=true', h).then(r => setLowStock(r.data));
  }, [token]);

  const statCard = (label, value, color) => (
    <div style={{ background: color, color: 'white', padding: '1.5rem', borderRadius: '8px', textAlign: 'center' }}>
      <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{value}</div>
      <div style={{ fontSize: '0.9rem', opacity: 0.9, marginTop: '0.3rem' }}>{label}</div>
    </div>
  );

  return (
    <div>
      <h2>Dashboard</h2>
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {statCard('Total Products', stats.total, '#2980b9')}
          {statCard('Total Value (PKR)', Number(stats.totalValue).toLocaleString(), '#27ae60')}
          {statCard('Low Stock Items', stats.lowStock, '#e74c3c')}
          {statCard('Categories', stats.categories, '#8e44ad')}
        </div>
      )}
      <h3>⚠️ Low Stock Alerts</h3>
      {lowStock.length === 0 ? <p style={{ color: '#888' }}>All items are well stocked.</p> : (
        <div style={{ display: 'grid', gap: '0.8rem' }}>
          {lowStock.map(p => (
            <div key={p._id} style={{ background: '#fff5f5', border: '1px solid #fcc', borderRadius: '8px', padding: '1rem', display: 'flex', justifyContent: 'space-between' }}>
              <span><strong>{p.name}</strong> — {p.category}</span>
              <span style={{ color: '#e74c3c', fontWeight: 'bold' }}>Qty: {p.quantity} / Min: {p.lowStockThreshold}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
