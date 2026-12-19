import { Link } from 'react-router-dom';
import { FiBookOpen, FiShield, FiTruck, FiRotateCcw } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className='mt-20 border-t border-paper-200 bg-paper-100'>
      {/* Trust strip */}
      <div className='border-b border-paper-200'>
        <div className='mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8'>
          <div className='flex items-start gap-3'>
            <span className='rounded-lg bg-forest-50 p-2.5 text-forest-700'>
              <FiTruck className='text-lg' />
            </span>
            <div>
              <p className='text-sm font-semibold text-ink-900'>Free shipping over $45</p>
              <p className='text-xs text-ink-500'>Carefully packed archival mailers worldwide.</p>
            </div>
          </div>
          <div className='flex items-start gap-3'>
            <span className='rounded-lg bg-forest-50 p-2.5 text-forest-700'>
              <FiShield className='text-lg' />
            </span>
            <div>
              <p className='text-sm font-semibold text-ink-900'>Secure checkout</p>
              <p className='text-xs text-ink-500'>Protected sessions and server-verified pricing.</p>
            </div>
          </div>
          <div className='flex items-start gap-3'>
            <span className='rounded-lg bg-forest-50 p-2.5 text-forest-700'>
              <FiRotateCcw className='text-lg' />
            </span>
            <div>
              <p className='text-sm font-semibold text-ink-900'>Easy 30-day returns</p>
              <p className='text-xs text-ink-500'>Change of mind? Return unread copies hassle-free.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className='mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 py-10 sm:flex-row sm:px-6 lg:px-8'>
        <div className='max-w-sm'>
          <Link to='/' className='flex items-center gap-2'>
            <span className='flex h-8 w-8 items-center justify-center rounded-lg bg-forest-800 text-paper-50'>
              <FiBookOpen />
            </span>
            <span className='font-serif text-lg font-bold text-ink-900'>Folio Books</span>
          </Link>
          <p className='mt-3 text-sm leading-relaxed text-ink-500'>
            A curated independent bookstore built end-to-end on the MERN stack — MongoDB,
            Express, React, and Node.js.
          </p>
        </div>

        <div className='flex gap-14 text-sm'>
          <div>
            <p className='font-semibold text-ink-900'>Explore</p>
            <ul className='mt-3 space-y-2 text-ink-500'>
              <li>
                <Link to='/' className='hover:text-forest-700'>
                  All Books
                </Link>
              </li>
              <li>
                <Link to='/wishlist' className='hover:text-forest-700'>
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to='/cart' className='hover:text-forest-700'>
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className='font-semibold text-ink-900'>Account</p>
            <ul className='mt-3 space-y-2 text-ink-500'>
              <li>
                <Link to='/orders' className='hover:text-forest-700'>
                  Order History
                </Link>
              </li>
              <li>
                <Link to='/profile' className='hover:text-forest-700'>
                  Profile Settings
                </Link>
              </li>
              <li>
                <Link to='/admin' className='hover:text-forest-700'>
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className='border-t border-paper-200 py-5 text-center text-xs text-ink-400'>
        &copy; {new Date().getFullYear()} Folio Books. Production MERN Stack Edition.
      </div>
    </footer>
  );
};

export default Footer;
