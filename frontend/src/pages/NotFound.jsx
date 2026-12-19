import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className='mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center'>
    <p className='font-serif text-7xl font-bold text-forest-800/20'>404</p>
    <h1 className='mt-2 font-serif text-3xl font-bold text-ink-900'>Page not found</h1>
    <p className='mt-2 text-sm text-ink-500'>
      The chapter you’re looking for seems to be missing from our shelves.
    </p>
    <Link to='/' className='btn-primary mt-6'>
      Return to Catalog
    </Link>
  </div>
);

export default NotFound;
