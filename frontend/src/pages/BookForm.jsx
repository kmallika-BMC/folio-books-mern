import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { FiArrowLeft, FiSave } from 'react-icons/fi';
import { booksApi, getErrorMessage } from '../services/api';
import BookCover from '../components/common/BookCover';
import Spinner from '../components/common/Spinner';
import { BOOK_GENRES } from '../utils/format';

const COLOR_SWATCHES = [
  '#1e3a2f',
  '#1e3a5f',
  '#7c2d12',
  '#4c1d24',
  '#3b3355',
  '#9a5b25',
  '#0f4c5c',
  '#27272a',
];

const INITIAL_FORM = {
  title: '',
  author: '',
  publishYear: new Date().getFullYear(),
  isbn: '',
  genre: 'Fiction',
  price: 16.99,
  stock: 15,
  pages: 280,
  language: 'English',
  publisher: 'Folio Press',
  coverImage: '',
  accentColor: '#1e3a2f',
  description: '',
  featured: false,
};

const BookForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const { data } = await booksApi.get(id);
        const b = data.data;
        setForm({
          title: b.title || '',
          author: b.author || '',
          publishYear: b.publishYear || new Date().getFullYear(),
          isbn: b.isbn || '',
          genre: b.genre || 'Fiction',
          price: b.price ?? 14.99,
          stock: b.stock ?? 0,
          pages: b.pages ?? 240,
          language: b.language || 'English',
          publisher: b.publisher || 'Folio Press',
          coverImage: b.coverImage || '',
          accentColor: b.accentColor || '#1e3a2f',
          description: b.description || '',
          featured: Boolean(b.featured),
        });
      } catch (err) {
        enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
        navigate('/admin');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, navigate, enqueueSnackbar]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        publishYear: Number(form.publishYear),
        price: Number(form.price),
        stock: Number(form.stock),
        pages: Number(form.pages),
      };

      if (isEdit) {
        await booksApi.update(id, payload);
        enqueueSnackbar('Book updated successfully', { variant: 'success' });
      } else {
        await booksApi.create(payload);
        enqueueSnackbar('Book created successfully', { variant: 'success' });
      }
      navigate('/admin');
    } catch (err) {
      enqueueSnackbar(getErrorMessage(err), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullScreen label='Loading book...' />;

  return (
    <div className='mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8'>
      <Link
        to='/admin'
        className='inline-flex items-center gap-2 text-sm font-medium text-ink-600 hover:text-forest-700'
      >
        <FiArrowLeft /> Back to Admin Dashboard
      </Link>

      <h1 className='mt-4 font-serif text-3xl font-bold text-ink-900'>
        {isEdit ? 'Edit Book' : 'Add New Book'}
      </h1>
      <p className='mt-1 text-sm text-ink-500'>
        Fill out the edition details. Leave cover image URL empty to generate a custom jacket cover automatically.
      </p>

      <form onSubmit={handleSubmit} className='mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_280px]'>
        <div className='card-surface space-y-5 p-6'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <div className='sm:col-span-2'>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Title *</label>
              <input
                required
                className='input-field'
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder='e.g. The Left Hand of Darkness'
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Author *</label>
              <input
                required
                className='input-field'
                value={form.author}
                onChange={(e) => update('author', e.target.value)}
                placeholder='e.g. Ursula K. Le Guin'
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Genre *</label>
              <select
                className='input-field'
                value={form.genre}
                onChange={(e) => update('genre', e.target.value)}
              >
                {BOOK_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Publish Year *</label>
              <input
                type='number'
                required
                min={1000}
                max={new Date().getFullYear() + 2}
                className='input-field'
                value={form.publishYear}
                onChange={(e) => update('publishYear', e.target.value)}
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>ISBN</label>
              <input
                className='input-field'
                value={form.isbn}
                onChange={(e) => update('isbn', e.target.value)}
                placeholder='978-0441478125'
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Price (USD) *</label>
              <input
                type='number'
                step='0.01'
                min={0}
                required
                className='input-field'
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Stock Qty *</label>
              <input
                type='number'
                min={0}
                required
                className='input-field'
                value={form.stock}
                onChange={(e) => update('stock', e.target.value)}
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Publisher</label>
              <input
                className='input-field'
                value={form.publisher}
                onChange={(e) => update('publisher', e.target.value)}
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Pages</label>
              <input
                type='number'
                min={1}
                className='input-field'
                value={form.pages}
                onChange={(e) => update('pages', e.target.value)}
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Language</label>
              <input
                className='input-field'
                value={form.language}
                onChange={(e) => update('language', e.target.value)}
              />
            </div>

            <div>
              <label className='mb-1 block text-xs font-medium text-ink-600'>
                Cover Image URL (optional)
              </label>
              <input
                type='url'
                className='input-field'
                value={form.coverImage}
                onChange={(e) => update('coverImage', e.target.value)}
                placeholder='https://...'
              />
            </div>

            <div className='sm:col-span-2'>
              <label className='mb-1.5 block text-xs font-medium text-ink-600'>
                Jacket Accent Color
              </label>
              <div className='flex flex-wrap items-center gap-2'>
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type='button'
                    onClick={() => update('accentColor', hex)}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      form.accentColor === hex ? 'scale-110 border-ink-900' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
                <input
                  type='text'
                  value={form.accentColor}
                  onChange={(e) => update('accentColor', e.target.value)}
                  className='input-field !w-28 font-mono text-xs'
                  pattern='^#[0-9a-fA-F]{6}$'
                />
              </div>
            </div>

            <div className='sm:col-span-2'>
              <label className='mb-1 block text-xs font-medium text-ink-600'>Description</label>
              <textarea
                rows={4}
                className='input-field'
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder='Write a concise synopsis for readers...'
              />
            </div>

            <div className='sm:col-span-2'>
              <label className='inline-flex cursor-pointer items-center gap-2 text-sm text-ink-800'>
                <input
                  type='checkbox'
                  checked={form.featured}
                  onChange={(e) => update('featured', e.target.checked)}
                  className='rounded border-paper-300 text-forest-700 focus:ring-forest-600'
                />
                Feature this edition as a Staff Pick on the homepage
              </label>
            </div>
          </div>

          <div className='flex justify-end gap-3 border-t border-paper-200 pt-5'>
            <Link to='/admin' className='btn-secondary'>
              Cancel
            </Link>
            <button type='submit' disabled={saving} className='btn-primary'>
              <FiSave />
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Book'}
            </button>
          </div>
        </div>

        {/* Live preview */}
        <div className='card-surface h-fit p-5 lg:sticky lg:top-24'>
          <p className='text-xs font-semibold uppercase tracking-wider text-ink-500'>
            Cover Preview
          </p>
          <div className='mt-4'>
            <BookCover
              title={form.title || 'Book Title'}
              author={form.author || 'Author Name'}
              genre={form.genre}
              coverImage={form.coverImage}
              accentColor={form.accentColor}
              publishYear={form.publishYear}
            />
          </div>
        </div>
      </form>
    </div>
  );
};

export default BookForm;
