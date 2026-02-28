import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const name = localStorage.getItem('name') || '';

    useEffect(() => {
        const fetchSubmissions = async () => {
            try {
                const res = await api.get('/api/submission/my');
                setSubmissions(res.data);
            } finally {
                setLoading(false);
            }
        };
        fetchSubmissions();
    }, []);

    const total = submissions.length;
    const pending = submissions.filter((s) => s.status === 'Pending').length;
    const reviewed = submissions.filter((s) => s.status === 'Reviewed').length;

    return (
        <div className="page-layout">
            <Navbar />
            <div className="page-content">
                <div className="page-header">
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Welcome back, {name}. Here's an overview of your submissions.</p>
                </div>

                <div className="stat-grid">
                    <div className="stat-card">
                        <p className="stat-label">Total Submitted</p>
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

                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Recent Submissions</h2>
                        <Link to="/submit" className="btn-accent">+ New Submission</Link>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            <p className="empty-state-text">Loading...</p>
                        </div>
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
                                        <th>Project Title</th>
                                        <th>Figma Link</th>
                                        <th>Status</th>
                                        <th>Submitted On</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {submissions.map((s) => (
                                        <tr key={s._id}>
                                            <td className="td-primary">{s.title}</td>
                                            <td>
                                                <a href={s.figmaLink} target="_blank" rel="noreferrer" className="td-link">
                                                    Open in Figma ↗
                                                </a>
                                            </td>
                                            <td><StatusBadge status={s.status} /></td>
                                            <td className="td-muted">{new Date(s.createdAt).toLocaleDateString('en-IN')}</td>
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

export default StudentDashboard;
