const request = require('supertest');
const app = require('../server');

describe('ShineHome REST API Endpoints', () => {
  describe('GET /api/health', () => {
    it('returns 200 OK with status "ok" and database state', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(typeof res.body.timestamp).toBe('string');
      expect(res.body.dbState).toBe('in-memory-fallback');
    });
  });

  describe('GET /api/designs', () => {
    it('returns 200 OK with a non-empty array of interior designs', async () => {
      const res = await request(app).get('/api/designs');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.count).toBe(res.body.data.length);
    });

    it('filters designs by category and search query parameters', async () => {
      const res = await request(app).get('/api/designs?category=Japandi&search=Kyoto');

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].title).toContain('Kyoto');
    });
  });

  describe('POST /api/products', () => {
    it('creates a valid product and returns 201 Created', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({
          name: 'Shoji Minimalist Floor Lamp',
          department: 'Appliances',
          category: 'Lighting',
          style: 'Japandi',
          price: 185
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        name: 'Shoji Minimalist Floor Lamp',
        department: 'Appliances',
        category: 'Lighting',
        price: 185
      });
      expect(res.body.data._id).toMatch(/^[0-9a-fA-F]{24}$/);
    });

    it('rejects negative product prices with 400 Bad Request', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({
          name: 'Invalid Price Chair',
          department: 'Furniture',
          category: 'Seating',
          price: -99
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Validation failed');
      expect(res.body.details).toContain('price is required and must be a positive number');
    });
  });

  describe('PUT /api/orders/:id', () => {
    it('updates an existing order status and returns 200 OK', async () => {
      const createRes = await request(app)
        .post('/api/orders')
        .send({
          customerName: 'Ishant Verma',
          email: 'ishant@example.com',
          items: [{ name: 'Kyoto Low Walnut Coffee Table', quantity: 1, price: 349 }],
          paymentMethod: 'Debit Card',
          totalAmount: 349
        });

      expect(createRes.status).toBe(201);
      const createdId = createRes.body.data._id;

      const updateRes = await request(app)
        .put(`/api/orders/${createdId}`)
        .send({ status: 'shipped' });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.message).toBe('Order updated');
      expect(updateRes.body.data.status).toBe('shipped');
    });

    it('returns 404 Not Found for a non-existent valid order ID', async () => {
      const res = await request(app)
        .put('/api/orders/66a100000000000000009999')
        .send({ status: 'cancelled' });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Order not found');
    });
  });

  describe('POST /api/ai/autocomplete', () => {
    it('returns 200 OK with relevant AI autocomplete suggestions', async () => {
      const res = await request(app)
        .post('/api/ai/autocomplete')
        .send({ query: 'Japandi' });

      expect(res.status).toBe(200);
      expect(res.body.query).toBe('Japandi');
      expect(['llm', 'ai-semantic-fallback']).toContain(res.body.source);
      expect(Array.isArray(res.body.suggestions)).toBe(true);
      expect(res.body.suggestions.length).toBeGreaterThanOrEqual(4);
      expect(res.body.suggestions[0]).toHaveProperty('phrase');
      expect(res.body.suggestions[0]).toHaveProperty('category');
    });

    it('supports GET /api/ai/autocomplete?q=... and rejects empty queries with 400', async () => {
      const getRes = await request(app).get('/api/ai/autocomplete?q=brass%20lamp');
      expect(getRes.status).toBe(200);
      expect(Array.isArray(getRes.body.suggestions)).toBe(true);

      const badRes = await request(app)
        .post('/api/ai/autocomplete')
        .send({ query: '   ' });
      expect(badRes.status).toBe(400);
      expect(badRes.body.error).toBeDefined();
    });
  });
});
