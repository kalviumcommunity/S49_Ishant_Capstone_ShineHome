const {
  validateDesignPayload,
  validateProductPayload,
  validateProductUpdatePayload,
  validateOrderPayload,
  validateOrderUpdatePayload
} = require('../utils/validators');

describe('ShineHome Input Validators', () => {
  describe('validateDesignPayload', () => {
    it('accepts a valid design payload and normalizes string designer input', () => {
      const result = validateDesignPayload({
        title: '  Minimalist Kyoto Studio  ',
        category: 'Japandi',
        designer: 'Kenji Takahashi',
        imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0'
      });

      expect(result.errors).toEqual([]);
      expect(result.value).toMatchObject({
        title: 'Minimalist Kyoto Studio',
        category: 'Japandi',
        style: 'Japandi',
        designer: {
          name: 'Kenji Takahashi',
          studio: 'Independent Studio',
          email: ''
        }
      });
    });

    it('rejects a design payload missing required fields', () => {
      const result = validateDesignPayload({ title: '' });

      expect(result.value).toBeNull();
      expect(result.errors).toEqual(
        expect.arrayContaining([
          'title is required and must be a non-empty string',
          'category is required and must be a non-empty string',
          'imageUrl is required and must be a non-empty string',
          'designer must be a non-empty string or object with a name field'
        ])
      );
    });
  });

  describe('validateProductPayload & validateProductUpdatePayload', () => {
    it('normalizes valid product department casing and defaults', () => {
      const result = validateProductPayload({
        name: 'Kanso Oak Bench',
        department: 'furniture',
        category: 'Seating',
        price: 279
      });

      expect(result.errors).toEqual([]);
      expect(result.value).toMatchObject({
        name: 'Kanso Oak Bench',
        department: 'Furniture',
        category: 'Seating',
        price: 279,
        currency: 'USD',
        inStock: true
      });
    });

    it('rejects negative product prices and unsupported departments', () => {
      const result = validateProductPayload({
        name: 'Faulty Lamp',
        department: 'Outdoors',
        category: 'Lighting',
        price: -50
      });

      expect(result.value).toBeNull();
      expect(result.errors).toEqual(
        expect.arrayContaining([
          'department is required and must be either "Furniture" or "Appliances"',
          'price is required and must be a positive number'
        ])
      );
    });

    it('rejects empty product update payloads', () => {
      const result = validateProductUpdatePayload({});

      expect(result.value).toBeNull();
      expect(result.errors).toContain('Provide at least one product field to update');
    });
  });

  describe('validateOrderPayload & validateOrderUpdatePayload', () => {
    it('accepts a valid order payload with supported paymentMethod', () => {
      const result = validateOrderPayload({
        customerName: 'Ishant Verma',
        email: 'Ishant@Example.com',
        items: [{ name: 'Walnut Coffee Table', quantity: 1, price: 349 }],
        paymentMethod: 'UPI',
        totalAmount: 349
      });

      expect(result.errors).toEqual([]);
      expect(result.value).toMatchObject({
        customerName: 'Ishant Verma',
        email: 'ishant@example.com',
        paymentMethod: 'UPI',
        totalAmount: 349,
        status: 'confirmed'
      });
    });

    it('rejects unsupported payment methods and invalid order update statuses', () => {
      const createResult = validateOrderPayload({
        customerName: 'Ishant Verma',
        email: 'invalid-email',
        items: [],
        paymentMethod: 'Cash',
        totalAmount: 0
      });

      expect(createResult.value).toBeNull();
      expect(createResult.errors).toEqual(
        expect.arrayContaining([
          'email is required and must be a valid email address',
          'items must be a non-empty array',
          'paymentMethod must be one of: UPI, Credit Card, Debit Card',
          'totalAmount is required and must be a positive number'
        ])
      );

      const updateResult = validateOrderUpdatePayload({ status: 'lost-in-transit' });
      expect(updateResult.value).toBeNull();
      expect(updateResult.errors).toContain(
        'status must be one of: confirmed, processing, shipped, delivered, cancelled'
      );
    });
  });
});
