import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  FiArrowLeft,
  FiShoppingBag,
  FiHeart,
  FiMinus,
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiCheckCircle,
} from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { booksApi, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import BookCover from '../components/common/BookCover';
import BookCard from '../components/books/BookCard';
import StarRating from '../components/common/StarRating';
import Spinner from '../components/common/Spinner';
import { formatCurrency, formatDate } from '../utils/format';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user, isAuthenticated, isAdmin, isWishlisted, toggleWishlist } = useAuth();
  const { addItem } = useCart();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);

  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadBook = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await booksApi.get(id);
      const current = data.data;
      setBook(current);
      setReviews(data.reviews || []);

      // Fetch up to 4 related titles (same genre first, topped up with top-rated books)
      try {
        const sameGenreRes = await booksApi.list({ genre: current.genre, limit: 6 });
        let picks = (sameGenreRes.data.data || []).filter((b) => b._id !== current._id);
        if (picks.length < 4) {
          const fallbackRes = await booksApi.list({ sort: 'rating', limit: 8 });
          const seen = new Set([current._id, ...picks.map((b) => b._id)]);
          for (const candidate of fallbackRes.data.data || []) {
            if (!seen.has(candidate._id)) {
              picks.push(candidate);
              seen.add(candidate._id);
            }
            if (picks.length >= 4) break;
          }
        }
        setRelated(picks.slice(0, 4));
      } catch {
        setRelated([]);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Book could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBook();
    window.scrollTo({ top: 0 });
  }, [loadBook]);

  const handleAddToCart = () => {
    if (!book) return;
    if (addItem(book, qty)) {
      enqueueSnackbar(`Added ${qty} × "${book.title}" to bag`, { variant: 'success' });
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      enqueueSnackbar('Please sign in to manage your wishlist', { variant: 'info' });
      navigate('/login');
      return;
    }
    try {
      const active = await toggleWishlist(book._id);
      enqueueSnackbar(active ? 'Saved to wishlist' : 'Removed from wishlist', {
        variant: 'success',
      });
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await booksApi.addReview(book._id, {
        rating,
        title: reviewTitle,
        comment,
      });
      enqueueSnackbar('Review published. Thank you!', { variant: 'success' });
      setReviewTitle('');
      setComment('');
      await loadBook();
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await booksApi.deleteReview(book._id, reviewId);
      enqueueSnackbar('Review deleted', { variant: 'success' });
      await loadBook();
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    }
  };

  if (loading) return <Spinner fullScreen label='Opening edition...' />;

  if (error || !book) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-20 text-center'>
        <h1 className='font-serif text-3xl font-bold text-ink-900'>Book not found</h1>
        <p className='mt-2 text-sm text-ink-500'>{error || 'This title is no longer listed.'}</p>
        <Link to='/' className='btn-primary mt-6'>
          Back to Catalog
        </Link>
      </div>
    );
  }

  const outOfStock = book.stock <= 0;
  const wishlisted = isWishlisted(book._id);

  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8'>
      <div className='flex items-center justify-between'>
        <Link
          to='/'
          className='inline-flex items-center gap-2 text-sm font-medium text-ink-600 transition hover:text-forest-700'
        >
          <FiArrowLeft /> Back to catalog
        </Link>
        {isAdmin && (
          <Link to={`/admin/books/edit/${book._id}`} className='btn-secondary !py-2'>
            <FiEdit2 /> Edit Book
          </Link>
        )}
      </div>

      {/* Main Details */}
      <div className='mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[360px_1fr]'>
        <div className='flex items-start justify-center rounded-2xl border border-paper-200 bg-paper-100 p-8 lg:sticky lg:top-24'>
          <BookCover
            title={book.title}
            author={book.author}
            genre={book.genre}
            coverImage={book.coverImage}
            accentColor={book.accentColor}
            publishYear={book.publishYear}
            size='lg'
          />
        </div>

        <div>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='badge bg-forest-50 text-forest-800'>{book.genre}</span>
            {book.featured && (
              <span className='badge bg-amber-50 text-amber-800 ring-1 ring-amber-200'>
                Staff Pick
              </span>
            )}
          </div>

          <h1 className='mt-3 font-serif text-4xl font-bold leading-tight text-ink-900 sm:text-5xl'>
            {book.title}
          </h1>
          <p className='mt-2 text-lg text-ink-600'>
            by <span className='font-medium text-ink-900'>{book.author}</span>
          </p>

          <div className='mt-4 flex items-center gap-4'>
            <StarRating value={book.rating} count={book.numReviews} size='md' />
            <a href='#reviews' className='text-xs font-medium text-forest-700 hover:underline'>
              {reviews.length === 0 ? 'Be the first to review' : `Read ${reviews.length} review${reviews.length > 1 ? 's' : ''}`}
            </a>
          </div>

          <div className='mt-6 flex items-baseline gap-4 border-y border-paper-200 py-5'>
            <span className='text-3xl font-bold text-ink-900'>{formatCurrency(book.price)}</span>
            {outOfStock ? (
              <span className='badge bg-red-50 text-red-700'>Out of stock</span>
            ) : (
              <span className='inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700'>
                <FiCheckCircle />
                {book.stock <= 5
                  ? `Only ${book.stock} left in stock — order soon`
                  : `In stock (${book.stock} available)`}
              </span>
            )}
          </div>

          {/* Purchase controls */}
          <div className='mt-6 flex flex-wrap items-center gap-3'>
            <div className='inline-flex items-center rounded-lg border border-paper-300 bg-white'>
              <button
                type='button'
                disabled={qty <= 1 || outOfStock}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className='p-3 text-ink-700 hover:bg-paper-100 disabled:opacity-40'
                aria-label='Decrease quantity'
              >
                <FiMinus />
              </button>
              <span className='min-w-[40px] text-center text-sm font-semibold'>{qty}</span>
              <button
                type='button'
                disabled={qty >= book.stock || outOfStock}
                onClick={() => setQty((q) => Math.min(book.stock, q + 1))}
                className='p-3 text-ink-700 hover:bg-paper-100 disabled:opacity-40'
                aria-label='Increase quantity'
              >
                <FiPlus />
              </button>
            </div>

            <button
              type='button'
              disabled={outOfStock}
              onClick={handleAddToCart}
              className='btn-primary flex-1 !py-3 sm:flex-none sm:px-8'
            >
              <FiShoppingBag />
              {outOfStock ? 'Currently Unavailable' : 'Add to Bag'}
            </button>

            <button
              type='button'
              onClick={handleWishlist}
              className='btn-secondary !py-3'
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              {wishlisted ? <FaHeart className='text-red-500' /> : <FiHeart />}
              <span className='hidden sm:inline'>{wishlisted ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          {/* Synopsis */}
          <div className='mt-8'>
            <h2 className='font-serif text-xl font-semibold text-ink-900'>About this book</h2>
            <p className='mt-3 text-sm leading-7 text-ink-700'>
              {book.description || 'No description provided for this edition yet.'}
            </p>
          </div>

          {/* Edition metadata */}
          <div className='mt-8 grid grid-cols-2 gap-4 rounded-xl border border-paper-200 bg-paper-50 p-5 sm:grid-cols-3'>
            <div>
              <p className='text-xs uppercase tracking-wider text-ink-400'>Publisher</p>
              <p className='mt-1 text-sm font-medium text-ink-900'>{book.publisher || 'Folio Press'}</p>
            </div>
            <div>
              <p className='text-xs uppercase tracking-wider text-ink-400'>Publish Year</p>
              <p className='mt-1 text-sm font-medium text-ink-900'>{book.publishYear}</p>
            </div>
            <div>
              <p className='text-xs uppercase tracking-wider text-ink-400'>Pages</p>
              <p className='mt-1 text-sm font-medium text-ink-900'>{book.pages || '—'}</p>
            </div>
            <div>
              <p className='text-xs uppercase tracking-wider text-ink-400'>Language</p>
              <p className='mt-1 text-sm font-medium text-ink-900'>{book.language || 'English'}</p>
            </div>
            <div className='col-span-2'>
              <p className='text-xs uppercase tracking-wider text-ink-400'>ISBN</p>
              <p className='mt-1 font-mono text-sm font-medium text-ink-900'>{book.isbn || '—'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section id='reviews' className='mt-16 border-t border-paper-200 pt-12'>
        <div className='grid grid-cols-1 gap-10 lg:grid-cols-[380px_1fr]'>
          <div className='card-surface h-fit p-6'>
            <h2 className='font-serif text-2xl font-bold text-ink-900'>Reader Reviews</h2>
            <div className='mt-4 flex items-center gap-3'>
              <span className='font-serif text-4xl font-bold text-ink-900'>
                {book.rating > 0 ? book.rating.toFixed(1) : '—'}
              </span>
              <div>
                <StarRating value={book.rating} showValue={false} size='md' />
                <p className='mt-0.5 text-xs text-ink-500'>
                  Based on {book.numReviews} review{book.numReviews === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            {isAuthenticated ? (
              <form onSubmit={handleSubmitReview} className='mt-6 space-y-4 border-t border-paper-200 pt-6'>
                <h3 className='text-sm font-semibold text-ink-900'>Write or update your review</h3>
                <div>
                  <label className='mb-1.5 block text-xs font-medium text-ink-600'>Your rating</label>
                  <StarRating
                    value={rating}
                    showValue={false}
                    size='lg'
                    interactive
                    onChange={setRating}
                  />
                </div>
                <div>
                  <label className='mb-1 block text-xs font-medium text-ink-600'>Headline</label>
                  <input
                    type='text'
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder='Sum up your thoughts'
                    className='input-field'
                    maxLength={120}
                  />
                </div>
                <div>
                  <label className='mb-1 block text-xs font-medium text-ink-600'>Review</label>
                  <textarea
                    rows={4}
                    required
                    minLength={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder='What stood out about this book?'
                    className='input-field'
                    maxLength={1000}
                  />
                </div>
                <button type='submit' disabled={submitting} className='btn-primary w-full'>
                  {submitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </form>
            ) : (
              <div className='mt-6 rounded-xl bg-paper-100 p-4 text-sm text-ink-600'>
                <Link to='/login' className='font-semibold text-forest-700 underline'>
                  Sign in
                </Link>{' '}
                to share your rating and review with fellow readers.
              </div>
            )}
          </div>

          <div className='space-y-4'>
            {reviews.length === 0 ? (
              <div className='card-surface p-10 text-center text-sm text-ink-500'>
                No reader reviews yet. Be the first to share what you thought!
              </div>
            ) : (
              reviews.map((review) => {
                const canDelete = isAdmin || (user && review.user === user._id);
                return (
                  <article key={review._id} className='card-surface p-5'>
                    <div className='flex items-start justify-between gap-4'>
                      <div>
                        <div className='flex items-center gap-2.5'>
                          <span className='flex h-8 w-8 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-800'>
                            {review.userName?.charAt(0)?.toUpperCase() || 'R'}
                          </span>
                          <div>
                            <p className='text-sm font-semibold text-ink-900'>{review.userName}</p>
                            <p className='text-xs text-ink-400'>{formatDate(review.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                      <div className='flex items-center gap-2'>
                        <StarRating value={review.rating} showValue={false} />
                        {canDelete && (
                          <button
                            type='button'
                            onClick={() => handleDeleteReview(review._id)}
                            className='rounded p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600'
                            aria-label='Delete review'
                          >
                            <FiTrash2 className='text-sm' />
                          </button>
                        )}
                      </div>
                    </div>
                    {review.title && (
                      <h4 className='mt-3 font-serif text-base font-semibold text-ink-900'>
                        {review.title}
                      </h4>
                    )}
                    <p className='mt-1.5 text-sm leading-relaxed text-ink-700'>{review.comment}</p>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Related Books */}
      {related.length > 0 && (
        <section className='mt-16 border-t border-paper-200 pt-12'>
          <div className='flex items-end justify-between gap-4'>
            <div>
              <h2 className='font-serif text-3xl font-bold text-ink-900'>Readers Also Liked</h2>
              <p className='mt-1 text-sm text-ink-500'>
                Handpicked companions in {book.genre} and top-rated shelves.
              </p>
            </div>
            <Link to='/' className='text-sm font-semibold text-forest-700 hover:underline'>
              Browse all
            </Link>
          </div>
          <div className='mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
            {related.map((item) => (
              <BookCard
                key={item._id}
                book={item}
                wishlisted={isWishlisted(item._id)}
                onAddToCart={(b) => {
                  if (addItem(b, 1)) {
                    enqueueSnackbar(`Added "${b.title}" to your bag`, { variant: 'success' });
                  }
                }}
                onToggleWishlist={async (b) => {
                  if (!isAuthenticated) {
                    enqueueSnackbar('Please sign in to save books to your wishlist', {
                      variant: 'info',
                    });
                    navigate('/login');
                    return;
                  }
                  try {
                    const active = await toggleWishlist(b._id);
                    enqueueSnackbar(active ? 'Saved to wishlist' : 'Removed from wishlist', {
                      variant: 'success',
                    });
                  } catch (err) {
                    enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
                  }
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default BookDetails;
