import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

const s = { input: { width: '100%', padding: '0.6rem', marginBottom: '0.8rem', borderRadius: '4px', border: '1px solid #ccc' }, btn: { background: '#1e3a5f', color: 'white', border: 'none', padding: '0.6rem', borderRadius: '4px', cursor: 'pointer', width: '100%' } };

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { login } = useAuth(); const navigate = useNavigate();
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}><h2>Login</h2>
      <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={s.input} />
      <input type="password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={s.input} />
      <button onClick={() => login(form.email, form.password).then(() => navigate('/'))} style={s.btn}>Login</button>
    </div>
  );
}

export function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { register } = useAuth(); const navigate = useNavigate();
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}><h2>Register</h2>
      <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={s.input} />
      <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={s.input} />
      <input type="password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={s.input} />
      <button onClick={() => register(form.name, form.email, form.password).then(() => navigate('/'))} style={s.btn}>Register</button>
    </div>
  );
}

export default Login;
