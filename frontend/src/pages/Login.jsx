import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FiBookOpen, FiMail, FiLock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      enqueueSnackbar(`Welcome back, ${user.name.split(' ')[0]}!`, { variant: 'success' });
      navigate(user.role === 'admin' && from === '/' ? '/admin' : from, { replace: true });
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123');
  };

  return (
    <div className='mx-auto flex min-h-[75vh] max-w-5xl items-center px-4 py-12 sm:px-6'>
      <div className='grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-card md:grid-cols-2'>
        {/* Editorial panel */}
        <div className='hidden flex-col justify-between bg-forest-900 p-10 text-paper-50 md:flex'>
          <div className='flex items-center gap-2.5'>
            <span className='flex h-9 w-9 items-center justify-center rounded-lg bg-white/10'>
              <FiBookOpen className='text-lg' />
            </span>
            <span className='font-serif text-xl font-bold'>Folio Books</span>
          </div>
          <div>
            <blockquote className='font-serif text-2xl italic leading-relaxed text-paper-100'>
              “A room without books is like a body without a soul.”
            </blockquote>
            <p className='mt-3 text-xs uppercase tracking-[0.2em] text-forest-100/70'>
              — Marcus Tullius Cicero
            </p>
          </div>
          <p className='text-xs text-forest-100/60'>
            Sign in to access your wishlist, orders, reviews, or admin console.
          </p>
        </div>

        {/* Form panel */}
        <div className='p-8 sm:p-10'>
          <h1 className='font-serif text-3xl font-bold text-ink-900'>Sign in</h1>
          <p className='mt-1.5 text-sm text-ink-500'>
            New to Folio?{' '}
            <Link to='/register' className='font-semibold text-forest-700 hover:underline'>
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit} className='mt-7 space-y-4'>
            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Email address</label>
              <div className='relative'>
                <FiMail className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400' />
                <input
                  type='email'
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='you@example.com'
                  className='input-field !pl-10'
                />
              </div>
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Password</label>
              <div className='relative'>
                <FiLock className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400' />
                <input
                  type='password'
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder='••••••••'
                  className='input-field !pl-10'
                />
              </div>
            </div>

            <button type='submit' disabled={submitting} className='btn-primary w-full !py-3'>
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {/* Demo account helpers */}
          <div className='mt-7 rounded-xl border border-paper-200 bg-paper-50 p-4'>
            <p className='text-[11px] font-semibold uppercase tracking-wider text-ink-500'>
              Quick Demo Credentials
            </p>
            <div className='mt-2.5 grid grid-cols-2 gap-2'>
              <button
                type='button'
                onClick={() => fillDemo('reader@foliobooks.com')}
                className='rounded-lg border border-paper-300 bg-white px-3 py-2 text-xs font-medium text-ink-800 transition hover:border-forest-600'
              >
                Customer Account
              </button>
              <button
                type='button'
                onClick={() => fillDemo('admin@foliobooks.com')}
                className='rounded-lg border border-forest-600/30 bg-forest-50 px-3 py-2 text-xs font-semibold text-forest-800 transition hover:bg-forest-100'
              >
                Admin Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
