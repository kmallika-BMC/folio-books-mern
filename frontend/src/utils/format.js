export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount) || 0);

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const ORDER_STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  processing: 'bg-sky-50 text-sky-800 ring-1 ring-sky-200',
  shipped: 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
  cancelled: 'bg-red-50 text-red-800 ring-1 ring-red-200',
};

export const BOOK_GENRES = [
  'Fiction',
  'Classic',
  'Sci-Fi & Fantasy',
  'Mystery & Thriller',
  'Non-Fiction',
  'Biography',
  'History',
  'Science',
  'Technology',
  'Self-Help',
  'Business',
  'Philosophy',
  'Poetry',
  'Art & Design',
];

export const FREE_SHIPPING_THRESHOLD = 45;
export const STANDARD_SHIPPING = 5.99;
export const TAX_RATE = 0.08;
