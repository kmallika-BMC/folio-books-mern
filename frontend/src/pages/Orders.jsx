import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FiPackage, FiXCircle } from 'react-icons/fi';
import { ordersApi, getErrorMessage } from '../services/api';
import Spinner from '../components/common/Spinner';
import BookCover from '../components/common/BookCover';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../utils/format';

const Orders = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await ordersApi.myOrders();
        setOrders(data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCancelOrder = async (order) => {
    if (
      !window.confirm(
        `Cancel order ${order.orderNumber}? Your items will be restocked and payment marked refunded.`
      )
    ) {
      return;
    }

    setCancellingId(order._id);
    try {
      const { data } = await ordersApi.cancel(order._id);
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? data.data : o))
      );
      enqueueSnackbar(`Order ${order.orderNumber} cancelled`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <Spinner fullScreen label='Loading order history...' />;

  return (
    <div className='mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8'>
      <h1 className='font-serif text-3xl font-bold text-ink-900'>My Orders</h1>
      <p className='mt-1 text-sm text-ink-500'>Track shipments and review past purchases.</p>

      {error ? (
        <div className='card-surface mt-8 p-8 text-center text-sm text-red-600'>{error}</div>
      ) : orders.length === 0 ? (
        <div className='card-surface mt-8 p-14 text-center'>
          <FiPackage className='mx-auto text-4xl text-paper-300' />
          <h2 className='mt-4 font-serif text-xl font-semibold text-ink-900'>No orders yet</h2>
          <p className='mt-1 text-sm text-ink-500'>
            Once you place an order, you’ll see live status updates here.
          </p>
          <Link to='/' className='btn-primary mt-6'>
            Browse Books
          </Link>
        </div>
      ) : (
        <div className='mt-8 space-y-5'>
          {orders.map((order) => (
            <article key={order._id} className='card-surface overflow-hidden'>
              <div className='flex flex-wrap items-center justify-between gap-4 border-b border-paper-200 bg-paper-100 px-5 py-3.5 text-xs'>
                <div className='flex flex-wrap gap-6'>
                  <div>
                    <p className='uppercase tracking-wider text-ink-400'>Order #</p>
                    <p className='font-mono font-semibold text-ink-900'>{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className='uppercase tracking-wider text-ink-400'>Placed</p>
                    <p className='font-medium text-ink-800'>{formatDate(order.createdAt)}</p>
                  </div>
                  <div>
                    <p className='uppercase tracking-wider text-ink-400'>Total</p>
                    <p className='font-bold text-ink-900'>{formatCurrency(order.total)}</p>
                  </div>
                </div>
                <div className='flex items-center gap-3'>
                  {['pending', 'processing'].includes(order.status) && (
                    <button
                      type='button'
                      disabled={cancellingId === order._id}
                      onClick={() => handleCancelOrder(order)}
                      className='inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50'
                    >
                      <FiXCircle />
                      {cancellingId === order._id ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}
                  <span
                    className={`badge capitalize ${
                      ORDER_STATUS_STYLES[order.status] || 'bg-paper-200 text-ink-700'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <div className='divide-y divide-paper-200 p-5'>
                {order.items.map((item, idx) => (
                  <div key={`${item.book}-${idx}`} className='flex items-center gap-4 py-3 first:pt-0 last:pb-0'>
                    <BookCover
                      title={item.title}
                      author={item.author}
                      coverImage={item.coverImage}
                      accentColor={item.accentColor}
                      size='xs'
                    />
                    <div className='min-w-0 flex-1'>
                      <Link
                        to={`/books/${item.book}`}
                        className='font-serif text-base font-semibold text-ink-900 hover:text-forest-700'
                      >
                        {item.title}
                      </Link>
                      <p className='text-xs text-ink-500'>
                        {item.author} · Qty {item.quantity} × {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className='font-semibold text-ink-900'>
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
