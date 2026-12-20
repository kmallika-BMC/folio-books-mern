import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  FiBook,
  FiDollarSign,
  FiShoppingBag,
  FiAlertTriangle,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiUsers,
} from 'react-icons/fi';
import { adminApi, booksApi, ordersApi, getErrorMessage } from '../services/api';
import Spinner from '../components/common/Spinner';
import BookCover from '../components/common/BookCover';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../utils/format';

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const AdminDashboard = () => {
  const { enqueueSnackbar } = useSnackbar();

  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bookSearch, setBookSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, booksRes, ordersRes] = await Promise.all([
        adminApi.dashboard(),
        booksApi.list({ limit: 100, sort: 'newest' }),
        ordersApi.listAll(),
      ]);
      setDashboard(dashRes.data.data);
      setBooks(booksRes.data.data || []);
      setOrders(ordersRes.data.data || []);
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleDeleteBook = async (book) => {
    if (!window.confirm(`Delete "${book.title}"? This also removes its reviews.`)) return;
    setDeletingId(book._id);
    try {
      await booksApi.remove(book._id);
      enqueueSnackbar(`Deleted "${book.title}"`, { variant: 'success' });
      await loadAll();
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await ordersApi.updateStatus(orderId, nextStatus);
      enqueueSnackbar(`Order updated to ${nextStatus}`, { variant: 'success' });
      await loadAll();
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    }
  };

  if (loading && !dashboard) return <Spinner fullScreen label='Loading admin console...' />;

  const metrics = dashboard?.metrics || {};
  const filteredBooks = books.filter((b) => {
    const q = bookSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.genre.toLowerCase().includes(q) ||
      (b.isbn || '').toLowerCase().includes(q)
    );
  });

  const maxGenreCount = Math.max(
    1,
    ...(dashboard?.genreDistribution || []).map((g) => g.count)
  );

  return (
    <div className='mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8'>
      {/* Header */}
      <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.2em] text-forest-700'>
            Store Management
          </p>
          <h1 className='mt-1 font-serif text-3xl font-bold text-ink-900'>Admin Dashboard</h1>
        </div>
        <Link to='/admin/books/create' className='btn-primary'>
          <FiPlus /> Add New Book
        </Link>
      </div>

      {/* Tabs */}
      <div className='mt-6 flex gap-2 border-b border-paper-200'>
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'books', label: `Inventory (${books.length})` },
          { id: 'orders', label: `Orders (${orders.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type='button'
            onClick={() => setTab(item.id)}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === item.id
                ? 'border-forest-700 text-forest-800'
                : 'border-transparent text-ink-500 hover:text-ink-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className='mt-8 space-y-8'>
          <div className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4'>
            <div className='card-surface p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-medium uppercase tracking-wider text-ink-500'>
                  Total Revenue
                </p>
                <span className='rounded-lg bg-emerald-50 p-2 text-emerald-700'>
                  <FiDollarSign />
                </span>
              </div>
              <p className='mt-3 font-serif text-3xl font-bold text-ink-900'>
                {formatCurrency(metrics.totalRevenue)}
              </p>
              <p className='mt-1 text-xs text-ink-500'>
                Avg. order {formatCurrency(metrics.avgOrderValue)}
              </p>
            </div>

            <div className='card-surface p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-medium uppercase tracking-wider text-ink-500'>
                  Active Orders
                </p>
                <span className='rounded-lg bg-sky-50 p-2 text-sky-700'>
                  <FiShoppingBag />
                </span>
              </div>
              <p className='mt-3 font-serif text-3xl font-bold text-ink-900'>
                {metrics.totalOrders || 0}
              </p>
              <p className='mt-1 text-xs text-ink-500'>
                {dashboard?.ordersByStatus?.delivered || 0} delivered
              </p>
            </div>

            <div className='card-surface p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-medium uppercase tracking-wider text-ink-500'>
                  Catalog Titles
                </p>
                <span className='rounded-lg bg-forest-50 p-2 text-forest-700'>
                  <FiBook />
                </span>
              </div>
              <p className='mt-3 font-serif text-3xl font-bold text-ink-900'>
                {metrics.totalBooks || 0}
              </p>
              <p className='mt-1 text-xs text-ink-500'>
                Value {formatCurrency(metrics.inventoryValue)}
              </p>
            </div>

            <div className='card-surface p-5'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-medium uppercase tracking-wider text-ink-500'>
                  Stock Alerts
                </p>
                <span className='rounded-lg bg-amber-50 p-2 text-amber-700'>
                  <FiAlertTriangle />
                </span>
              </div>
              <p className='mt-3 font-serif text-3xl font-bold text-ink-900'>
                {(metrics.lowStockBooks || 0) + (metrics.outOfStockBooks || 0)}
              </p>
              <p className='mt-1 text-xs text-ink-500'>
                {metrics.outOfStockBooks || 0} sold out · {metrics.lowStockBooks || 0} low stock
              </p>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            {/* Genre Breakdown */}
            <div className='card-surface p-6'>
              <div className='flex items-center justify-between'>
                <h2 className='font-serif text-xl font-semibold text-ink-900'>Top Genres</h2>
                <span className='inline-flex items-center gap-1 text-xs text-ink-500'>
                  <FiUsers /> {metrics.totalUsers || 0} customers
                </span>
              </div>
              <div className='mt-5 space-y-4'>
                {(dashboard?.genreDistribution || []).map((g) => (
                  <div key={g._id}>
                    <div className='flex justify-between text-xs'>
                      <span className='font-medium text-ink-800'>{g._id}</span>
                      <span className='text-ink-500'>
                        {g.count} title{g.count > 1 ? 's' : ''} · {g.stock} units
                      </span>
                    </div>
                    <div className='mt-1.5 h-2 w-full overflow-hidden rounded-full bg-paper-200'>
                      <div
                        className='h-full rounded-full bg-forest-700'
                        style={{ width: `${(g.count / maxGenreCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Orders */}
            <div className='card-surface p-6'>
              <div className='flex items-center justify-between'>
                <h2 className='font-serif text-xl font-semibold text-ink-900'>Recent Orders</h2>
                <button
                  type='button'
                  onClick={() => setTab('orders')}
                  className='text-xs font-semibold text-forest-700 hover:underline'
                >
                  View all
                </button>
              </div>
              <div className='mt-4 divide-y divide-paper-200'>
                {(dashboard?.recentOrders || []).length === 0 ? (
                  <p className='py-6 text-center text-sm text-ink-500'>No orders placed yet.</p>
                ) : (
                  dashboard.recentOrders.map((order) => (
                    <div key={order._id} className='flex items-center justify-between py-3 text-sm'>
                      <div>
                        <p className='font-mono text-xs font-semibold text-ink-900'>
                          {order.orderNumber}
                        </p>
                        <p className='text-xs text-ink-500'>
                          {order.user?.name || 'Customer'} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className='flex items-center gap-3'>
                        <span
                          className={`badge capitalize ${ORDER_STATUS_STYLES[order.status] || ''}`}
                        >
                          {order.status}
                        </span>
                        <span className='font-semibold text-ink-900'>
                          {formatCurrency(order.total)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Monthly Sales & Best-Selling Books */}
          <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
            {/* Monthly Sales Chart */}
            <div className='card-surface p-6'>
              <h2 className='font-serif text-xl font-semibold text-ink-900'>Monthly Sales</h2>
              <p className='mt-0.5 text-xs text-ink-500'>
                Revenue trend from non-cancelled orders (MongoDB aggregation)
              </p>
              {(dashboard?.monthlySales || []).length === 0 ? (
                <p className='py-10 text-center text-sm text-ink-500'>No sales data yet.</p>
              ) : (
                (() => {
                  const MONTH_NAMES = [
                    '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
                  ];
                  const sales = dashboard.monthlySales;
                  const maxRev = Math.max(1, ...sales.map((m) => m.revenue));
                  return (
                    <div className='mt-6 flex h-48 items-end gap-4 border-b border-paper-200 pb-2'>
                      {sales.map((m) => {
                        const heightPct = Math.max(8, Math.round((m.revenue / maxRev) * 100));
                        return (
                          <div
                            key={`${m.year}-${m.month}`}
                            className='flex flex-1 flex-col items-center justify-end gap-1.5 h-full'
                          >
                            <span className='text-[11px] font-semibold text-ink-800'>
                              {formatCurrency(m.revenue)}
                            </span>
                            <div
                              className='w-full max-w-[56px] rounded-t-lg bg-forest-700 transition-all duration-500 hover:bg-forest-600'
                              style={{ height: `${heightPct}%` }}
                              title={`${m.orders} order(s) · ${formatCurrency(m.revenue)}`}
                            />
                            <span className='text-[11px] font-medium text-ink-500'>
                              {MONTH_NAMES[m.month]} {String(m.year).slice(-2)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()
              )}
            </div>

            {/* Best-Selling Books */}
            <div className='card-surface p-6'>
              <h2 className='font-serif text-xl font-semibold text-ink-900'>Best-Selling Books</h2>
              <p className='mt-0.5 text-xs text-ink-500'>
                Ranked by units sold across non-cancelled orders
              </p>
              {(dashboard?.bestSellingBooks || []).length === 0 ? (
                <p className='py-10 text-center text-sm text-ink-500'>No sales recorded yet.</p>
              ) : (
                <div className='mt-4 divide-y divide-paper-200'>
                  {dashboard.bestSellingBooks.map((item, idx) => (
                    <div key={item._id} className='flex items-center justify-between gap-4 py-3'>
                      <div className='flex min-w-0 items-center gap-3'>
                        <span className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-50 text-xs font-bold text-forest-800'>
                          {idx + 1}
                        </span>
                        <div className='min-w-0'>
                          <Link
                            to={`/books/${item._id}`}
                            className='block truncate font-serif text-sm font-semibold text-ink-900 hover:text-forest-700'
                          >
                            {item.title}
                          </Link>
                          <p className='truncate text-xs text-ink-500'>{item.author}</p>
                        </div>
                      </div>
                      <div className='shrink-0 text-right'>
                        <p className='text-sm font-semibold text-ink-900'>
                          {formatCurrency(item.revenue)}
                        </p>
                        <p className='text-xs text-ink-500'>
                          {item.unitsSold} unit{item.unitsSold === 1 ? '' : 's'} sold
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inventory Tab */}
      {tab === 'books' && (
        <div className='mt-6 space-y-5'>
          <div className='relative max-w-md'>
            <FiSearch className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400' />
            <input
              type='search'
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder='Filter inventory by title, author, genre, or ISBN...'
              className='input-field !pl-10'
            />
          </div>

          <div className='card-surface overflow-hidden'>
            <div className='overflow-x-auto'>
              <table className='w-full min-w-[740px] text-left text-sm'>
                <thead>
                  <tr className='border-b border-paper-200 bg-paper-100 text-xs font-semibold uppercase tracking-wider text-ink-500'>
                    <th className='px-4 py-3'>Book</th>
                    <th className='px-4 py-3'>Genre</th>
                    <th className='px-4 py-3'>Year</th>
                    <th className='px-4 py-3'>Price</th>
                    <th className='px-4 py-3'>Stock</th>
                    <th className='px-4 py-3 text-right'>Actions</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-paper-200'>
                  {filteredBooks.map((book) => (
                    <tr key={book._id} className='hover:bg-paper-50'>
                      <td className='px-4 py-3'>
                        <div className='flex items-center gap-3'>
                          <BookCover
                            title={book.title}
                            author={book.author}
                            coverImage={book.coverImage}
                            accentColor={book.accentColor}
                            size='xs'
                          />
                          <div>
                            <Link
                              to={`/books/${book._id}`}
                              className='font-serif font-semibold text-ink-900 hover:text-forest-700'
                            >
                              {book.title}
                            </Link>
                            <p className='text-xs text-ink-500'>{book.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className='px-4 py-3'>
                        <span className='badge bg-paper-100 text-ink-700'>{book.genre}</span>
                      </td>
                      <td className='px-4 py-3 text-ink-600'>{book.publishYear}</td>
                      <td className='px-4 py-3 font-semibold text-ink-900'>
                        {formatCurrency(book.price)}
                      </td>
                      <td className='px-4 py-3'>
                        {book.stock === 0 ? (
                          <span className='badge bg-red-50 text-red-700'>Out of stock</span>
                        ) : book.stock <= 5 ? (
                          <span className='badge bg-amber-50 text-amber-800'>
                            Low ({book.stock})
                          </span>
                        ) : (
                          <span className='badge bg-emerald-50 text-emerald-700'>
                            {book.stock} units
                          </span>
                        )}
                      </td>
                      <td className='px-4 py-3'>
                        <div className='flex items-center justify-end gap-2'>
                          <Link
                            to={`/admin/books/edit/${book._id}`}
                            className='rounded-lg border border-paper-300 p-2 text-ink-700 hover:bg-paper-100'
                            aria-label={`Edit ${book.title}`}
                          >
                            <FiEdit2 className='text-sm' />
                          </Link>
                          <button
                            type='button'
                            disabled={deletingId === book._id}
                            onClick={() => handleDeleteBook(book)}
                            className='rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50'
                            aria-label={`Delete ${book.title}`}
                          >
                            <FiTrash2 className='text-sm' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className='card-surface mt-6 overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[760px] text-left text-sm'>
              <thead>
                <tr className='border-b border-paper-200 bg-paper-100 text-xs font-semibold uppercase tracking-wider text-ink-500'>
                  <th className='px-4 py-3'>Order #</th>
                  <th className='px-4 py-3'>Customer</th>
                  <th className='px-4 py-3'>Items</th>
                  <th className='px-4 py-3'>Date</th>
                  <th className='px-4 py-3'>Total</th>
                  <th className='px-4 py-3'>Status</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-paper-200'>
                {orders.map((order) => (
                  <tr key={order._id} className='hover:bg-paper-50'>
                    <td className='px-4 py-3 font-mono text-xs font-semibold text-ink-900'>
                      {order.orderNumber}
                    </td>
                    <td className='px-4 py-3'>
                      <p className='font-medium text-ink-900'>{order.user?.name || 'Guest'}</p>
                      <p className='text-xs text-ink-500'>{order.user?.email}</p>
                    </td>
                    <td className='px-4 py-3 text-ink-700'>
                      {order.items.reduce((s, i) => s + i.quantity, 0)} book(s)
                    </td>
                    <td className='px-4 py-3 text-xs text-ink-600'>
                      {formatDate(order.createdAt)}
                    </td>
                    <td className='px-4 py-3 font-semibold text-ink-900'>
                      {formatCurrency(order.total)}
                    </td>
                    <td className='px-4 py-3'>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className={`rounded-lg border border-paper-300 px-2.5 py-1.5 text-xs font-semibold capitalize focus:border-forest-600 focus:outline-none ${
                          ORDER_STATUS_STYLES[order.status] || ''
                        }`}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s} className='bg-white text-ink-900'>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
