import { useState } from 'react';

const BookCover = ({
  title = 'Untitled',
  author = 'Unknown Author',
  genre = '',
  coverImage = '',
  accentColor = '#1e3a2f',
  publishYear,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClasses = {
    xs: 'h-16 w-11 rounded',
    sm: 'h-24 w-16 rounded-md',
    md: 'aspect-[2/3] w-full rounded-lg',
    lg: 'aspect-[2/3] w-full max-w-[300px] rounded-xl',
  };

  if (coverImage && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-paper-200 shadow-book ${sizeClasses[size]} ${className}`}
      >
        <img
          src={coverImage}
          alt={title}
          onError={() => setImgFailed(true)}
          className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
          loading='lazy'
        />
        <div className='pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/25 to-transparent' />
      </div>
    );
  }

  const isTiny = size === 'xs' || size === 'sm';
  const color = /^#[0-9a-fA-F]{6}$/.test(accentColor || '') ? accentColor : '#1e3a2f';

  return (
    <div
      style={{
        background: `linear-gradient(155deg, ${color} 0%, ${color}ee 58%, #0f1216 140%)`,
      }}
      className={`relative flex flex-col justify-between overflow-hidden text-paper-50 shadow-book select-none ${sizeClasses[size]} ${className}`}
    >
      {/* Subtle spine & embossed border */}
      <div className='pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/35 via-white/10 to-transparent' />
      <div className='pointer-events-none absolute inset-2.5 rounded-sm border border-white/20' />
      <div
        className='pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-15'
        style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }}
      />

      {isTiny ? (
        <div className='relative z-10 flex h-full items-center justify-center p-1.5 text-center'>
          <span className='font-serif text-[8px] font-semibold leading-tight text-white/90 line-clamp-3'>
            {title}
          </span>
        </div>
      ) : (
        <div className='relative z-10 flex h-full flex-col justify-between p-5'>
          <div className='flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/75'>
            <span className='truncate'>{genre || 'Edition'}</span>
            {publishYear && <span className='shrink-0'>{publishYear}</span>}
          </div>

          <div className='my-auto py-3'>
            <div className='mb-2.5 h-px w-8 bg-amber-300/70' />
            <h4 className='font-serif text-base font-semibold leading-snug tracking-tight text-white line-clamp-4 sm:text-lg'>
              {title}
            </h4>
          </div>

          <div className='border-t border-white/20 pt-2.5'>
            <p className='text-[11px] font-medium tracking-wide text-white/85 line-clamp-1'>
              {author}
            </p>
            <p className='mt-0.5 text-[9px] uppercase tracking-[0.22em] text-white/45'>
              Folio Press
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookCover;
