import { Book } from '../models/Book.js';
import { User } from '../models/User.js';
import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';

export const SEED_BOOKS = [
  {
    title: 'Dune',
    author: 'Frank Herbert',
    publishYear: 1965,
    isbn: '978-0441172719',
    genre: 'Sci-Fi & Fantasy',
    price: 18.99,
    stock: 24,
    pages: 688,
    language: 'English',
    publisher: 'Ace Books',
    accentColor: '#9a5b25',
    featured: true,
    description:
      'Set on the desert planet Arrakis, Dune is the sweeping story of Paul Atreides, heir to a noble family tasked with overseeing the universe’s most precious substance, melange. Blending ecology, politics, mysticism, and adventure, it remains one of the towering works of science fiction.',
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    publishYear: 2017,
    isbn: '978-1449373320',
    genre: 'Technology',
    price: 44.5,
    stock: 15,
    pages: 616,
    language: 'English',
    publisher: "O'Reilly Media",
    accentColor: '#1e3a5f',
    featured: true,
    description:
      'An essential field guide to the principles behind reliable, scalable, and maintainable distributed systems. Covers storage engines, replication, partitioning, transactions, consensus, and stream processing with unmatched clarity.',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    publishYear: 2018,
    isbn: '978-0735211292',
    genre: 'Self-Help',
    price: 16.99,
    stock: 32,
    pages: 320,
    language: 'English',
    publisher: 'Avery',
    accentColor: '#1f4f46',
    featured: true,
    description:
      'A practical framework for reshaping everyday routines. Clear demonstrates how tiny, compounding adjustments—paired with thoughtful environment design—yield extraordinary long-term results.',
  },
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    publishYear: 1925,
    isbn: '978-0743273565',
    genre: 'Classic',
    price: 11.99,
    stock: 19,
    pages: 180,
    language: 'English',
    publisher: 'Scribner',
    accentColor: '#1a2d42',
    featured: false,
    description:
      'A luminous portrait of the Jazz Age told through the eyes of Nick Carraway, tracing the elusive millionaire Jay Gatsby and his obsessive pursuit of the American Dream on Long Island Sound.',
  },
  {
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    publishYear: 2021,
    isbn: '978-0593135204',
    genre: 'Sci-Fi & Fantasy',
    price: 17.5,
    stock: 21,
    pages: 496,
    language: 'English',
    publisher: 'Ballantine Books',
    accentColor: '#2c3e50',
    featured: true,
    description:
      'Ryland Grace wakes up alone aboard a starship millions of miles from Earth with no memory of how he got there—only the slow realization that he is humanity’s last hope against an extinction-level threat.',
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    publishYear: 2014,
    isbn: '978-0062316097',
    genre: 'History',
    price: 21.0,
    stock: 18,
    pages: 464,
    language: 'English',
    publisher: 'Harper',
    accentColor: '#7c2d12',
    featured: false,
    description:
      'From ancient foraging bands to modern global networks, Harari examines how cognitive, agricultural, and scientific revolutions transformed Homo sapiens into the dominant species on Earth.',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'David Thomas & Andrew Hunt',
    publishYear: 2019,
    isbn: '978-0135957059',
    genre: 'Technology',
    price: 39.99,
    stock: 12,
    pages: 352,
    language: 'English',
    publisher: 'Addison-Wesley',
    accentColor: '#3b3355',
    featured: false,
    description:
      'The 20th anniversary edition of the beloved software craftsmanship classic, updated for modern engineering teams with timeless lessons on orthogonality, tracer bullets, automation, and career growth.',
  },
  {
    title: 'Meditations',
    author: 'Marcus Aurelius',
    publishYear: 1990,
    isbn: '978-0812968255',
    genre: 'Philosophy',
    price: 12.5,
    stock: 28,
    pages: 254,
    language: 'English',
    publisher: 'Modern Library',
    accentColor: '#3f3f46',
    featured: false,
    description:
      'Private reflections written by a Roman emperor during military campaigns, offering calm, enduring guidance on duty, mortality, resilience, and living in harmony with what lies within our control.',
  },
  {
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    publishYear: 2019,
    isbn: '978-1250301697',
    genre: 'Mystery & Thriller',
    price: 14.99,
    stock: 4,
    pages: 336,
    language: 'English',
    publisher: 'Celadon Books',
    accentColor: '#4c1d24',
    featured: false,
    description:
      'Famous painter Alicia Berenson shoots her husband five times and never speaks another word. Criminal psychotherapist Theo Faber becomes obsessed with unraveling the motive behind her silence.',
  },
  {
    title: 'Clean Architecture',
    author: 'Robert C. Martin',
    publishYear: 2017,
    isbn: '978-0134494166',
    genre: 'Technology',
    price: 36.0,
    stock: 11,
    pages: 432,
    language: 'English',
    publisher: 'Pearson',
    accentColor: '#1e3a2f',
    featured: false,
    description:
      'A concise blueprint for building software systems that remain easy to change and test over decades, separating core business rules from frameworks, databases, and delivery mechanisms.',
  },
  {
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    publishYear: 2013,
    isbn: '978-0465050659',
    genre: 'Art & Design',
    price: 19.99,
    stock: 14,
    pages: 368,
    language: 'English',
    publisher: 'Basic Books',
    accentColor: '#0f4c5c',
    featured: true,
    description:
      'Why do some doors baffle us while great tools feel effortless? Norman unpacks affordances, signifiers, conceptual models, and feedback loops in a landmark study of human-centered design.',
  },
  {
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    publishYear: 2021,
    isbn: '978-0593318171',
    genre: 'Fiction',
    price: 16.0,
    stock: 16,
    pages: 320,
    language: 'English',
    publisher: 'Knopf',
    accentColor: '#8c4a27',
    featured: false,
    description:
      'Observed through the gentle eyes of Klara, an Artificial Friend waiting in a shop window, Ishiguro’s deeply moving novel asks what it truly means to love and be remembered.',
  },
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    publishYear: 2011,
    isbn: '978-0374533557',
    genre: 'Non-Fiction',
    price: 18.5,
    stock: 22,
    pages: 512,
    language: 'English',
    publisher: 'Farrar, Straus and Giroux',
    accentColor: '#2b4162',
    featured: false,
    description:
      'Nobel laureate Daniel Kahneman reveals the two systems that drive human judgment—fast intuition and slow deliberation—and exposes the cognitive biases that shape every decision we make.',
  },
  {
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    publishYear: 2011,
    isbn: '978-1451648539',
    genre: 'Biography',
    price: 22.99,
    stock: 9,
    pages: 656,
    language: 'English',
    publisher: 'Simon & Schuster',
    accentColor: '#27272a',
    featured: false,
    description:
      'Based on more than forty interviews with Jobs and over a hundred colleagues, Isaacson crafts an unvarnished portrait of an uncompromising visionary who revolutionized six industries.',
  },
  {
    title: 'Zero to One',
    author: 'Peter Thiel & Blake Masters',
    publishYear: 2014,
    isbn: '978-0804139298',
    genre: 'Business',
    price: 17.99,
    stock: 3,
    pages: 224,
    language: 'English',
    publisher: 'Crown Business',
    accentColor: '#1d4ed8',
    featured: false,
    description:
      'A sharp manifesto on building original companies that create entirely new value instead of competing in crowded markets—distilled from Thiel’s legendary Stanford startup seminar.',
  },
  {
    title: 'Cosmos',
    author: 'Carl Sagan',
    publishYear: 1980,
    isbn: '978-0345539434',
    genre: 'Science',
    price: 16.5,
    stock: 13,
    pages: 432,
    language: 'English',
    publisher: 'Ballantine Books',
    accentColor: '#1e293b',
    featured: true,
    description:
      'Carl Sagan weaves astronomy, biology, history, and poetry into an unforgettable voyage across fourteen billion years of cosmic evolution and human curiosity.',
  },
  {
    title: 'Milk and Honey',
    author: 'Rupi Kaur',
    publishYear: 2014,
    isbn: '978-1449474256',
    genre: 'Poetry',
    price: 13.49,
    stock: 27,
    pages: 208,
    language: 'English',
    publisher: 'Andrews McMeel',
    accentColor: '#5c4033',
    featured: false,
    description:
      'A stark, intimate collection of poetry and prose divided into four chapters exploring hurt, love, breaking, and healing, accompanied by the author’s minimalist line illustrations.',
  },
  {
    title: '1984',
    author: 'George Orwell',
    publishYear: 1949,
    isbn: '978-0451524935',
    genre: 'Classic',
    price: 10.99,
    stock: 0,
    pages: 328,
    language: 'English',
    publisher: 'Signet Classics',
    accentColor: '#7f1d1d',
    featured: false,
    description:
      'Orwell’s chilling dystopian masterpiece follows Winston Smith as he quietly rebels against the omnipresent Party, Big Brother, and the systematic erasure of truth.',
  },
];

