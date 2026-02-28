import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const AdminRegister = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', adminSecret: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        setLoading(true);
        try {
            await api.post('/api/auth/register-admin', form);
            setSuccess('Admin account created successfully.');
            setTimeout(() => navigate('/login'), 1800);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="auth-logo-icon">SP</div>
                    <span className="auth-logo-text">Submission Portal</span>
                </div>

                <h1 className="auth-heading">Admin Registration</h1>
                <p className="auth-subheading">Create a faculty / admin account</p>

                <div className="admin-secret-box" style={{ marginBottom: '1.1rem' }}>
                    <p>⚠ An admin secret code is required. Contact the system administrator to obtain it.</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            className="form-input"
                            placeholder="Faculty / admin name"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className="form-input"
                            placeholder="you@example.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="form-input"
                            placeholder="Min. 6 characters"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Admin Secret Code</label>
                        <input
                            type="password"
                            name="adminSecret"
                            value={form.adminSecret}
                            onChange={handleChange}
                            required
                            className="form-input"
                            placeholder="Enter the admin secret code"
                        />
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? 'Creating Account...' : 'Create Admin Account'}
                    </button>
                </form>

                <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.8125rem', color: '#6b7280' }}>
                    <Link to="/login" style={{ color: '#1a1d23', fontWeight: 600 }}>
                        ← Back to Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default AdminRegister;
