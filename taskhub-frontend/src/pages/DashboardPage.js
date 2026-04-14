import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function DashboardPage() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [vito_tasks, setVitoTasks] = useState([]);
    const [vito_loading, setVitoLoading] = useState(false);
    const [vito_error, setVitoError] = useState('');
    const [vito_success, setVitoSuccess] = useState('');
    const [vito_showLogoutModal, setVitoShowLogoutModal] = useState(false);

    const [filterPrioritas, setFilterPrioritas] = useState('');
    const [filterSelesai, setFilterSelesai] = useState('');
    const [filterSort, setFilterSort] = useState('');
    const [filterTanggal, setFilterTanggal] = useState('');

    const [form, setForm] = useState({
        judul: '', deskripsi: '', tanggal_deadline: '', prioritas: 'rendah'
    });
    const [formError, setFormError] = useState('');
    const [formLoading, setFormLoading] = useState(false);

    const [isWorkingHours, setIsWorkingHours] = useState(true);

    useEffect(() => {
        const checkWorkingHours = () => {
            const now = new Date();
            const hours = now.getHours();
            setIsWorkingHours(hours >= 8 && hours < 17);
        };
        checkWorkingHours();
        const interval = setInterval(checkWorkingHours, 60000);
        return () => clearInterval(interval);
    }, []);

    const fetchTasks = async () => {
        setVitoLoading(true);
        try {
            const params = {};
            if (filterPrioritas) params.prioritas = filterPrioritas;
            if (filterSelesai !== '') params.selesai = filterSelesai;
            if (filterSort) params.sort = filterSort;

            const res = await api.get('/tasks', { params });
            setVitoTasks(res.data.data);
        } catch (err) {
            setVitoError('Gagal memuat daftar tugas');
        } finally {
            setVitoLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [filterPrioritas, filterSelesai, filterSort]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const toIndonesiaFormat = (dateStr) => {
        if (!dateStr) return '';
        const [y, m, d] = dateStr.split('-');
        return `${d}/${m}/${y}`;
    };

    const handleTambahTask = async (vito_e) => {
        vito_e.preventDefault();
        setFormError('');
        setVitoSuccess('');

        if (form.judul.trim().length < 3) {
            setFormError('Judul tugas minimal 3 karakter');
            return;
        }

        const selectedDate = new Date(form.tanggal_deadline);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            setFormError('Tenggat waktu tidak boleh di masa lalu');
            return;
        }

        setFormLoading(true);
        try {
            await api.post('/tasks', {
                judul: form.judul,
                deskripsi: form.deskripsi,
                tanggal_deadline: toIndonesiaFormat(form.tanggal_deadline),
                prioritas: form.prioritas,
            });
            setVitoSuccess('Tugas berhasil ditambahkan');
            setForm({ judul: '', deskripsi: '', tanggal_deadline: '', prioritas: 'rendah' });
            fetchTasks();
            setTimeout(() => setVitoSuccess(''), 3000);
        } catch (vito_err) {
            const errorMsg = vito_err.response?.data?.message || 'Mohon periksa kembali inputan Anda';
            setFormError(errorMsg);
        } finally {
            setFormLoading(false);
        }
    };

    const handleSelesaikan = async (id) => {
        try {
            await api.put(`/tasks/${id}/selesaikan`);
            setVitoSuccess('Tugas telah diselesaikan');
            fetchTasks();
            setTimeout(() => setVitoSuccess(''), 3000);
        } catch {
            setVitoError('Gagal memperbarui status tugas');
        }
    };

    const hasSpecialKeyword = (text) => {
        const lowerText = text.toLowerCase();
        return lowerText.includes('urgent') || lowerText.includes('client');
    };

    const getPriorityBadge = (p) => {
        if (p === 'tinggi') return 'badge-danger';
        if (p === 'sedang') return 'badge-warning';
        return 'badge-success';
    };

    const getFilteredTasks = () => {
        if (filterTanggal === 'besok') {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const d = String(tomorrow.getDate()).padStart(2, '0');
            const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
            const y = tomorrow.getFullYear();
            const tomorrowStr = `${d}/${m}/${y}`;
            return vito_tasks.filter(t => t.tanggal_deadline === tomorrowStr);
        }
        return vito_tasks;
    };

    const getOverdueTasks = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return vito_tasks.filter(task => {
            if (task.selesai) return false;
            const [d, m, y] = task.tanggal_deadline.split('/');
            const deadlineDate = new Date(y, m - 1, d);
            return deadlineDate < today;
        });
    };

    const displayedTasks = getFilteredTasks();
    const overdueTasks = getOverdueTasks();

    return (
        <div className="dashboard-layout">
            {!isWorkingHours && (
                <div className="badge-warning mb-4" style={{ padding: '1rem', textAlign: 'center', borderRadius: 'var(--radius-md)' }}>
                    📢 <strong>Informasi:</strong> Saat ini di luar jam kerja (08:00 - 17:00 WIB). Anda tetap dapat melihat tugas Anda.
                </div>
            )}

            {overdueTasks.length > 0 && (
                <div className="badge-danger mb-4" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '2px solid #ef4444', background: 'rgba(239, 68, 68, 0.1)', color: '#b91c1c' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.5rem' }}>⏰</span>
                        <div>
                            <strong style={{ fontSize: '1.1rem' }}>Perhatian! Ada {overdueTasks.length} tugas yang melewati tenggat waktu:</strong>
                            <ul style={{ margin: '8px 0 0 20px', padding: 0 }}>
                                {overdueTasks.map(t => (
                                    <li key={t.id}>{t.judul} (Tenggat Waktu: {t.tanggal_deadline})</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            <header className="app-header">
                <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, color: 'white' }}>TaskHub+</h1>
                <button onClick={() => setVitoShowLogoutModal(true)} className="btn btn-outline btn-sm">
                    Logout
                </button>
            </header>

            <div className="grid-2">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <section className="glass-card" style={{ padding: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', marginTop: 0, color: '#0f172a' }}>Buat Tugas</h3>

                        {formError && <div className="badge-danger mb-4" style={{ display: 'block', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>{formError}</div>}
                        {vito_success && <div className="badge-success mb-4" style={{ display: 'block', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>{vito_success}</div>}

                        <form onSubmit={handleTambahTask}>
                            <div className="form-group">
                                <label className="label">Judul Tugas</label>
                                <input
                                    className={`input-field ${form.judul.length > 0 && form.judul.length < 3 ? 'border-danger' : ''}`}
                                    type="text"
                                    placeholder="Apa yang ingin Anda kerjakan?"
                                    value={form.judul}
                                    onChange={e => {
                                        const newJudul = e.target.value;
                                        const isUrgent = hasSpecialKeyword(newJudul);
                                        setForm({
                                            ...form,
                                            judul: newJudul,
                                            prioritas: isUrgent ? 'tinggi' : form.prioritas
                                        });
                                    }}
                                    required
                                />
                                {form.judul.length > 0 && form.judul.length < 3 && (
                                    <small style={{ color: '#ef4444' }}>Minimal 3 karakter</small>
                                )}
                                {hasSpecialKeyword(form.judul) && (
                                    <small style={{ color: '#ef4444', fontWeight: 600 }}>✨ Terdeteksi Keyword Penting! Prioritas otomatis: Tinggi</small>
                                )}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="label">Prioritas</label>
                                    <select
                                        className="input-field"
                                        value={form.prioritas}
                                        onChange={e => setForm({ ...form, prioritas: e.target.value })}
                                    >
                                        <option value="rendah">Rendah</option>
                                        <option value="sedang">Sedang</option>
                                        <option value="tinggi">Tinggi</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="label">Tenggat Waktu</label>
                                    <input
                                        className="input-field"
                                        type="date"
                                        value={form.tanggal_deadline}
                                        onChange={e => setForm({ ...form, tanggal_deadline: e.target.value })}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="label">Deskripsi</label>
                                <textarea
                                    className="input-field"
                                    style={{ height: '80px', resize: 'none' }}
                                    placeholder="Tambahkan detail (jika ada)"
                                    value={form.deskripsi}
                                    onChange={e => setForm({ ...form, deskripsi: e.target.value })}
                                />
                            </div>

                            <button className="btn btn-primary mt-2" style={{ width: '100%' }} type="submit" disabled={formLoading}>
                                {formLoading ? 'Menyimpan...' : 'Tambah Tugas'}
                            </button>
                        </form>
                    </section>

                    <section className="glass-card" style={{ padding: '1.5rem' }}>
                        <h4 style={{ marginBottom: '1rem', marginTop: 0, color: '#475569' }}>Filter Daftar</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <select className="input-field" value={filterPrioritas} onChange={e => setFilterPrioritas(e.target.value)}>
                                    <option value="">Semua Prioritas</option>
                                    <option value="rendah">Rendah</option>
                                    <option value="sedang">Sedang</option>
                                    <option value="tinggi">Tinggi</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <select className="input-field" value={filterSelesai} onChange={e => setFilterSelesai(e.target.value)}>
                                    <option value="">Semua Status</option>
                                    <option value="false">Aktif</option>
                                    <option value="true">Selesai</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
                                <select className="input-field" value={filterTanggal} onChange={e => setFilterTanggal(e.target.value)}>
                                    <option value="">Semua Tanggal</option>
                                    <option value="besok">Hanya Deadline Besok (Reminder)</option>
                                </select>
                            </div>
                        </div>
                    </section>
                </div>

                <section>
                    <div className="flex-between mb-4">
                        <h3 style={{ margin: 0, color: 'var(--text-light)' }}>Daftar Tugas</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                            {displayedTasks.length} tugas ditemukan
                        </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {vito_loading && <div className="text-center py-4" style={{ color: 'var(--text-light)' }}>Memuat data...</div>}

                        {!vito_loading && displayedTasks.length === 0 && (
                            <div className="glass-card text-center" style={{ padding: '4rem 2rem', color: 'var(--text-muted)' }}>
                                <p>Belum ada tugas yang ditemukan.</p>
                            </div>
                        )}

                        {displayedTasks.map((task, index) => (
                            <div key={task.id} className="glass-card task-item" style={{
                                padding: '1.25rem',
                                borderLeft: `4px solid ${task.prioritas === 'tinggi' ? '#ef4444' : task.prioritas === 'sedang' ? '#f59e0b' : '#10b981'}`,
                                opacity: task.selesai ? 0.7 : 1,
                                animationDelay: `${index * 0.05}s`
                            }}>
                                <div className="flex-between mb-2">
                                    <div style={{ fontWeight: 600, fontSize: '1.05rem', color: '#0f172a' }}>
                                        {task.judul}
                                        {hasSpecialKeyword(task.judul) && (
                                            <span style={{ marginLeft: '8px', color: '#ef4444' }}>🔥</span>
                                        )}
                                    </div>
                                    <span className={`badge ${getPriorityBadge(task.prioritas)}`}>
                                        {task.prioritas}
                                    </span>
                                </div>

                                {task.deskripsi && (
                                    <p style={{ fontSize: '0.9rem', color: '#4b5563', margin: '0.5rem 0' }}>
                                        {task.deskripsi}
                                    </p>
                                )}

                                <div className="flex-between mt-4" style={{ fontSize: '0.85rem' }}>
                                    <div style={{ display: 'flex', gap: '1rem', color: '#64748b' }}>
                                        <span>Tenggat: {task.tanggal_deadline}</span>
                                        <span>{task.selesai ? '✓ Selesai' : '○ Aktif'}</span>
                                    </div>

                                    {!task.selesai && (
                                        <button
                                            onClick={() => handleSelesaikan(task.id)}
                                            className="btn btn-primary"
                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                        >
                                            Selesaikan
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {vito_showLogoutModal && (
                <div className="modal-overlay" onClick={() => setVitoShowLogoutModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🚪</div>
                        <h2 style={{ margin: '0 0 1rem 0', color: '#0f172a' }}>Yakin ingin keluar?</h2>
                        <p style={{ color: '#64748b', marginBottom: '2rem', lineHeight: '1.5' }}>
                            Pastikan semua pekerjaan Anda telah tersimpan sebelum keluar dari sistem.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button className="btn btn-ghost" onClick={() => setVitoShowLogoutModal(false)}>
                                Batal
                            </button>
                            <button className="btn btn-danger" onClick={handleLogout}>
                                Ya, Keluar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


