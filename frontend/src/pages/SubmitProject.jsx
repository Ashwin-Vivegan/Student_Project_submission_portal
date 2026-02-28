import { useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const SubmitProject = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ title: '', description: '', figmaLink: '' });
    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
        setSuccess('');
    };

    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (f) {
            setFile(f);
            setFileName(f.name);
        }
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) { setError('Please upload a PDF or PPT file.'); return; }

        setLoading(true);
        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('description', form.description);
        formData.append('figmaLink', form.figmaLink);
        formData.append('file', file);

        try {
            await api.post('/api/submission/create', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setSuccess('Project submitted successfully! Redirecting...');
            setTimeout(() => navigate('/my-submissions'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-layout">
            <Navbar />
            <div className="page-content" style={{ maxWidth: 680 }}>
                <div className="page-header">
                    <h1 className="page-title">Submit Project</h1>
                    <p className="page-subtitle">Provide your Figma design link and upload your documentation file.</p>
                </div>

                <div className="form-card">
                    {error && <div className="alert alert-error">{error}</div>}
                    {success && <div className="alert alert-success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <p className="form-section-title">Project Details</p>

                        <div className="form-group">
                            <label className="form-label">
                                Project Title <span className="required-star">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                                className="form-input"
                                placeholder="e.g. E-Commerce App UI Design"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                                className="form-input form-textarea"
                                placeholder="Brief summary of your project (optional)"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Figma Link <span className="required-star">*</span>
                            </label>
                            <input
                                type="url"
                                name="figmaLink"
                                value={form.figmaLink}
                                onChange={handleChange}
                                required
                                className="form-input"
                                placeholder="https://www.figma.com/file/..."
                            />
                        </div>

                        <p className="form-section-title" style={{ marginTop: '1.25rem' }}>Upload File</p>

                        <div className="form-group">
                            <label className="form-label">
                                PDF / PPT / PPTX File <span className="required-star">*</span>
                            </label>
                            <label className="file-input-wrapper" style={{ display: 'block', cursor: 'pointer' }}>
                                <input
                                    id="file-input"
                                    type="file"
                                    accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                                    onChange={handleFileChange}
                                    style={{ display: 'none' }}
                                />
                                {fileName ? (
                                    <span style={{ fontSize: '0.875rem', color: '#1a1d23', fontWeight: 500 }}>
                                        📎 {fileName}
                                    </span>
                                ) : (
                                    <>
                                        <span style={{ fontSize: '0.875rem', color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>
                                            Click to select a file
                                        </span>
                                        <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                                            PDF, PPT or PPTX — max 20MB
                                        </span>
                                    </>
                                )}
                            </label>
                            <p className="form-hint">Only .pdf, .ppt, .pptx formats are accepted</p>
                        </div>

                        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                            <button type="submit" disabled={loading} className="btn-primary" style={{ width: 'auto', marginTop: 0, padding: '0.6rem 1.5rem' }}>
                                {loading ? 'Submitting...' : 'Submit Project'}
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/dashboard')}
                                className="btn-sm btn-outline"
                                style={{ padding: '0.5rem 1rem' }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SubmitProject;
