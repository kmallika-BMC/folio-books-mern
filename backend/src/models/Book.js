import mongoose from 'mongoose';

const BOOK_GENRES = [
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

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      maxlength: [120, 'Author cannot exceed 120 characters'],
    },
    publishYear: {
      type: Number,
      required: [true, 'Publish year is required'],
      min: [1000, 'Enter a valid publish year'],
      max: [new Date().getFullYear() + 2, 'Publish year cannot be far in the future'],
    },
    isbn: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    genre: {
      type: String,
      enum: BOOK_GENRES,
      default: 'Fiction',
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      default: 14.99,
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 10,
    },
    pages: {
      type: Number,
      min: [1, 'Pages must be at least 1'],
      default: 240,
    },
    language: {
      type: String,
      trim: true,
      default: 'English',
    },
    publisher: {
      type: String,
      trim: true,
      default: 'Folio Press',
    },
    coverImage: {
      type: String,
      trim: true,
      default: '',
    },
    accentColor: {
      type: String,
      trim: true,
      default: '#1e3a2f',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    numReviews: {
      type: Number,
      min: 0,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

bookSchema.index({
  title: 'text',
  author: 'text',
  genre: 'text',
  description: 'text',
  isbn: 'text',
});
bookSchema.index({ price: 1 });
bookSchema.index({ rating: -1 });
bookSchema.index({ createdAt: -1 });

export { BOOK_GENRES };
export const Book = mongoose.model('Book', bookSchema);