export const seedDatabase = async ({ quiet = false } = {}) => {
  const log = (...args) => {
    if (!quiet) console.log(...args);
  };

  // Seed admin user
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Password123';
  const readerPassword = process.env.SEED_READER_PASSWORD || 'Password123';

  if (process.env.NODE_ENV === 'production' && (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_READER_PASSWORD)) {
    throw new Error('Set SEED_ADMIN_PASSWORD and SEED_READER_PASSWORD before seeding in production.');
  }

  let admin = await User.findOne({ email: 'admin@foliobooks.com' });
  if (!admin) {
    admin = await User.create({
      name: 'Eleanor Vance',
      email: 'admin@foliobooks.com',
      password: adminPassword,
      role: 'admin',
      phone: '+1 (555) 201-4400',
    });
    log('[SEED] Created admin account: admin@foliobooks.com');
  }

  // Seed demo reader user
  let reader = await User.findOne({ email: 'reader@foliobooks.com' });
  if (!reader) {
    reader = await User.create({
      name: 'Marcus Chen',
      email: 'reader@foliobooks.com',
      password: readerPassword,
      role: 'user',
      phone: '+1 (555) 892-1140',
      defaultAddress: {
        street: '742 Evergreen Terrace',
        city: 'Portland',
        state: 'OR',
        postalCode: '97205',
        country: 'United States',
      },
    });
    log('[SEED] Created reader account: reader@foliobooks.com');
  }

  // Seed books
  const existingBooksCount = await Book.countDocuments();
  let books;
  if (existingBooksCount === 0) {
    books = await Book.insertMany(
      SEED_BOOKS.map((b) => ({ ...b, createdBy: admin._id }))
    );
    log(`[SEED] Inserted ${books.length} books`);
  } else {
    books = await Book.find().sort({ createdAt: 1 });
    log(`[SEED] Skipped books (${existingBooksCount} already present)`);
  }

  // Seed wishlist for demo reader
  if (reader.wishlist.length === 0 && books.length >= 3) {
    reader.wishlist = [books[0]._id, books[10]._id];
    await reader.save();
  }

  // Seed reviews
  const existingReviews = await Review.countDocuments();
  if (existingReviews === 0 && books.length >= 6) {
    const sampleReviews = [
      {
        book: books[0]._id,
        user: reader._id,
        userName: reader.name,
        rating: 5,
        title: 'Unmatched worldbuilding',
        comment: 'Still breathtaking decades later. The politics and ecology feel completely lived-in.',
      },
      {
        book: books[1]._id,
        user: reader._id,
        userName: reader.name,
        rating: 5,
        title: 'Every backend engineer should read this',
        comment: 'Clearest explanation of replication, consensus, and data modeling I have ever come across.',
      },
      {
        book: books[2]._id,
        user: admin._id,
        userName: admin.name,
        rating: 4,
        title: 'Practical and motivating',
        comment: 'Straightforward strategies you can apply the same afternoon you read them.',
      },
      {
        book: books[4]._id,
        user: admin._id,
        userName: admin.name,
        rating: 5,
        title: 'Pure page-turning joy',
        comment: 'Warm, funny, scientifically grounded, and genuinely moving by the final chapters.',
      },
      {
        book: books[10]._id,
        user: reader._id,
        userName: reader.name,
        rating: 5,
        title: 'Changes how you see everyday objects',
        comment: 'A must-read classic whether you design apps, hardware, or physical spaces.',
      },
      {
        book: books[15]._id,
        user: admin._id,
        userName: admin.name,
        rating: 5,
        title: 'Wonder on every page',
        comment: 'Sagan’s voice remains unmatched for blending rigorous science with poetic clarity.',
      },
    ];

    for (const r of sampleReviews) {
      await Review.create(r);
      await Review.recalculateBookRating(r.book);
    }
    log(`[SEED] Inserted ${sampleReviews.length} reviews`);
  }

  // Seed sample orders for dashboard analytics
  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0 && books.length >= 4) {
    const sampleOrders = [
      {
        orderNumber: 'FL-261201-A91C2B',
        user: reader._id,
        items: [
          {
            book: books[0]._id,
            title: books[0].title,
            author: books[0].author,
            coverImage: books[0].coverImage || '',
            accentColor: books[0].accentColor,
            price: books[0].price,
            quantity: 1,
          },
          {
            book: books[1]._id,
            title: books[1].title,
            author: books[1].author,
            coverImage: books[1].coverImage || '',
            accentColor: books[1].accentColor,
            price: books[1].price,
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: 'Marcus Chen',
          street: '742 Evergreen Terrace',
          city: 'Portland',
          state: 'OR',
          postalCode: '97205',
          country: 'United States',
          phone: '+1 (555) 892-1140',
        },
        paymentMethod: 'card',
        paymentStatus: 'paid',
        subtotal: 63.49,
        shipping: 0,
        tax: 5.08,
        total: 68.57,
        status: 'delivered',
      },
      {
        orderNumber: 'FL-261210-B72E4D',
        user: reader._id,
        items: [
          {
            book: books[2]._id,
            title: books[2].title,
            author: books[2].author,
            coverImage: books[2].coverImage || '',
            accentColor: books[2].accentColor,
            price: books[2].price,
            quantity: 2,
          },
        ],
        shippingAddress: {
          fullName: 'Marcus Chen',
          street: '742 Evergreen Terrace',
          city: 'Portland',
          state: 'OR',
          postalCode: '97205',
          country: 'United States',
          phone: '+1 (555) 892-1140',
        },
        paymentMethod: 'card',
        paymentStatus: 'paid',
        subtotal: 33.98,
        shipping: 5.99,
        tax: 2.72,
        total: 42.69,
        status: 'shipped',
      },
    ];

    await Order.insertMany(sampleOrders);
    log(`[SEED] Inserted ${sampleOrders.length} sample orders`);
  }

  return { admin, reader, books };
};
