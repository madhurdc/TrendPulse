import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Admin.css';

const SECTOR_OPTIONS = ['Technology', 'AI', 'Finance', 'Crypto', 'Business', 'Startups', 'Global'];

export default function Admin() {
    const { token } = useAuth();
    const [sources, setSources] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [newSource, setNewSource] = useState({ name: '', url: '', sector: 'Technology' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setLoading(true);
        try {
            const [srcRes, statsRes] = await Promise.all([
                fetch('/api/admin/sources', { headers: { Authorization: `Bearer ${token}` } }),
                fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
            ]);
            const srcData = await srcRes.json();
            const statsData = await statsRes.json();
            if (Array.isArray(srcData)) setSources(srcData);
            setStats(statsData);
        } catch {
            setError('Failed to load admin data.');
        } finally {
            setLoading(false);
        }
    }

    async function handleAdd(e) {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const res = await fetch('/api/admin/sources', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(newSource),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setSources((prev) => [...prev, data]);
            setNewSource({ name: '', url: '', sector: 'Technology' });
            setShowAdd(false);
            setSuccess('Source added successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleToggle(id) {
        try {
            await fetch(`/api/admin/sources/${id}/toggle`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
            });
            setSources((prev) =>
                prev.map((s) => (s.id === id ? { ...s, active: s.active ? 0 : 1 } : s))
            );
        } catch {
            setError('Failed to toggle source.');
        }
    }

    async function handleDelete(id) {
        if (!confirm('Are you sure you want to delete this source?')) return;
        try {
            await fetch(`/api/admin/sources/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            setSources((prev) => prev.filter((s) => s.id !== id));
            setSuccess('Source deleted.');
            setTimeout(() => setSuccess(''), 3000);
        } catch {
            setError('Failed to delete source.');
        }
    }

    if (loading) {
        return (
            <div className="page">
                <div className="container loading-center">
                    <div className="spinner spinner-lg" />
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <header className="admin-header">
                    <h1>⚙️ Admin Dashboard</h1>
                    <p>Manage RSS sources and monitor system stats</p>
                </header>

                {error && <div className="auth-error" style={{ marginBottom: 16 }}>{error}</div>}
                {success && <div className="admin-success">{success}</div>}

                {/* Stats */}
                {stats && (
                    <div className="admin-stats">
                        <div className="stat-card card">
                            <span className="stat-icon">👥</span>
                            <span className="stat-value">{stats.totalUsers}</span>
                            <span className="stat-label">Users</span>
                        </div>
                        <div className="stat-card card">
                            <span className="stat-icon">📡</span>
                            <span className="stat-value">{stats.activeSources}/{stats.totalSources}</span>
                            <span className="stat-label">Active Sources</span>
                        </div>
                        <div className="stat-card card">
                            <span className="stat-icon">🔖</span>
                            <span className="stat-value">{stats.totalBookmarks}</span>
                            <span className="stat-label">Bookmarks</span>
                        </div>
                    </div>
                )}

                {/* Sources */}
                <div className="admin-section">
                    <div className="admin-section-header">
                        <h2>RSS Sources</h2>
                        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(!showAdd)}>
                            {showAdd ? '✕ Cancel' : '+ Add Source'}
                        </button>
                    </div>

                    {showAdd && (
                        <form className="add-source-form card animate-fade-in" onSubmit={handleAdd}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Name</label>
                                    <input
                                        className="input"
                                        placeholder="e.g. TechCrunch"
                                        value={newSource.name}
                                        onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>RSS URL</label>
                                    <input
                                        className="input"
                                        placeholder="https://example.com/rss"
                                        value={newSource.url}
                                        onChange={(e) => setNewSource({ ...newSource, url: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Sector</label>
                                    <select
                                        className="input"
                                        value={newSource.sector}
                                        onChange={(e) => setNewSource({ ...newSource, sector: e.target.value })}
                                    >
                                        {SECTOR_OPTIONS.map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary btn-sm">Add Source</button>
                        </form>
                    )}

                    <div className="sources-table-wrapper">
                        <table className="sources-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Sector</th>
                                    <th>URL</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sources.map((source) => (
                                    <tr key={source.id}>
                                        <td className="source-name">{source.name}</td>
                                        <td>
                                            <span className="badge badge-primary">{source.sector}</span>
                                        </td>
                                        <td className="source-url">
                                            <a href={source.url} target="_blank" rel="noopener noreferrer">{source.url}</a>
                                        </td>
                                        <td>
                                            <span className={`badge ${source.active ? 'badge-success' : 'badge-danger'}`}>
                                                {source.active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="source-actions">
                                            <button
                                                className={`btn btn-sm ${source.active ? 'btn-secondary' : 'btn-primary'}`}
                                                onClick={() => handleToggle(source.id)}
                                            >
                                                {source.active ? 'Disable' : 'Enable'}
                                            </button>
                                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(source.id)}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
