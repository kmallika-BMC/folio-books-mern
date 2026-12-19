import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  FiSearch,
  FiGrid,
  FiList,
  FiX,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiBookOpen,
} from 'react-icons/fi';
import { booksApi, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import BookCard from '../components/books/BookCard';
import BooksTable from '../components/books/BooksTable';
import BookModal from '../components/books/BookModal';
import BookCover from '../components/common/BookCover';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/format';

const Home = () => {
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const { isAuthenticated, isWishlisted, toggleWishlist } = useAuth();
  const { addItem } = useCart();

  const [books, setBooks] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [viewMode, setViewMode] = useState('card');
  const [quickViewBook, setQuickViewBook] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinPrice(minPriceInput.trim());
      setMaxPrice(maxPriceInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [minPriceInput, maxPriceInput]);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [genreRes, featRes] = await Promise.all([
          booksApi.genres(),
          booksApi.list({ featured: true, limit: 4, sort: 'rating' }),
        ]);
        setGenres((genreRes.data.data || []).filter((g) => g.count > 0));
        setFeatured(featRes.data.data || []);
      } catch {
        // Non-fatal metadata load
      }
    };
    loadMeta();
  }, []);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await booksApi.list({
        q: query || undefined,
        genre: selectedGenre !== 'all' ? selectedGenre : undefined,
        minPrice: minPrice !== '' ? minPrice : undefined,
        maxPrice: maxPrice !== '' ? maxPrice : undefined,
        sort,
        inStock: inStockOnly ? 'true' : undefined,
        page,
        limit: 8,
      });
      setBooks(data.data || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load books right now.'));
    } finally {
      setLoading(false);
    }
  }, [query, selectedGenre, minPrice, maxPrice, sort, inStockOnly, page]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleAddToCart = (book) => {
    const added = addItem(book, 1);
    if (added) {
      enqueueSnackbar(`Added "${book.title}" to your bag`, { variant: 'success' });
    }
  };

  const handleToggleWishlist = async (book) => {
    if (!isAuthenticated) {
      enqueueSnackbar('Please sign in to save books to your wishlist', { variant: 'info' });
      navigate('/login');
      return;
    }
    try {
      const wishlisted = await toggleWishlist(book._id);
      enqueueSnackbar(
        wishlisted ? `Saved "${book.title}" to wishlist` : `Removed from wishlist`,
        { variant: 'success' }
      );
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setQuery('');
    setSelectedGenre('all');
    setMinPriceInput('');
    setMaxPriceInput('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSort('newest');
    setPage(1);
  };

  const hasActiveFilters =
    query || selectedGenre !== 'all' || inStockOnly || minPrice !== '' || maxPrice !== '';

  return (
    <div>
      {/* Editorial Hero */}
      <section className='relative overflow-hidden border-b border-paper-200 bg-paper-100'>
        <div
          className='pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-40 blur-3xl'
          style={{ background: 'radial-gradient(circle, #c8dfd2 0%, transparent 70%)' }}
        />
        <div className='mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-16'>
          <div className='relative z-10'>
            <span className='inline-flex items-center gap-2 rounded-full border border-forest-600/20 bg-forest-50 px-3.5 py-1 text-xs font-semibold text-forest-800'>
              <FiBookOpen /> Independent Editions &amp; Curated Picks
            </span>
            <h1 className='mt-5 font-serif text-4xl font-bold leading-[1.1] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl'>
              Stories worth keeping on your <em className='text-forest-700'>shelf.</em>
            </h1>
            <p className='mt-5 max-w-xl text-base leading-relaxed text-ink-600'>
              Explore timeless classics, modern fiction, and essential technical works—handpicked,
              rated by readers, and shipped straight to your door.
            </p>

            {/* Hero search */}
            <div className='mt-7 flex max-w-xl flex-col gap-3 sm:flex-row'>
              <div className='relative flex-1'>
                <FiSearch className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400' />
                <input
                  type='search'
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder='Search by title, author, genre, or ISBN...'
                  className='input-field !py-3 !pl-10 !pr-9 shadow-sm'
                />
                {searchInput && (
                  <button
                    type='button'
                    onClick={() => setSearchInput('')}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700'
                    aria-label='Clear search'
                  >
                    <FiX />
                  </button>
                )}
              </div>
              <a href='#catalog' className='btn-primary !py-3 whitespace-nowrap'>
                Browse Catalog <FiArrowRight />
              </a>
            </div>
          </div>

          {/* Featured stacked showcase */}
          {featured.length > 0 && (
            <div className='relative z-10 hidden sm:block'>
              <div className='grid grid-cols-2 gap-4'>
                {featured.slice(0, 4).map((book, idx) => (
                  <Link
                    key={book._id}
                    to={`/books/${book._id}`}
                    className={`group flex items-center gap-3 rounded-xl border border-paper-200 bg-white/90 p-3 shadow-card backdrop-blur-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                      idx % 2 === 1 ? 'mt-4' : ''
                    }`}
                  >
                    <BookCover
                      title={book.title}
                      author={book.author}
                      coverImage={book.coverImage}
                      accentColor={book.accentColor}
                      size='sm'
                      className='shrink-0'
                    />
                    <div className='min-w-0'>
                      <p className='text-[10px] font-semibold uppercase tracking-wider text-forest-700'>
                        {book.genre}
                      </p>
                      <p className='mt-0.5 truncate font-serif text-sm font-semibold text-ink-900 group-hover:text-forest-700'>
                        {book.title}
                      </p>
                      <p className='truncate text-xs text-ink-500'>{book.author}</p>
                      <p className='mt-1.5 text-sm font-bold text-ink-900'>
                        {formatCurrency(book.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Catalog Section */}
      <section id='catalog' className='mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8'>
        <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-end'>
          <div>
            <h2 className='font-serif text-3xl font-bold text-ink-900'>Browse the Collection</h2>
            <p className='mt-1 text-sm text-ink-500'>
              {loading ? 'Loading catalog...' : `${total} edition${total === 1 ? '' : 's'} available`}
            </p>
          </div>

          <div className='flex flex-wrap items-center gap-3'>
            <div className='inline-flex items-center gap-1.5 rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs text-ink-600'>
              <span className='font-medium text-ink-500'>Price $</span>
              <input
                type='number'
                min='0'
                step='1'
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                placeholder='Min'
                aria-label='Minimum price'
                className='w-14 border-0 bg-transparent p-0.5 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none'
              />
              <span className='text-paper-300'>–</span>
              <input
                type='number'
                min='0'
                step='1'
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                placeholder='Max'
                aria-label='Maximum price'
                className='w-14 border-0 bg-transparent p-0.5 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none'
              />
            </div>

            <label className='inline-flex cursor-pointer items-center gap-2 rounded-lg border border-paper-300 bg-white px-3 py-2 text-xs font-medium text-ink-700'>
              <input
                type='checkbox'
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
                className='rounded border-paper-300 text-forest-700 focus:ring-forest-600'
              />
              In stock only
            </label>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className='rounded-lg border border-paper-300 bg-white px-3 py-2 text-xs font-medium text-ink-800 focus:border-forest-600 focus:outline-none'
              aria-label='Sort books'
            >
              <option value='newest'>Newest arrivals</option>
              <option value='rating'>Highest rated</option>
              <option value='price_asc'>Price: Low to High</option>
              <option value='price_desc'>Price: High to Low</option>
              <option value='title'>Title: A–Z</option>
              <option value='year_desc'>Publish Year: Newest</option>
            </select>

            <div className='inline-flex rounded-lg border border-paper-300 bg-white p-0.5'>
              <button
                type='button'
                onClick={() => setViewMode('card')}
                className={`rounded-md p-2 transition ${
                  viewMode === 'card'
                    ? 'bg-forest-700 text-white'
                    : 'text-ink-500 hover:text-ink-900'
                }`}
                aria-label='Card view'
              >
                <FiGrid className='text-sm' />
              </button>
              <button
                type='button'
                onClick={() => setViewMode('table')}
                className={`rounded-md p-2 transition ${
                  viewMode === 'table'
                    ? 'bg-forest-700 text-white'
                    : 'text-ink-500 hover:text-ink-900'
                }`}
                aria-label='Table view'
              >
                <FiList className='text-sm' />
              </button>
            </div>
          </div>
        </div>

        {/* Genre chips */}
        {genres.length > 0 && (
          <div className='mt-6 flex gap-2 overflow-x-auto pb-2'>
            <button
              type='button'
              onClick={() => {
                setSelectedGenre('all');
                setPage(1);
              }}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedGenre === 'all'
                  ? 'bg-forest-800 text-white'
                  : 'border border-paper-300 bg-white text-ink-700 hover:border-forest-600'
              }`}
            >
              All Genres
            </button>
            {genres.map((g) => (
              <button
                key={g.name}
                type='button'
                onClick={() => {
                  setSelectedGenre(g.name);
                  setPage(1);
                }}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  selectedGenre === g.name
                    ? 'bg-forest-800 text-white'
                    : 'border border-paper-300 bg-white text-ink-700 hover:border-forest-600'
                }`}
              >
                {g.name} <span className='opacity-60'>({g.count})</span>
              </button>
            ))}
          </div>
        )}

        {/* Active filter bar */}
        {hasActiveFilters && (
          <div className='mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-600'>
            <span>Active filters:</span>
            {query && (
              <span className='badge bg-forest-50 text-forest-800'>Search: “{query}”</span>
            )}
            {selectedGenre !== 'all' && (
              <span className='badge bg-forest-50 text-forest-800'>{selectedGenre}</span>
            )}
            {minPrice !== '' && (
              <span className='badge bg-forest-50 text-forest-800'>Min ${minPrice}</span>
            )}
            {maxPrice !== '' && (
              <span className='badge bg-forest-50 text-forest-800'>Max ${maxPrice}</span>
            )}
            {inStockOnly && <span className='badge bg-forest-50 text-forest-800'>In stock</span>}
            <button
              type='button'
              onClick={resetFilters}
              className='font-semibold text-forest-700 underline underline-offset-2'
            >
              Clear all
            </button>
          </div>
        )}

        {/* Content */}
        <div className='mt-8'>
          {error ? (
            <div className='card-surface p-10 text-center'>
              <p className='text-sm font-medium text-red-700'>{error}</p>
              <button type='button' onClick={fetchBooks} className='btn-secondary mt-4'>
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className='card-surface animate-pulse overflow-hidden'>
                  <div className='h-64 bg-paper-200' />
                  <div className='space-y-3 p-4'>
                    <div className='h-3 w-1/3 rounded bg-paper-200' />
                    <div className='h-5 w-3/4 rounded bg-paper-200' />
                    <div className='h-3 w-1/2 rounded bg-paper-200' />
                  </div>
                </div>
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className='card-surface px-6 py-16 text-center'>
              <FiBookOpen className='mx-auto text-4xl text-paper-300' />
              <h3 className='mt-4 font-serif text-2xl font-semibold text-ink-900'>
                No matching books found
              </h3>
              <p className='mt-2 text-sm text-ink-500'>
                Try adjusting your search keywords or clearing the active genre filter.
              </p>
              {hasActiveFilters && (
                <button type='button' onClick={resetFilters} className='btn-primary mt-6'>
                  Reset Filters
                </button>
              )}
            </div>
          ) : viewMode === 'card' ? (
            <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
              {books.map((book) => (
                <BookCard
                  key={book._id}
                  book={book}
                  wishlisted={isWishlisted(book._id)}
                  onQuickView={setQuickViewBook}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          ) : (
            <BooksTable
              books={books}
              onQuickView={setQuickViewBook}
              onAddToCart={handleAddToCart}
            />
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className='mt-10 flex items-center justify-center gap-3'>
            <button
              type='button'
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => p - 1);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className='btn-secondary !px-3.5 !py-2'
            >
              <FiChevronLeft /> Previous
            </button>
            <span className='px-3 text-sm font-medium text-ink-600'>
              Page {page} of {totalPages}
            </span>
            <button
              type='button'
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => p + 1);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className='btn-secondary !px-3.5 !py-2'
            >
              Next <FiChevronRight />
            </button>
          </div>
        )}
      </section>

      {quickViewBook && (
        <BookModal
          book={quickViewBook}
          wishlisted={isWishlisted(quickViewBook._id)}
          onClose={() => setQuickViewBook(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
        />
      )}
    </div>
  );
};

export default Home;
