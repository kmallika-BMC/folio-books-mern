import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-automated-tests-only-12345';

const { createApp } = await import('../src/app.js');
const { seedDatabase } = await import('../src/scripts/seedData.js');

let mongoServer;
let app;
let adminToken;
let userToken;
let seededBookId;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  const seeded = await seedDatabase({ quiet: true });
  seededBookId = seeded.books[0]._id.toString();
  app = createApp();

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@foliobooks.com', password: 'Password123' });
  adminToken = adminLogin.body.token;

  const userLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'reader@foliobooks.com', password: 'Password123' });
  userToken = userLogin.body.token;
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe('Health & Error Handling', () => {
  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'healthy');
    assert.equal(res.body.database, 'connected');
  });

  it('returns 404 for unknown API route', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('returns 400 for malformed ObjectId', async () => {
    const res = await request(app).get('/api/books/not-a-valid-id');
    assert.equal(res.status, 400);
  });
});

describe('Authentication & RBAC', () => {
  it('registers a new customer account', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'Password123',
    });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'user');
    assert.equal(res.body.user.password, undefined);
  });

  it('rejects duplicate email registration with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ada Duplicate',
      email: 'ada@example.com',
      password: 'Password123',
    });
    assert.equal(res.status, 409);
  });

  it('rejects wrong password with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'reader@foliobooks.com',
      password: 'WrongPassword1',
    });
    assert.equal(res.status, 401);
  });

  it('GET /api/auth/me returns current authenticated user', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, 'reader@foliobooks.com');
  });

  it('blocks non-admin user from admin dashboard', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(res.status, 403);
  });

  it('allows admin to fetch dashboard metrics and analytics aggregations', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.metrics.totalBooks >= 18);
    assert.ok(Array.isArray(res.body.data.bestSellingBooks));
    assert.ok(res.body.data.bestSellingBooks.length >= 1);
    assert.ok(Array.isArray(res.body.data.monthlySales));
    assert.ok(res.body.data.monthlySales.length >= 1);
  });
});

