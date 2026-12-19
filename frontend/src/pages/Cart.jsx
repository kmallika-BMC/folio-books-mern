import { Link } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight, FiTruck } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import BookCover from '../components/common/BookCover';
import { formatCurrency, FREE_SHIPPING_THRESHOLD } from '../utils/format';

const Cart = () => {
  const { items, summary, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-20 text-center'>
        <span className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-paper-200 text-ink-500'>
          <FiShoppingBag className='text-2xl' />
        </span>
        <h1 className='mt-5 font-serif text-3xl font-bold text-ink-900'>Your bag is empty</h1>
        <p className='mt-2 text-sm text-ink-500'>
          Looks like you haven’t added any books yet. Let’s find your next great read.
        </p>
        <Link to='/' className='btn-primary mt-6'>
          Explore Books <FiArrowRight />
        </Link>
      </div>
    );
  }

  const shippingProgress = Math.min(100, (summary.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className='mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8'>
      <div className='flex items-end justify-between'>
        <div>
          <h1 className='font-serif text-3xl font-bold text-ink-900'>Shopping Bag</h1>
          <p className='mt-1 text-sm text-ink-500'>
            {summary.itemCount} item{summary.itemCount === 1 ? '' : 's'} ready for checkout
          </p>
        </div>
        <button
          type='button'
          onClick={clearCart}
          className='text-xs font-medium text-ink-500 hover:text-red-600'
        >
          Clear bag
        </button>
      </div>

      {/* Free shipping bar */}
      <div className='card-surface mt-6 p-4'>
        <div className='flex items-center gap-2 text-sm text-ink-700'>
          <FiTruck className='text-forest-700' />
          {summary.remainingForFreeShipping > 0 ? (
            <span>
              Add <strong className='text-ink-900'>{formatCurrency(summary.remainingForFreeShipping)}</strong>{' '}
              more to unlock <strong>free shipping</strong>.
            </span>
          ) : (
            <span className='font-medium text-forest-800'>
              You’ve unlocked free standard shipping!
            </span>
          )}
        </div>
        <div className='mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper-200'>
          <div
            className='h-full rounded-full bg-forest-600 transition-all duration-500'
            style={{ width: `${shippingProgress}%` }}
          />
        </div>
      </div>

      <div className='mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]'>
        {/* Line items */}
        <div className='space-y-4'>
          {items.map((item) => (
            <div
              key={item.bookId}
              className='card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center'
            >
              <Link to={`/books/${item.bookId}`} className='shrink-0'>
                <BookCover
                  title={item.title}
                  author={item.author}
                  coverImage={item.coverImage}
                  accentColor={item.accentColor}
                  size='sm'
                />
              </Link>

              <div className='min-w-0 flex-1'>
                <p className='text-[11px] font-medium uppercase tracking-wider text-forest-700'>
                  {item.genre}
                </p>
                <Link
                  to={`/books/${item.bookId}`}
                  className='font-serif text-lg font-semibold text-ink-900 hover:text-forest-700'
                >
                  {item.title}
                </Link>
                <p className='text-xs text-ink-500'>{item.author}</p>
                <p className='mt-1 text-sm font-semibold text-ink-900'>
                  {formatCurrency(item.price)}
                </p>
              </div>

              <div className='flex items-center justify-between gap-4 sm:justify-end'>
                <div className='inline-flex items-center rounded-lg border border-paper-300 bg-white'>
                  <button
                    type='button'
                    onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                    className='p-2 text-ink-700 hover:bg-paper-100'
                    aria-label='Decrease quantity'
                  >
                    <FiMinus className='text-xs' />
                  </button>
                  <span className='min-w-[32px] text-center text-sm font-semibold'>
                    {item.quantity}
                  </span>
                  <button
                    type='button'
                    disabled={item.quantity >= (item.stock ?? 50)}
                    onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                    className='p-2 text-ink-700 hover:bg-paper-100 disabled:opacity-40'
                    aria-label='Increase quantity'
                  >
                    <FiPlus className='text-xs' />
                  </button>
                </div>

                <div className='min-w-[74px] text-right font-bold text-ink-900'>
                  {formatCurrency(item.price * item.quantity)}
                </div>

                <button
                  type='button'
                  onClick={() => removeItem(item.bookId)}
                  className='rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600'
                  aria-label='Remove item'
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className='card-surface h-fit p-6 lg:sticky lg:top-24'>
          <h2 className='font-serif text-xl font-bold text-ink-900'>Order Summary</h2>
          <dl className='mt-5 space-y-3 border-b border-paper-200 pb-4 text-sm'>
            <div className='flex justify-between text-ink-600'>
              <dt>Subtotal</dt>
              <dd className='font-medium text-ink-900'>{formatCurrency(summary.subtotal)}</dd>
            </div>
            <div className='flex justify-between text-ink-600'>
              <dt>Shipping</dt>
              <dd className='font-medium text-ink-900'>
                {summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}
              </dd>
            </div>
            <div className='flex justify-between text-ink-600'>
              <dt>Estimated Tax (8%)</dt>
              <dd className='font-medium text-ink-900'>{formatCurrency(summary.tax)}</dd>
            </div>
          </dl>

          <div className='mt-4 flex justify-between text-base font-bold text-ink-900'>
            <span>Total</span>
            <span>{formatCurrency(summary.total)}</span>
          </div>

          <Link to='/checkout' className='btn-primary mt-6 w-full !py-3'>
            Proceed to Checkout <FiArrowRight />
          </Link>
          <Link to='/' className='btn-secondary mt-2.5 w-full'>
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
