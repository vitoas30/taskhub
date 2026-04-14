import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(form.name, form.email, form.password);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal mendaftarkan akun');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="glass-card auth-card">
                <div className="auth-logo">🌟</div>
                <h1 className="title-gradient">Gabung Sekarang</h1>
                
                <p className="text-center mb-4" style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
                    Mulailah perjalanan produktifmu hari ini.
                </p>

                {error && (
                    <div className="badge-danger" style={{ display: 'block', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="label">Nama Lengkap</label>
                        <input
                            className="input-field"
                            type="text"
                            placeholder="Vito"
                            value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Alamat Email</label>
                        <input
                            className="input-field"
                            type="email"
                            placeholder="nama@email.com"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Password</label>
                        <input
                            className="input-field"
                            type="password"
                            placeholder="Minimal 8 karakter"
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            required
                        />
                    </div>
                    
                    <button className="btn btn-primary mt-4" style={{ width: '100%', fontSize: '1.1rem' }} type="submit" disabled={loading}>
                        {loading ? '⏳ Sedang Menyiapkan...' : 'Daftar Akun Gratis'}
                    </button>
                </form>

                <p className="text-center mt-4" style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                    Sudah punya akun? <Link to="/login" style={{ color: 'var(--primary-bright)', fontWeight: '600', textDecoration: 'none' }}>Masuk di sini</Link>
                </p>
            </div>
        </div>
    );
}
