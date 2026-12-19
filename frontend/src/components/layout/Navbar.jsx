import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FiBookOpen,
  FiShoppingBag,
  FiHeart,
  FiUser,
  FiLogOut,
  FiShield,
  FiPackage,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-forest-700' : 'text-ink-700 hover:text-forest-700'
    }`;

  return (
    <header className='sticky top-0 z-40 border-b border-paper-200 bg-paper-50/90 backdrop-blur-md'>
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8'>
        {/* Brand */}
        <Link to='/' className='flex items-center gap-2.5 group'>
          <span className='flex h-9 w-9 items-center justify-center rounded-lg bg-forest-800 text-paper-50 transition group-hover:bg-forest-700'>
            <FiBookOpen className='text-lg' />
          </span>
          <div className='leading-tight'>
            <span className='block font-serif text-xl font-bold tracking-tight text-ink-900'>
              Folio
            </span>
            <span className='hidden text-[10px] font-medium uppercase tracking-[0.2em] text-ink-500 sm:block'>
              Books &amp; Press
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className='hidden items-center gap-7 md:flex'>
          <NavLink to='/' end className={navLinkClass}>
            Catalog
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to='/wishlist' className={navLinkClass}>
                Wishlist
              </NavLink>
              <NavLink to='/orders' className={navLinkClass}>
                Orders
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink
              to='/admin'
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-forest-800 text-white'
                    : 'bg-forest-50 text-forest-800 hover:bg-forest-100'
                }`
              }
            >
              <FiShield />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Actions */}
        <div className='flex items-center gap-2 sm:gap-3'>
          {isAuthenticated && (
            <Link
              to='/wishlist'
              className='relative hidden rounded-lg p-2 text-ink-700 transition hover:bg-paper-200 hover:text-forest-700 sm:inline-flex'
              aria-label='Wishlist'
            >
              <FiHeart className='text-lg' />
              {user?.wishlist?.length > 0 && (
                <span className='absolute right-1 top-1 h-2 w-2 rounded-full bg-amberwood-500' />
              )}
            </Link>
          )}

          <Link
            to='/cart'
            className='relative inline-flex items-center gap-1.5 rounded-lg border border-paper-300 bg-white px-3 py-2 text-sm font-medium text-ink-900 transition hover:border-forest-600'
            aria-label='Shopping cart'
          >
            <FiShoppingBag className='text-base text-forest-700' />
            <span className='hidden sm:inline'>Bag</span>
            {summary.itemCount > 0 && (
              <span className='flex h-5 min-w-[20px] items-center justify-center rounded-full bg-forest-700 px-1 text-[11px] font-semibold text-white'>
                {summary.itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className='relative hidden md:block' ref={dropdownRef}>
              <button
                type='button'
                onClick={() => setDropdownOpen((o) => !o)}
                className='flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-1.5 text-sm font-medium text-ink-800 transition hover:border-paper-300 hover:bg-white'
              >
                <span className='flex h-8 w-8 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-800'>
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className='max-w-[110px] truncate'>{user.name.split(' ')[0]}</span>
              </button>

              {dropdownOpen && (
                <div className='absolute right-0 mt-2 w-56 rounded-xl border border-paper-200 bg-white p-1.5 shadow-xl'>
                  <div className='border-b border-paper-200 px-3 py-2'>
                    <p className='truncate text-sm font-semibold text-ink-900'>{user.name}</p>
                    <p className='truncate text-xs text-ink-500'>{user.email}</p>
                  </div>
                  <Link
                    to='/profile'
                    onClick={() => setDropdownOpen(false)}
                    className='mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-paper-100'
                  >
                    <FiUser /> Profile
                  </Link>
                  <Link
                    to='/orders'
                    onClick={() => setDropdownOpen(false)}
                    className='flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-paper-100'
                  >
                    <FiPackage /> My Orders
                  </Link>
                  {isAdmin && (
                    <Link
                      to='/admin'
                      onClick={() => setDropdownOpen(false)}
                      className='flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-50'
                    >
                      <FiShield /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    type='button'
                    onClick={handleLogout}
                    className='mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50'
                  >
                    <FiLogOut /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className='hidden items-center gap-2 md:flex'>
              <Link to='/login' className='btn-secondary !py-2'>
                Sign in
              </Link>
              <Link to='/register' className='btn-primary !py-2'>
                Join
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type='button'
            onClick={() => setMenuOpen((o) => !o)}
            className='rounded-lg p-2 text-ink-800 hover:bg-paper-200 md:hidden'
            aria-label='Toggle menu'
          >
            {menuOpen ? <FiX className='text-xl' /> : <FiMenu className='text-xl' />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className='border-t border-paper-200 bg-white px-4 py-4 md:hidden'>
          <div className='flex flex-col gap-2'>
            <Link
              to='/'
              onClick={() => setMenuOpen(false)}
              className='rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:bg-paper-100'
            >
              Catalog
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to='/wishlist'
                  onClick={() => setMenuOpen(false)}
                  className='rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:bg-paper-100'
                >
                  Wishlist ({user?.wishlist?.length || 0})
                </Link>
                <Link
                  to='/orders'
                  onClick={() => setMenuOpen(false)}
                  className='rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:bg-paper-100'
                >
                  Orders
                </Link>
                <Link
                  to='/profile'
                  onClick={() => setMenuOpen(false)}
                  className='rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:bg-paper-100'
                >
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    to='/admin'
                    onClick={() => setMenuOpen(false)}
                    className='rounded-lg bg-forest-50 px-3 py-2 text-sm font-semibold text-forest-800'
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type='button'
                  onClick={handleLogout}
                  className='mt-2 rounded-lg border border-red-200 px-3 py-2 text-left text-sm font-medium text-red-600'
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className='mt-2 grid grid-cols-2 gap-2'>
                <Link
                  to='/login'
                  onClick={() => setMenuOpen(false)}
                  className='btn-secondary'
                >
                  Sign in
                </Link>
                <Link
                  to='/register'
                  onClick={() => setMenuOpen(false)}
                  className='btn-primary'
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
