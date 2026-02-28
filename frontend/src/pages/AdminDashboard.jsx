import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import api from '../api/axios';

const AdminDashboard = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState({});
    const [message, setMessage] = useState({ text: '', type: '' });

    const notify = (text, type = 'success') => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    };

    const fetchSubmissions = async () => {
        try {
            const res = await api.get('/api/submission/all');
            setSubmissions(res.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchSubmissions(); }, []);

    const handleStatusChange = async (id, status) => {
        setActionLoading((prev) => ({ ...prev, [id + '_s']: true }));
        try {
            await api.put(`/api/submission/status/${id}`, { status });
            setSubmissions((prev) => prev.map((s) => (s._id === id ? { ...s, status } : s)));
            notify(`Status updated to ${status}`);
        } catch (err) {
            notify(err.response?.data?.message || 'Failed to update status', 'error');
        } finally {
            setActionLoading((prev) => ({ ...prev, [id + '_s']: false }));
        }
    };

    const handleMarkReviewed = async (id) => {
        await handleStatusChange(id, 'Reviewed');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Permanently delete this submission?')) return;
        setActionLoading((prev) => ({ ...prev, [id + '_d']: true }));
        try {
            await api.delete(`/api/submission/${id}`);
            setSubmissions((prev) => prev.filter((s) => s._id !== id));
            notify('Submission deleted');
        } catch (err) {
            notify(err.response?.data?.message || 'Delete failed', 'error');
        } finally {
            setActionLoading((prev) => ({ ...prev, [id + '_d']: false }));
        }
    };

    const total = submissions.length;
    const pending = submissions.filter((s) => s.status === 'Pending').length;
    const reviewed = submissions.filter((s) => s.status === 'Reviewed').length;

    const getFileUrl = (filePath) => {
        const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        return `${base}/uploads/${filePath.split('\\').pop().split('/').pop()}`;
    };

    return (
        <div className="page-layout">
            <Navbar />
            <div className="page-content-wide">
                <div className="page-header">
                    <h1 className="page-title">Admin Dashboard</h1>
                    <p className="page-subtitle">Review and manage all student project submissions.</p>
                </div>

                <div className="stat-grid">
                    <div className="stat-card">
                        <p className="stat-label">Total Submissions</p>
                        <p className="stat-value stat-value-default">{total}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Pending Review</p>
                        <p className="stat-value stat-value-yellow">{pending}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Reviewed</p>
                        <p className="stat-value stat-value-green">{reviewed}</p>
                    </div>
                </div>

                {message.text && (
                    <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`} style={{ marginBottom: '1rem' }}>
                        {message.text}
                    </div>
                )}

                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">All Submissions</h2>
                        <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{total} total</span>
                    </div>

                    {loading ? (
                        <div className="empty-state"><p className="empty-state-text">Loading...</p></div>
                    ) : submissions.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📋</div>
                            <p className="empty-state-text">No submissions yet.</p>
                        </div>
                    ) : (
                        <div className="table-wrap">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Project Title</th>
                                        <th>Description</th>
                                        <th>Figma</th>
                                        <th>File</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {submissions.map((s) => (
                                        <tr key={s._id}>
                                            <td>
                                                <p className="td-primary" style={{ marginBottom: '0.15rem' }}>{s.submittedBy?.name || 'N/A'}</p>
                                                <p style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{s.submittedBy?.email}</p>
                                            </td>
                                            <td className="td-primary">{s.title}</td>
                                            <td style={{ maxWidth: 150, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', fontSize: '0.8125rem', color: '#6b7280' }}>
                                                {s.description || '—'}
                                            </td>
                                            <td>
                                                <a href={s.figmaLink} target="_blank" rel="noreferrer" className="td-link">
                                                    Open ↗
                                                </a>
                                            </td>
                                            <td>
                                                <a
                                                    href={getFileUrl(s.filePath)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    download
                                                    className="btn-sm btn-outline"
                                                    style={{ textDecoration: 'none', display: 'inline-block' }}
                                                >
                                                    ↓ Download
                                                </a>
                                            </td>
                                            <td><StatusBadge status={s.status} /></td>
                                            <td className="td-muted">{new Date(s.createdAt).toLocaleDateString('en-IN')}</td>
                                            <td>
                                                <div className="action-cell">
                                                    {s.status === 'Pending' && (
                                                        <button
                                                            onClick={() => handleMarkReviewed(s._id)}
                                                            disabled={actionLoading[s._id + '_s']}
                                                            className="btn-sm"
                                                            style={{ background: '#f0fdf4', color: '#16a34a', borderColor: '#bbf7d0', fontSize: '0.75rem' }}
                                                        >
                                                            {actionLoading[s._id + '_s'] ? '...' : 'Mark Reviewed'}
                                                        </button>
                                                    )}
                                                    {s.status === 'Reviewed' && (
                                                        <button
                                                            onClick={() => handleStatusChange(s._id, 'Pending')}
                                                            disabled={actionLoading[s._id + '_s']}
                                                            className="btn-sm btn-outline"
                                                        >
                                                            {actionLoading[s._id + '_s'] ? '...' : 'Revert'}
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(s._id)}
                                                        disabled={actionLoading[s._id + '_d']}
                                                        className="btn-sm btn-danger"
                                                    >
                                                        {actionLoading[s._id + '_d'] ? '...' : 'Delete'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
