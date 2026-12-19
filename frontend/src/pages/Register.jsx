import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FiUser, FiMail, FiLock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await register({ name, email, password });
      enqueueSnackbar(`Welcome to Folio Books, ${user.name.split(' ')[0]}!`, {
        variant: 'success',
      });
      navigate('/');
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12'>
      <div className='card-surface w-full p-8'>
        <h1 className='font-serif text-3xl font-bold text-ink-900'>Create account</h1>
        <p className='mt-1.5 text-sm text-ink-500'>
          Already have an account?{' '}
          <Link to='/login' className='font-semibold text-forest-700 hover:underline'>
            Sign in
          </Link>
        </p>

        <form onSubmit={handleSubmit} className='mt-7 space-y-4'>
          <div>
            <label className='mb-1 block text-xs font-medium text-ink-600'>Full Name</label>
            <div className='relative'>
              <FiUser className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400' />
              <input
                type='text'
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='Jane Austen'
                className='input-field !pl-10'
              />
            </div>
          </div>

          <div>
            <label className='mb-1 block text-xs font-medium text-ink-600'>Email address</label>
            <div className='relative'>
              <FiMail className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400' />
              <input
                type='email'
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='jane@example.com'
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
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='At least 8 characters with a number'
                className='input-field !pl-10'
              />
            </div>
          </div>

          <button type='submit' disabled={submitting} className='btn-primary w-full !py-3'>
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
