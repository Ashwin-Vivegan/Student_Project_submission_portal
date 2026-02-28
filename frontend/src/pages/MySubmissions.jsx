import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const MySubmissions = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [message, setMessage] = useState('');

    const fetchSubmissions = async () => {
        try {
            const res = await api.get('/api/submission/my');
            setSubmissions(res.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchSubmissions(); }, []);

    const handleDelete = async (id, status) => {
        if (status === 'Reviewed') {
            setMessage('Reviewed submissions cannot be deleted.');
            setTimeout(() => setMessage(''), 3000);
            return;
        }
        if (!window.confirm('Delete this submission? This action cannot be undone.')) return;
        setDeletingId(id);
        try {
            await api.delete(`/api/submission/student/${id}`);
            setSubmissions((prev) => prev.filter((s) => s._id !== id));
        } catch (err) {
            setMessage(err.response?.data?.message || 'Delete failed.');
            setTimeout(() => setMessage(''), 3000);
        } finally {
            setDeletingId(null);
        }
    };

    const getFileUrl = (filePath) => {
        const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        return `${base}/uploads/${filePath.split('\\').pop().split('/').pop()}`;
    };

    return (
        <div className="page-layout">
            <Navbar />
            <div className="page-content">
                <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h1 className="page-title">My Submissions</h1>
                        <p className="page-subtitle">All your submitted projects. Pending submissions can be deleted.</p>
                    </div>
                    <Link to="/submit" className="btn-accent">+ New Submission</Link>
                </div>

                {message && (
                    <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{message}</div>
                )}

                <div className="card">
                    {loading ? (
                        <div className="empty-state"><p className="empty-state-text">Loading...</p></div>
                    ) : submissions.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📂</div>
                            <p className="empty-state-text">No submissions yet.</p>
                            <Link to="/submit" style={{ display: 'inline-block', marginTop: '0.75rem', fontSize: '0.8125rem', color: '#1a1d23', fontWeight: 500, textDecoration: 'underline' }}>
                                Submit your first project →
                            </Link>
                        </div>
                    ) : (
                        <div className="table-wrap">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Description</th>
                                        <th>Figma</th>
                                        <th>File</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {submissions.map((s) => (
                                        <tr key={s._id}>
                                            <td className="td-primary">{s.title}</td>
                                            <td style={{ maxWidth: 160, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', color: '#6b7280', fontSize: '0.8125rem' }}>
                                                {s.description || '—'}
                                            </td>
                                            <td>
                                                <a href={s.figmaLink} target="_blank" rel="noreferrer" className="td-link">
                                                    Open ↗
                                                </a>
                                            </td>
                                            <td>
                                                <a href={getFileUrl(s.filePath)} target="_blank" rel="noreferrer" className="td-link">
                                                    {s.fileName}
                                                </a>
                                            </td>
                                            <td><StatusBadge status={s.status} /></td>
                                            <td className="td-muted">{new Date(s.createdAt).toLocaleDateString('en-IN')}</td>
                                            <td>
                                                {s.status === 'Reviewed' ? (
                                                    <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontStyle: 'italic' }}>Locked</span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleDelete(s._id, s.status)}
                                                        disabled={deletingId === s._id}
                                                        className="btn-sm btn-danger"
                                                    >
                                                        {deletingId === s._id ? '...' : 'Delete'}
                                                    </button>
                                                )}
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

export default MySubmissions;
