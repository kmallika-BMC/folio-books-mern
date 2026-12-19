import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiShoppingBag, FiArrowRight, FiHeart } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import BookCover from '../common/BookCover';
import StarRating from '../common/StarRating';
import { formatCurrency } from '../../utils/format';

const BookModal = ({ book, onClose, onAddToCart, onToggleWishlist, wishlisted }) => {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!book) return null;
  const outOfStock = book.stock <= 0;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm'
      onClick={onClose}
      role='dialog'
      aria-modal='true'
      aria-label={book.title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className='relative grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-2xl sm:grid-cols-[240px_1fr]'
      >
        <button
          type='button'
          onClick={onClose}
          className='absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-paper-100 text-ink-700 transition hover:bg-paper-200'
          aria-label='Close modal'
        >
          <FiX />
        </button>

        <div className='flex items-center justify-center bg-paper-100 p-6'>
          <div className='w-44'>
            <BookCover
              title={book.title}
              author={book.author}
              genre={book.genre}
              coverImage={book.coverImage}
              accentColor={book.accentColor}
              publishYear={book.publishYear}
            />
          </div>
        </div>

        <div className='flex flex-col p-6 sm:p-7'>
          <div className='flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-forest-700'>
            <span>{book.genre}</span>
            <span className='text-paper-300'>•</span>
            <span className='text-ink-500'>{book.publishYear}</span>
          </div>

          <h2 className='mt-2 pr-8 font-serif text-2xl font-bold leading-tight text-ink-900'>
            {book.title}
          </h2>
          <p className='mt-1 text-sm text-ink-500'>by {book.author}</p>

          <div className='mt-3 flex items-center gap-3'>
            <StarRating value={book.rating} count={book.numReviews} size='md' />
          </div>

          <p className='mt-4 text-sm leading-relaxed text-ink-700 line-clamp-5'>
            {book.description ||
              'A thoughtfully curated edition available through Folio Books.'}
          </p>

          <div className='mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-500'>
            {book.pages && <span>{book.pages} pages</span>}
            {book.publisher && <span>{book.publisher}</span>}
            {book.isbn && <span>ISBN {book.isbn}</span>}
          </div>

          <div className='mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-paper-200 pt-5'>
            <div>
              <p className='text-2xl font-bold text-ink-900'>{formatCurrency(book.price)}</p>
              <p className={`text-xs font-medium ${outOfStock ? 'text-red-600' : 'text-emerald-700'}`}>
                {outOfStock ? 'Out of stock' : `${book.stock} in stock`}
              </p>
            </div>

            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={() => onToggleWishlist?.(book)}
                className='btn-secondary !px-3'
                aria-label='Toggle wishlist'
              >
                {wishlisted ? <FaHeart className='text-red-500' /> : <FiHeart />}
              </button>
              <button
                type='button'
                disabled={outOfStock}
                onClick={() => {
                  onAddToCart?.(book);
                  onClose();
                }}
                className='btn-primary'
              >
                <FiShoppingBag />
                Add to bag
              </button>
            </div>
          </div>

          <Link
            to={`/books/${book._id}`}
            onClick={onClose}
            className='mt-3 inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline'
          >
            View full details &amp; reviews <FiArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookModal;
