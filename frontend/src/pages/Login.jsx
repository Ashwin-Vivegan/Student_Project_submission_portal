import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Login = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/api/auth/login', form);
            const { token, user } = res.data;
            localStorage.setItem('token', token);
            localStorage.setItem('role', user.role);
            localStorage.setItem('name', user.name);
            localStorage.setItem('userId', user.id);
            navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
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

                <h1 className="auth-heading">Sign in to your account</h1>
                <p className="auth-subheading">MCA Design Project Submission System</p>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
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
                            placeholder="Enter your password"
                        />
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.8125rem', color: '#6b7280' }}>
                    Don't have an account?{' '}
                    <Link to="/register" style={{ color: '#1a1d23', fontWeight: 600 }}>
                        Register as Student
                    </Link>
                </p>

                <div className="auth-divider">or</div>

                <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#9ca3af' }}>
                    Faculty / Admin?{' '}
                    <Link to="/admin-register" style={{ color: '#6b7280', fontWeight: 500 }}>
                        Admin Registration →
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
