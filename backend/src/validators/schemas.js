import { z } from 'zod';
import { BOOK_GENRES } from '../models/Book.js';

const currentYear = new Date().getFullYear();

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  defaultAddress: z
    .object({
      street: z.string().trim().max(160).optional(),
      city: z.string().trim().max(80).optional(),
      state: z.string().trim().max(80).optional(),
      postalCode: z.string().trim().max(24).optional(),
      country: z.string().trim().max(80).optional(),
    })
    .optional(),
});

const emptyToUndefined = (val) => (val === '' || val === null ? undefined : val);

export const bookCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  author: z.string().trim().min(1, 'Author is required').max(120),
  publishYear: z.coerce
    .number()
    .int('Publish year must be a whole number')
    .min(1000, 'Enter a valid year')
    .max(currentYear + 2, `Publish year cannot exceed ${currentYear + 2}`),
  isbn: z.preprocess(emptyToUndefined, z.string().trim().max(32).optional()),
  genre: z.enum(BOOK_GENRES).optional().default('Fiction'),
  price: z.coerce.number().min(0, 'Price cannot be negative').max(10000).optional().default(14.99),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative').max(100000).optional().default(10),
  pages: z.coerce.number().int().min(1).max(20000).optional().default(240),
  language: z.string().trim().min(1).max(40).optional().default('English'),
  publisher: z.string().trim().min(1).max(120).optional().default('Folio Press'),
  coverImage: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .refine((v) => v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/'), {
        message: 'Cover image must be a valid URL or relative path',
      })
      .optional()
  ),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Accent color must be a 6-digit hex code')
    .optional()
    .default('#1e3a2f'),
  description: z.string().trim().max(3000).optional().default(''),
  featured: z.coerce.boolean().optional().default(false),
});

export const bookUpdateSchema = bookCreateSchema.partial();

export const reviewCreateSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5').max(5),
  title: z.string().trim().max(120).optional().default(''),
  comment: z.string().trim().min(3, 'Please write at least a brief review').max(1000),
});

export const orderCreateSchema = z.object({
  items: z
    .array(
      z.object({
        bookId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid book ID'),
        quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(50),
      })
    )
    .min(1, 'Your cart is empty'),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    street: z.string().trim().min(3, 'Street address is required').max(160),
    city: z.string().trim().min(2, 'City is required').max(80),
    state: z.string().trim().min(2, 'State / Province is required').max(80),
    postalCode: z.string().trim().min(3, 'Postal code is required').max(24),
    country: z.string().trim().min(2, 'Country is required').max(80),
    phone: z.string().trim().max(30).optional().default(''),
  }),
  paymentMethod: z.enum(['card', 'cod']).optional().default('card'),
  notes: z.string().trim().max(500).optional().default(''),
});

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

export const BOOK_SORT_VALUES = [
  'newest',
  'oldest',
  'price_asc',
  'price_desc',
  'rating',
  'title',
  'year_desc',
  'year_asc',
];

export const bookQuerySchema = z
  .object({
    q: z.string().trim().max(120, 'Search query is too long').optional(),
    genre: z.enum(['all', ...BOOK_GENRES]).optional(),
    featured: z.enum(['true', 'false']).optional(),
    inStock: z.enum(['true', 'false']).optional(),
    minPrice: z.preprocess(
      emptyToUndefined,
      z.coerce.number().finite().min(0, 'minPrice cannot be negative').max(10000).optional()
    ),
    maxPrice: z.preprocess(
      emptyToUndefined,
      z.coerce.number().finite().min(0, 'maxPrice cannot be negative').max(10000).optional()
    ),
    year: z.preprocess(
      emptyToUndefined,
      z.coerce.number().int('year must be a whole number').min(1000).max(currentYear + 2).optional()
    ),
    sort: z.enum(BOOK_SORT_VALUES).optional().default('newest'),
    page: z.coerce.number().int().min(1, 'page must be >= 1').max(1000).optional().default(1),
    limit: z.coerce.number().int().min(1, 'limit must be >= 1').max(100, 'limit cannot exceed 100').optional().default(12),
  })
  .refine(
    (data) => data.minPrice === undefined || data.maxPrice === undefined || data.minPrice <= data.maxPrice,
    { message: 'minPrice cannot be greater than maxPrice', path: ['minPrice'] }
  );
