import { Link } from 'react-router-dom';
import { FiEye, FiShoppingBag } from 'react-icons/fi';
import BookCover from '../common/BookCover';
import StarRating from '../common/StarRating';
import { formatCurrency } from '../../utils/format';

const BooksTable = ({ books, onQuickView, onAddToCart }) => {
  return (
    <div className='card-surface overflow-hidden'>
      <div className='overflow-x-auto'>
        <table className='w-full min-w-[680px] text-left text-sm'>
          <thead>
            <tr className='border-b border-paper-200 bg-paper-100 text-xs font-semibold uppercase tracking-wider text-ink-500'>
              <th className='px-4 py-3.5'>Book</th>
              <th className='px-4 py-3.5'>Genre</th>
              <th className='px-4 py-3.5'>Year</th>
              <th className='px-4 py-3.5'>Rating</th>
              <th className='px-4 py-3.5'>Stock</th>
              <th className='px-4 py-3.5 text-right'>Price</th>
              <th className='px-4 py-3.5 text-right'>Actions</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-paper-200'>
            {books.map((book) => {
              const outOfStock = book.stock <= 0;
              return (
                <tr key={book._id} className='transition hover:bg-paper-50'>
                  <td className='px-4 py-3'>
                    <Link to={`/books/${book._id}`} className='flex items-center gap-3 group'>
                      <BookCover
                        title={book.title}
                        author={book.author}
                        coverImage={book.coverImage}
                        accentColor={book.accentColor}
                        size='xs'
                      />
                      <div>
                        <p className='font-serif font-semibold text-ink-900 group-hover:text-forest-700'>
                          {book.title}
                        </p>
                        <p className='text-xs text-ink-500'>{book.author}</p>
                      </div>
                    </Link>
                  </td>
                  <td className='px-4 py-3'>
                    <span className='badge bg-paper-100 text-ink-700'>{book.genre}</span>
                  </td>
                  <td className='px-4 py-3 text-ink-600'>{book.publishYear}</td>
                  <td className='px-4 py-3'>
                    <StarRating value={book.rating} count={book.numReviews} />
                  </td>
                  <td className='px-4 py-3'>
                    {outOfStock ? (
                      <span className='badge bg-red-50 text-red-700'>Out of stock</span>
                    ) : book.stock <= 5 ? (
                      <span className='badge bg-amber-50 text-amber-800'>
                        Low ({book.stock})
                      </span>
                    ) : (
                      <span className='badge bg-emerald-50 text-emerald-700'>
                        In stock ({book.stock})
                      </span>
                    )}
                  </td>
                  <td className='px-4 py-3 text-right font-semibold text-ink-900'>
                    {formatCurrency(book.price)}
                  </td>
                  <td className='px-4 py-3'>
                    <div className='flex items-center justify-end gap-2'>
                      <button
                        type='button'
                        onClick={() => onQuickView?.(book)}
                        className='rounded-lg border border-paper-300 p-2 text-ink-600 hover:bg-paper-100 hover:text-forest-700'
                        aria-label='Quick preview'
                      >
                        <FiEye />
                      </button>
                      <button
                        type='button'
                        disabled={outOfStock}
                        onClick={() => onAddToCart?.(book)}
                        className='rounded-lg bg-forest-700 p-2 text-white transition hover:bg-forest-800 disabled:bg-paper-300 disabled:text-ink-500'
                        aria-label='Add to bag'
                      >
                        <FiShoppingBag />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BooksTable;
