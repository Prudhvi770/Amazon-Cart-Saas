import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: ''
  });
  const [error, setError] = useState('');

  const { register, user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <Link to="/" className="text-amazon-nav font-bold text-3xl mb-6">
        amazon
      </Link>

      <div className="w-full max-w-sm border border-gray-300 rounded-lg p-6">
        <h1 className="text-2xl font-medium mb-4">Create account</h1>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 text-sm rounded p-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'Your name', key: 'name', type: 'text', placeholder: 'First and last name' },
            { label: 'Email', key: 'email', type: 'email', placeholder: 'you@example.com' },
            { label: 'Password', key: 'password', type: 'password', placeholder: 'At least 6 characters' },
            { label: 'Re-enter password', key: 'confirm', type: 'password', placeholder: '••••••••' }
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium mb-1">{field.label}</label>
              <input
                type={field.type}
                required
                value={form[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="input-field"
                placeholder={field.placeholder}
                disabled={loading}
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2 disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create your Amazon account'}
          </button>
        </form>
      </div>

      <div className="w-full max-w-sm mt-4 text-center">
        <p className="text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-amazon-link hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}