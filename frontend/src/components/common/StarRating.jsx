import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const StarRating = ({ value = 0, count, showValue = true, size = 'sm', interactive = false, onChange }) => {
  const numeric = Number(value) || 0;
  const sizeClass = size === 'lg' ? 'text-xl' : size === 'md' ? 'text-base' : 'text-xs';

  return (
    <div className='inline-flex items-center gap-1.5'>
      <div className={`inline-flex items-center gap-0.5 text-amber-500 ${sizeClass}`}>
        {[1, 2, 3, 4, 5].map((star) => {
          if (interactive) {
            return (
              <button
                key={star}
                type='button'
                onClick={() => onChange?.(star)}
                className='transition hover:scale-110 focus:outline-none'
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                {numeric >= star ? <FaStar /> : <FaRegStar className='text-paper-300' />}
              </button>
            );
          }

          if (numeric >= star) return <FaStar key={star} />;
          if (numeric >= star - 0.5) return <FaStarHalfAlt key={star} />;
          return <FaRegStar key={star} className='text-paper-300' />;
        })}
      </div>

      {showValue && (
        <span className='text-xs font-medium text-ink-700'>
          {numeric > 0 ? numeric.toFixed(1) : 'New'}
        </span>
      )}
      {typeof count === 'number' && (
        <span className='text-xs text-ink-400'>({count})</span>
      )}
    </div>
  );
};

export default StarRating;
