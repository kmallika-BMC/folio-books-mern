import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FiLock, FiCreditCard, FiTruck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ordersApi, getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/format';

const Checkout = () => {
  const { user } = useAuth();
  const { items, summary, clearCart } = useCart();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    street: user?.defaultAddress?.street || '',
    city: user?.defaultAddress?.city || '',
    state: user?.defaultAddress?.state || '',
    postalCode: user?.defaultAddress?.postalCode || '',
    country: user?.defaultAddress?.country || 'United States',
    phone: user?.phone || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className='mx-auto max-w-xl px-4 py-20 text-center'>
        <h1 className='font-serif text-3xl font-bold text-ink-900'>No items to check out</h1>
        <p className='mt-2 text-sm text-ink-500'>Add some books to your bag before checking out.</p>
        <Link to='/' className='btn-primary mt-6'>
          Browse Catalog
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await ordersApi.create({
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
        shippingAddress: shipping,
        paymentMethod,
        notes,
      });
      clearCart();
      enqueueSnackbar(`Order ${data.data.orderNumber} confirmed!`, { variant: 'success' });
      navigate('/orders');
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (key, value) => setShipping((prev) => ({ ...prev, [key]: value }));

  return (
    <div className='mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8'>
      <h1 className='font-serif text-3xl font-bold text-ink-900'>Checkout</h1>
      <p className='mt-1 text-sm text-ink-500'>
        Totals and stock availability are securely verified on the server.
      </p>

      <form onSubmit={handleSubmit} className='mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]'>
        <div className='space-y-6'>
          {/* Shipping Address */}
          <div className='card-surface p-6'>
            <h2 className='font-serif text-xl font-semibold text-ink-900'>Shipping Details</h2>
            <div className='mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='sm:col-span-2'>
                <label className='mb-1 block text-xs font-medium text-ink-600'>Full Name</label>
                <input
                  required
                  className='input-field'
                  value={shipping.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                />
              </div>
              <div className='sm:col-span-2'>
                <label className='mb-1 block text-xs font-medium text-ink-600'>Street Address</label>
                <input
                  required
                  className='input-field'
                  value={shipping.street}
                  onChange={(e) => updateField('street', e.target.value)}
                />
              </div>
              <div>
                <label className='mb-1 block text-xs font-medium text-ink-600'>City</label>
                <input
                  required
                  className='input-field'
                  value={shipping.city}
                  onChange={(e) => updateField('city', e.target.value)}
                />
              </div>
              <div>
                <label className='mb-1 block text-xs font-medium text-ink-600'>State / Province</label>
                <input
                  required
                  className='input-field'
                  value={shipping.state}
                  onChange={(e) => updateField('state', e.target.value)}
                />
              </div>
              <div>
                <label className='mb-1 block text-xs font-medium text-ink-600'>Postal Code</label>
                <input
                  required
                  className='input-field'
                  value={shipping.postalCode}
                  onChange={(e) => updateField('postalCode', e.target.value)}
                />
              </div>
              <div>
                <label className='mb-1 block text-xs font-medium text-ink-600'>Country</label>
                <input
                  required
                  className='input-field'
                  value={shipping.country}
                  onChange={(e) => updateField('country', e.target.value)}
                />
              </div>
              <div className='sm:col-span-2'>
                <label className='mb-1 block text-xs font-medium text-ink-600'>Phone (optional)</label>
                <input
                  className='input-field'
                  value={shipping.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className='card-surface p-6'>
            <h2 className='font-serif text-xl font-semibold text-ink-900'>Payment Method</h2>
            <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2'>
              <button
                type='button'
                onClick={() => setPaymentMethod('card')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentMethod === 'card'
                    ? 'border-forest-700 bg-forest-50/60 ring-1 ring-forest-700'
                    : 'border-paper-300 bg-white hover:border-ink-400'
                }`}
              >
                <FiCreditCard className='mt-0.5 text-lg text-forest-700' />
                <div>
                  <p className='text-sm font-semibold text-ink-900'>Credit / Debit Card</p>
                  <p className='text-xs text-ink-500'>Simulated instant payment</p>
                </div>
              </button>
              <button
                type='button'
                onClick={() => setPaymentMethod('cod')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  paymentMethod === 'cod'
                    ? 'border-forest-700 bg-forest-50/60 ring-1 ring-forest-700'
                    : 'border-paper-300 bg-white hover:border-ink-400'
                }`}
              >
                <FiTruck className='mt-0.5 text-lg text-forest-700' />
                <div>
                  <p className='text-sm font-semibold text-ink-900'>Cash on Delivery</p>
                  <p className='text-xs text-ink-500'>Pay when your parcel arrives</p>
                </div>
              </button>
            </div>

            <div className='mt-5'>
              <label className='mb-1 block text-xs font-medium text-ink-600'>
                Delivery notes (optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder='Leave at front porch, gift wrap note, etc.'
                className='input-field'
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className='card-surface h-fit p-6 lg:sticky lg:top-24'>
          <h2 className='font-serif text-xl font-bold text-ink-900'>Order Summary</h2>
          <ul className='mt-4 max-h-60 divide-y divide-paper-200 overflow-y-auto'>
            {items.map((item) => (
              <li key={item.bookId} className='flex justify-between gap-3 py-2.5 text-sm'>
                <div className='min-w-0'>
                  <p className='truncate font-medium text-ink-900'>{item.title}</p>
                  <p className='text-xs text-ink-500'>Qty {item.quantity}</p>
                </div>
                <span className='shrink-0 font-medium text-ink-900'>
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className='mt-4 space-y-2 border-t border-paper-200 pt-4 text-sm'>
            <div className='flex justify-between text-ink-600'>
              <dt>Subtotal</dt>
              <dd>{formatCurrency(summary.subtotal)}</dd>
            </div>
            <div className='flex justify-between text-ink-600'>
              <dt>Shipping</dt>
              <dd>{summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}</dd>
            </div>
            <div className='flex justify-between text-ink-600'>
              <dt>Tax (8%)</dt>
              <dd>{formatCurrency(summary.tax)}</dd>
            </div>
            <div className='flex justify-between border-t border-paper-200 pt-3 text-base font-bold text-ink-900'>
              <dt>Total</dt>
              <dd>{formatCurrency(summary.total)}</dd>
            </div>
          </dl>

          <button type='submit' disabled={submitting} className='btn-primary mt-6 w-full !py-3'>
            <FiLock />
            {submitting ? 'Placing Order...' : `Place Order · ${formatCurrency(summary.total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
};

export default Checkout;
