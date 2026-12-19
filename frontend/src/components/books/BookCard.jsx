import { Link } from 'react-router-dom';
import { FiShoppingBag, FiEye, FiHeart } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import BookCover from '../common/BookCover';
import StarRating from '../common/StarRating';
import { formatCurrency } from '../../utils/format';

const BookCard = ({ book, onQuickView, onAddToCart, onToggleWishlist, wishlisted }) => {
  const outOfStock = book.stock <= 0;

  return (
    <article className='group card-surface flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-lg'>
      {/* Cover area */}
      <div className='relative bg-paper-100 p-5 pb-4'>
        <Link to={`/books/${book._id}`} className='mx-auto block max-w-[180px]'>
          <BookCover
            title={book.title}
            author={book.author}
            genre={book.genre}
            coverImage={book.coverImage}
            accentColor={book.accentColor}
            publishYear={book.publishYear}
          />
        </Link>

        {/* Badges */}
        <div className='absolute left-3 top-3 flex flex-col gap-1.5'>
          {book.featured && (
            <span className='badge bg-forest-800 text-paper-50 shadow-sm'>Staff Pick</span>
          )}
          {outOfStock ? (
            <span className='badge bg-red-600 text-white shadow-sm'>Sold Out</span>
          ) : book.stock <= 5 ? (
            <span className='badge bg-amber-100 text-amber-900 ring-1 ring-amber-300'>
              Only {book.stock} left
            </span>
          ) : null}
        </div>

        {/* Floating quick actions */}
        <div className='absolute right-3 top-3 flex flex-col gap-1.5'>
          <button
            type='button'
            onClick={() => onToggleWishlist?.(book)}
            className='flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-ink-700 shadow-sm transition hover:scale-105 hover:text-red-500'
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {wishlisted ? <FaHeart className='text-red-500 text-sm' /> : <FiHeart className='text-sm' />}
          </button>
          {onQuickView && (
            <button
              type='button'
              onClick={() => onQuickView(book)}
              className='flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-ink-700 shadow-sm opacity-90 transition hover:scale-105 hover:text-forest-700'
              aria-label='Quick preview'
            >
              <FiEye className='text-sm' />
            </button>
          )}
        </div>
      </div>

      {/* Info */}
      <div className='flex flex-1 flex-col p-4'>
        <div className='flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-forest-700'>
          <span className='truncate'>{book.genre}</span>
          <span className='text-ink-400'>{book.publishYear}</span>
        </div>

        <Link
          to={`/books/${book._id}`}
          className='mt-1.5 font-serif text-lg font-semibold leading-snug text-ink-900 transition hover:text-forest-700 line-clamp-2'
        >
          {book.title}
        </Link>
        <p className='mt-0.5 text-sm text-ink-500 line-clamp-1'>{book.author}</p>

        <div className='mt-2.5'>
          <StarRating value={book.rating} count={book.numReviews} />
        </div>

        <div className='mt-auto flex items-center justify-between gap-3 pt-4'>
          <span className='text-lg font-bold text-ink-900'>{formatCurrency(book.price)}</span>
          <button
            type='button'
            disabled={outOfStock}
            onClick={() => onAddToCart?.(book)}
            className='inline-flex items-center gap-1.5 rounded-lg bg-forest-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:bg-paper-300 disabled:text-ink-500'
          >
            <FiShoppingBag className='text-sm' />
            {outOfStock ? 'Unavailable' : 'Add to bag'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default BookCard;
