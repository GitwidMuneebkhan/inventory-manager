import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App';

const empty = { name: '', sku: '', category: '', quantity: 0, price: 0, supplier: '', lowStockThreshold: 10 };

export default function Products() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const h = { headers: { Authorization: `Bearer ${token}` } };

  const load = () => axios.get(`/api/products?search=${search}`, h).then(r => setProducts(r.data));
  useEffect(() => { load(); }, [search]);

  const save = async () => {
    if (editing) await axios.put(`/api/products/${editing}`, form, h);
    else await axios.post('/api/products', form, h);
    setForm(empty); setEditing(null); load();
  };

  const del = async (id) => { await axios.delete(`/api/products/${id}`, h); load(); };
  const stock = async (id, adj) => { await axios.patch(`/api/products/${id}/stock`, { adjustment: adj }, h); load(); };

  return (
    <div>
      <h2>Products</h2>
      <div style={{ background: '#f9f9f9', border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ margin: '0 0 1rem' }}>{editing ? 'Edit Product' : 'Add Product'}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.8rem' }}>
          {[['name','Name'],['sku','SKU'],['category','Category'],['supplier','Supplier'],['price','Price'],['quantity','Quantity'],['lowStockThreshold','Low Stock Alert']].map(([k,p]) => (
            <input key={k} placeholder={p} type={['price','quantity','lowStockThreshold'].includes(k) ? 'number' : 'text'}
              value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })}
              style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid #ccc' }} />
          ))}
        </div>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.8rem' }}>
          <button onClick={save} style={{ background: '#1e3a5f', color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '4px', cursor: 'pointer' }}>{editing ? 'Update' : 'Add Product'}</button>
          {editing && <button onClick={() => { setForm(empty); setEditing(null); }} style={{ background: '#888', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>}
        </div>
      </div>
      <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)}
        style={{ width: '100%', padding: '0.6rem', marginBottom: '1rem', borderRadius: '4px', border: '1px solid #ccc' }} />
      <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
        <thead><tr style={{ background: '#1e3a5f', color: 'white' }}>
          {['Name','SKU','Category','Qty','Price','Supplier','Actions'].map(h => <th key={h} style={{ padding: '0.7rem', textAlign: 'left' }}>{h}</th>)}
        </tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p._id} style={{ borderBottom: '1px solid #eee', background: p.quantity <= p.lowStockThreshold ? '#fff5f5' : 'white' }}>
              <td style={{ padding: '0.7rem' }}>{p.name}</td>
              <td style={{ padding: '0.7rem', fontFamily: 'monospace' }}>{p.sku}</td>
              <td style={{ padding: '0.7rem' }}>{p.category}</td>
              <td style={{ padding: '0.7rem', color: p.quantity <= p.lowStockThreshold ? '#e74c3c' : 'inherit', fontWeight: 'bold' }}>{p.quantity}</td>
              <td style={{ padding: '0.7rem' }}>PKR {p.price}</td>
              <td style={{ padding: '0.7rem' }}>{p.supplier}</td>
              <td style={{ padding: '0.7rem', display: 'flex', gap: '0.4rem' }}>
                <button onClick={() => stock(p._id, 1)} style={{ background: '#27ae60', color: 'white', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>+</button>
                <button onClick={() => stock(p._id, -1)} style={{ background: '#e67e22', color: 'white', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>-</button>
                <button onClick={() => { setEditing(p._id); setForm(p); }} style={{ background: '#3498db', color: 'white', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
                <button onClick={() => del(p._id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>Del</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