describe('Books CRUD, Search, Filter & Reviews', () => {
  let createdBookId;

  it('lists books with pagination metadata', async () => {
    const res = await request(app).get('/api/books?page=1&limit=6');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 6);
    assert.ok(res.body.total >= 18);
    assert.ok(res.body.totalPages >= 3);
  });

  it('searches books by title or author', async () => {
    const res = await request(app).get('/api/books?q=Kleppmann');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 1);
    assert.match(res.body.data[0].title, /Data-Intensive/);
  });

  it('filters books by genre and sorts by price_asc', async () => {
    const res = await request(app).get('/api/books?genre=Technology&sort=price_asc');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.length >= 2);
    assert.ok(res.body.data[0].price <= res.body.data[1].price);
  });

  it('rejects book creation by non-admin with 403', async () => {
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'Unauthorized Book', author: 'Nobody', publishYear: 2024 });
    assert.equal(res.status, 403);
  });

  it('validates required book fields with 400', async () => {
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: '', publishYear: 900 });
    assert.equal(res.status, 400);
  });

  it('creates, updates, reviews, and deletes a book', async () => {
    const createRes = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Refactoring',
        author: 'Martin Fowler',
        publishYear: 2018,
        genre: 'Technology',
        price: 42.0,
        stock: 7,
        isbn: '978-0134757599',
        description: 'Improving the design of existing code.',
      });
    assert.equal(createRes.status, 201);
    createdBookId = createRes.body.data._id;

    const updateRes = await request(app)
      .put(`/api/books/${createdBookId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 38.5, stock: 9 });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.price, 38.5);

    const reviewRes = await request(app)
      .post(`/api/books/${createdBookId}/reviews`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ rating: 5, title: 'Timeless', comment: 'Super practical refactoring catalog.' });
    assert.equal(reviewRes.status, 201);
    assert.equal(reviewRes.body.bookStats.rating, 5);
    assert.equal(reviewRes.body.bookStats.numReviews, 1);

    const deleteRes = await request(app)
      .delete(`/api/books/${createdBookId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(deleteRes.status, 200);
  });

  it('validates book query parameters with 400 and handles empty search results', async () => {
    const badRange = await request(app).get('/api/books?minPrice=50&maxPrice=10');
    assert.equal(badRange.status, 400);

    const badSort = await request(app).get('/api/books?sort=invalid_sort');
    assert.equal(badSort.status, 400);

    const emptyRes = await request(app).get('/api/books?q=zzzznoexactbookmatch999');
    assert.equal(emptyRes.status, 200);
    assert.equal(emptyRes.body.data.length, 0);
    assert.equal(emptyRes.body.total, 0);
  });

  it('toggles wishlist and removes book via DELETE without duplicates', async () => {
    const res1 = await request(app)
      .post(`/api/auth/wishlist/${seededBookId}`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(res1.status, 200);

    const delRes = await request(app)
      .delete(`/api/auth/wishlist/${seededBookId}`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(delRes.status, 200);
    assert.equal(
      delRes.body.wishlist.some((id) => id === seededBookId),
      false
    );

    const addBack = await request(app)
      .post(`/api/auth/wishlist/${seededBookId}`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(addBack.status, 200);
    assert.equal(addBack.body.wishlisted, true);
    const occurrences = addBack.body.wishlist.filter((id) => id === seededBookId).length;
    assert.equal(occurrences, 1);
  });
});

describe('Orders & Stock Integrity', () => {
  it('places an order, computes totals server-side, decrements stock, and restocks on cancel', async () => {
    const beforeBook = await request(app).get(`/api/books/${seededBookId}`);
    const initialStock = beforeBook.body.data.stock;

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        items: [{ bookId: seededBookId, quantity: 2 }],
        shippingAddress: {
          fullName: 'Marcus Chen',
          street: '742 Evergreen Terrace',
          city: 'Portland',
          state: 'OR',
          postalCode: '97205',
          country: 'United States',
        },
        paymentMethod: 'card',
      });

    assert.equal(orderRes.status, 201);
    const order = orderRes.body.data;
    assert.equal(order.subtotal, Number((beforeBook.body.data.price * 2).toFixed(2)));
    assert.ok(order.total > order.subtotal);

    const afterOrderBook = await request(app).get(`/api/books/${seededBookId}`);
    assert.equal(afterOrderBook.body.data.stock, initialStock - 2);

    const cancelRes = await request(app)
      .patch(`/api/orders/${order._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'cancelled' });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.paymentStatus, 'refunded');

    const afterCancelBook = await request(app).get(`/api/books/${seededBookId}`);
    assert.equal(afterCancelBook.body.data.stock, initialStock);
  });

  it('allows customer to cancel own processing order, restocks items, and blocks cancelling shipped orders', async () => {
    const beforeBook = await request(app).get(`/api/books/${seededBookId}`);
    const initialStock = beforeBook.body.data.stock;

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        items: [{ bookId: seededBookId, quantity: 1 }],
        shippingAddress: {
          fullName: 'Marcus Chen',
          street: '742 Evergreen Terrace',
          city: 'Portland',
          state: 'OR',
          postalCode: '97205',
          country: 'United States',
        },
        paymentMethod: 'card',
      });
    assert.equal(orderRes.status, 201);
    const orderId = orderRes.body.data._id;

    // Customer cancels own processing order
    const cancelRes = await request(app)
      .patch(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.status, 'cancelled');
    assert.equal(cancelRes.body.data.paymentStatus, 'refunded');

    const afterCancelBook = await request(app).get(`/api/books/${seededBookId}`);
    assert.equal(afterCancelBook.body.data.stock, initialStock);

    // Second cancel attempt returns 409 conflict
    const secondCancel = await request(app)
      .patch(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(secondCancel.status, 409);

    // Admin ships another order; customer cannot cancel shipped order
    const shippedOrderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        items: [{ bookId: seededBookId, quantity: 1 }],
        shippingAddress: {
          fullName: 'Marcus Chen',
          street: '742 Evergreen Terrace',
          city: 'Portland',
          state: 'OR',
          postalCode: '97205',
          country: 'United States',
        },
        paymentMethod: 'card',
      });
    const shippedId = shippedOrderRes.body.data._id;

    await request(app)
      .patch(`/api/orders/${shippedId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'shipped' });

    const blockedCancel = await request(app)
      .patch(`/api/orders/${shippedId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(blockedCancel.status, 409);
  });
});
