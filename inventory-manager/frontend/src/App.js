import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Login from './pages/Login';
import Register from './pages/Register';

const AuthContext = createContext();
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const save = d => { localStorage.setItem('token', d.token); localStorage.setItem('user', JSON.stringify(d.user)); setToken(d.token); setUser(d.user); };
  const login = async (email, password) => save((await axios.post('/api/auth/login', { email, password })).data);
  const register = async (name, email, password) => save((await axios.post('/api/auth/register', { name, email, password })).data);
  const logout = () => { localStorage.clear(); setToken(null); setUser(null); };
  return <AuthContext.Provider value={{ user, token, login, register, logout }}>{children}</AuthContext.Provider>;
};
export const useAuth = () => useContext(AuthContext);

const Navbar = () => {
  const { user, logout } = useAuth();
  return (
    <nav style={{ background: '#1e3a5f', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Link to="/" style={{ color: '#f0c040', fontWeight: 'bold', fontSize: '1.2rem', textDecoration: 'none' }}>📦 InventoryPro</Link>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        {user ? (<>
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Dashboard</Link>
          <Link to="/products" style={{ color: 'white', textDecoration: 'none' }}>Products</Link>
          <button onClick={logout} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '0.4rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
        </>) : (<>
          <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
          <Link to="/register" style={{ color: 'white', textDecoration: 'none' }}>Register</Link>
        </>)}
      </div>
    </nav>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <div style={{ maxWidth: '1100px', margin: '2rem auto', padding: '0 1rem' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
