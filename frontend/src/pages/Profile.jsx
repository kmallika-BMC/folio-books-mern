import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { useAuth } from '../context/AuthContext';
import { authApi, getErrorMessage } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState({
    street: user?.defaultAddress?.street || '',
    city: user?.defaultAddress?.city || '',
    state: user?.defaultAddress?.state || '',
    postalCode: user?.defaultAddress?.postalCode || '',
    country: user?.defaultAddress?.country || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authApi.updateProfile({
        name,
        phone,
        defaultAddress: address,
      });
      updateUser(data.user);
      enqueueSnackbar('Profile updated successfully', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8'>
      <h1 className='font-serif text-3xl font-bold text-ink-900'>Profile Settings</h1>
      <p className='mt-1 text-sm text-ink-500'>Manage your contact details and default shipping address.</p>

      <form onSubmit={handleSave} className='card-surface mt-8 space-y-6 p-6 sm:p-8'>
        <div className='flex items-center gap-4 border-b border-paper-200 pb-5'>
          <span className='flex h-14 w-14 items-center justify-center rounded-full bg-forest-800 font-serif text-2xl font-bold text-paper-50'>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </span>
          <div>
            <p className='font-serif text-xl font-semibold text-ink-900'>{user?.name}</p>
            <p className='text-sm text-ink-500'>{user?.email}</p>
            <span className='badge mt-1 bg-forest-50 capitalize text-forest-800'>
              {user?.role} account
            </span>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          <div>
            <label className='mb-1 block text-xs font-medium text-ink-600'>Full Name</label>
            <input
              required
              minLength={2}
              className='input-field'
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className='mb-1 block text-xs font-medium text-ink-600'>Phone</label>
            <input
              className='input-field'
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder='+1 (555) 000-0000'
            />
          </div>
        </div>

        <div>
          <h2 className='font-serif text-lg font-semibold text-ink-900'>Default Shipping Address</h2>
          <div className='mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <div className='sm:col-span-2'>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Street</label>
              <input
                className='input-field'
                value={address.street}
                onChange={(e) => setAddress((a) => ({ ...a, street: e.target.value }))}
              />
            </div>
            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>City</label>
              <input
                className='input-field'
                value={address.city}
                onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
              />
            </div>
            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>State / Province</label>
              <input
                className='input-field'
                value={address.state}
                onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))}
              />
            </div>
            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Postal Code</label>
              <input
                className='input-field'
                value={address.postalCode}
                onChange={(e) => setAddress((a) => ({ ...a, postalCode: e.target.value }))}
              />
            </div>
            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Country</label>
              <input
                className='input-field'
                value={address.country}
                onChange={(e) => setAddress((a) => ({ ...a, country: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <div className='flex justify-end'>
          <button type='submit' disabled={saving} className='btn-primary'>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
