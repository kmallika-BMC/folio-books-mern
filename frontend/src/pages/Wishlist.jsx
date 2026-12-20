import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FiHeart } from 'react-icons/fi';
import { authApi, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import BookCard from '../components/books/BookCard';
import Spinner from '../components/common/Spinner';

const Wishlist = () => {
  const { removeFromWishlist } = useAuth();
  const { addItem } = useCart();
  const { enqueueSnackbar } = useSnackbar();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await authApi.wishlist();
        setBooks(data.data || []);
      } catch (err) {
        enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [enqueueSnackbar]);

  const handleRemove = async (book) => {
    try {
      await removeFromWishlist(book._id);
      setBooks((prev) => prev.filter((b) => b._id !== book._id));
      enqueueSnackbar('Removed from wishlist', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    }
  };

  const handleMoveToBag = async (book) => {
    if (book.stock <= 0) {
      enqueueSnackbar(`"${book.title}" is currently out of stock`, { variant: 'warning' });
      return;
    }
    const added = addItem(book, 1);
    if (!added) return;
    try {
      await removeFromWishlist(book._id);
      setBooks((prev) => prev.filter((b) => b._id !== book._id));
      enqueueSnackbar(`Moved "${book.title}" to your bag`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    }
  };

  if (loading) return <Spinner fullScreen label='Loading wishlist...' />;

  return (
    <div className='mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8'>
      <h1 className='font-serif text-3xl font-bold text-ink-900'>Saved Wishlist</h1>
      <p className='mt-1 text-sm text-ink-500'>
        Books you’ve bookmarked for later — move any edition straight to your bag.
      </p>

      {books.length === 0 ? (
        <div className='card-surface mt-8 p-14 text-center'>
          <FiHeart className='mx-auto text-4xl text-paper-300' />
          <h2 className='mt-4 font-serif text-xl font-semibold text-ink-900'>
            Your wishlist is empty
          </h2>
          <p className='mt-1 text-sm text-ink-500'>
            Tap the heart icon on any edition to save it here.
          </p>
          <Link to='/' className='btn-primary mt-6'>
            Discover Books
          </Link>
        </div>
      ) : (
        <div className='mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
          {books.map((book) => (
            <div key={book._id} className='flex flex-col gap-2'>
              <div className='flex-1'>
                <BookCard
                  book={book}
                  wishlisted
                  onToggleWishlist={handleRemove}
                  onAddToCart={(b) => {
                    if (addItem(b, 1)) {
                      enqueueSnackbar(`Added "${b.title}" to your bag`, { variant: 'success' });
                    }
                  }}
                />
              </div>
              <button
                type='button'
                disabled={book.stock <= 0}
                onClick={() => handleMoveToBag(book)}
                className='btn-secondary !py-2 text-xs'
              >
                {book.stock <= 0 ? 'Out of stock' : 'Move to Bag'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
