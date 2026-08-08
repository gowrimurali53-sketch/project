import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('user'); // 'admin' | 'user'
  const [isRegister, setIsRegister] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || (activeTab === 'admin' ? '/' : '/user');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleTabChange = (role) => {
    setActiveTab(role);
    setIsRegister(false);
    setError('');
    setFormData({ name: '', email: '', password: '', phone: '' });
  };

  const fillDemo = (email, password, role) => {
    setActiveTab(role);
    setIsRegister(false);
    setFormData({ name: '', email, password, phone: '' });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim() || !formData.password) {
      setError('Please provide both email and password.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (isRegister && !formData.name.trim()) {
      setError('Please provide your full name.');
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await register(
          formData.name.trim(),
          formData.email.trim(),
          formData.password,
          formData.phone.trim()
        );
        navigate('/user', { replace: true });
      } else {
        const user = await login(formData.email.trim(), formData.password, activeTab);
        if (user.role === 'admin') {
          navigate('/', { replace: true });
        } else {
          navigate('/user', { replace: true });
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Header Branding */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-library-600 text-white shadow-md">
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Library Management System
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isRegister
              ? 'Create a new user account'
              : `Sign in to access your ${activeTab === 'admin' ? 'Admin' : 'User'} portal`}
          </p>
        </div>

        {/* Card Container */}
        <div className="card shadow-lg border-slate-200 bg-white">
          {/* Role Navigation Tabs (when not registering) */}
          {!isRegister && (
            <div className="mb-6 flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleTabChange('user')}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition ${
                  activeTab === 'user'
                    ? 'bg-white text-library-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                User Login
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('admin')}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition ${
                  activeTab === 'admin'
                    ? 'bg-white text-library-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Admin Login
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            {isRegister && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="555-0199"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-medium"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 text-sm font-semibold shadow-sm"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Processing...
                </span>
              ) : isRegister ? (
                'Create User Account'
              ) : (
                `Sign In as ${activeTab === 'admin' ? 'Admin' : 'User'}`
              )}
            </button>
          </form>

          {/* Toggle between Login and Register (User only) */}
          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            {activeTab === 'user' && !isRegister && (
              <p className="text-xs text-slate-500">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(true);
                    setError('');
                  }}
                  className="font-semibold text-library-600 hover:underline"
                >
                  Register as a new user
                </button>
              </p>
            )}
            {isRegister && (
              <p className="text-xs text-slate-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(false);
                    setError('');
                  }}
                  className="font-semibold text-library-600 hover:underline"
                >
                  Back to Sign In
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Quick Demo Credentials Assistant */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-sm">
          <p className="font-semibold text-slate-800 mb-2">Quick Demo Accounts:</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('admin@library.com', 'admin123', 'admin')}
              className="rounded bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-library-50 hover:text-library-700 transition"
            >
              🔑 Admin: admin@library.com
            </button>
            <button
              type="button"
              onClick={() => fillDemo('alice@example.com', 'user123', 'user')}
              className="rounded bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-library-50 hover:text-library-700 transition"
            >
              👤 User: alice@example.com
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
