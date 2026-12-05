const ALLOWED_DEPARTMENTS = new Map([
  ['furniture', 'Furniture'],
  ['appliances', 'Appliances']
]);

const ALLOWED_PAYMENT_METHODS = ['UPI', 'Credit Card', 'Debit Card'];
const ALLOWED_ORDER_STATUSES = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function hasField(obj, field) {
  return Object.prototype.hasOwnProperty.call(obj, field) && obj[field] !== undefined;
}

function normalizeDesigner(designer, errors) {
  if (isNonEmptyString(designer)) {
    return {
      name: designer.trim(),
      studio: 'Independent Studio',
      email: ''
    };
  }
  if (isPlainObject(designer) && isNonEmptyString(designer.name)) {
    return {
      name: designer.name.trim(),
      studio: isNonEmptyString(designer.studio) ? designer.studio.trim() : 'Independent Studio',
      email: isNonEmptyString(designer.email) ? designer.email.trim() : ''
    };
  }
  errors.push('designer must be a non-empty string or object with a name field');
  return null;
}

function normalizeOrderItems(items, errors) {
  if (!Array.isArray(items) || items.length === 0) {
    errors.push('items must be a non-empty array');
    return null;
  }

  const normalized = [];
  items.forEach((item, index) => {
    if (!isPlainObject(item) || !isNonEmptyString(item.name)) {
      errors.push(`items[${index}].name is required`);
    }
    const qty = Number(item && item.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      errors.push(`items[${index}].quantity must be a positive integer`);
    }
    const itemPrice = Number(item && item.price);
    if (!Number.isFinite(itemPrice) || itemPrice < 0) {
      errors.push(`items[${index}].price must be a non-negative number`);
    }
    if (isPlainObject(item) && isNonEmptyString(item.name)) {
      normalized.push({
        productId: isNonEmptyString(item.productId) ? item.productId.trim() : '',
        name: item.name.trim(),
        quantity: qty,
        price: itemPrice
      });
    }
  });

  return normalized;
}

function parsePositiveNumber(value) {
  const parsed = typeof value === 'number' || isNonEmptyString(value) ? Number(value) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Validate and normalize payload for POST /api/designs.
 */
function validateDesignPayload(body) {
  if (!isPlainObject(body)) {
    return { value: null, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const { title, category, style, designer, imageUrl, description, hotspots } = body;

  if (!isNonEmptyString(title)) {
    errors.push('title is required and must be a non-empty string');
  }
  if (!isNonEmptyString(category)) {
    errors.push('category is required and must be a non-empty string');
  }
  if (!isNonEmptyString(imageUrl)) {
    errors.push('imageUrl is required and must be a non-empty string');
  }

  const normalizedDesigner = normalizeDesigner(designer, errors);

  if (hotspots !== undefined && !Array.isArray(hotspots)) {
    errors.push('hotspots must be an array when provided');
  }

  if (errors.length > 0) {
    return { value: null, errors };
  }

  return {
    value: {
      title: title.trim(),
      category: category.trim(),
      style: isNonEmptyString(style) ? style.trim() : category.trim(),
      designer: normalizedDesigner,
      imageUrl: imageUrl.trim(),
      description: isNonEmptyString(description) ? description.trim() : '',
      hotspots: Array.isArray(hotspots) ? hotspots : []
    },
    errors: []
  };
}

/**
 * Validate and normalize full or partial update payloads for PUT /api/designs/:id.
 */
function validateDesignUpdatePayload(body) {
  if (!isPlainObject(body)) {
    return { value: null, errors: ['Request body must be a JSON object'] };
  }

  const updatableFields = ['title', 'category', 'style', 'designer', 'imageUrl', 'description', 'hotspots'];
  const provided = updatableFields.filter((field) => hasField(body, field));
  if (provided.length === 0) {
    return { value: null, errors: ['Provide at least one design field to update'] };
  }

  const errors = [];
  const updates = {};

  if (hasField(body, 'title')) {
    if (!isNonEmptyString(body.title)) errors.push('title must be a non-empty string');
    else updates.title = body.title.trim();
  }
  if (hasField(body, 'category')) {
    if (!isNonEmptyString(body.category)) errors.push('category must be a non-empty string');
    else updates.category = body.category.trim();
  }
  if (hasField(body, 'style')) {
    if (!isNonEmptyString(body.style)) errors.push('style must be a non-empty string');
    else updates.style = body.style.trim();
  }
  if (hasField(body, 'designer')) {
    const normalizedDesigner = normalizeDesigner(body.designer, errors);
    if (normalizedDesigner) updates.designer = normalizedDesigner;
  }
  if (hasField(body, 'imageUrl')) {
    if (!isNonEmptyString(body.imageUrl)) errors.push('imageUrl must be a non-empty string');
    else updates.imageUrl = body.imageUrl.trim();
  }
  if (hasField(body, 'description')) {
    if (typeof body.description !== 'string') errors.push('description must be a string');
    else updates.description = body.description.trim();
  }
  if (hasField(body, 'hotspots')) {
    if (!Array.isArray(body.hotspots)) errors.push('hotspots must be an array');
    else updates.hotspots = body.hotspots;
  }

  return errors.length > 0 ? { value: null, errors } : { value: updates, errors: [] };
}

/**
 * Validate and normalize payload for POST /api/products.
 */
function validateProductPayload(body) {
  if (!isPlainObject(body)) {
    return { value: null, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const {
    name,
    department,
    category,
    style,
    price,
    currency,
    inStock,
    imageUrl,
    description,
    specifications
  } = body;

  if (!isNonEmptyString(name)) {
    errors.push('name is required and must be a non-empty string');
  }

  const normalizedDepartment = isNonEmptyString(department)
    ? ALLOWED_DEPARTMENTS.get(department.trim().toLowerCase())
    : null;
  if (!normalizedDepartment) {
    errors.push('department is required and must be either "Furniture" or "Appliances"');
  }

  if (!isNonEmptyString(category)) {
    errors.push('category is required and must be a non-empty string');
  }

  const parsedPrice = parsePositiveNumber(price);
  if (parsedPrice === null) {
    errors.push('price is required and must be a positive number');
  }

  if (errors.length > 0) {
    return { value: null, errors };
  }

  return {
    value: {
      name: name.trim(),
      department: normalizedDepartment,
      category: category.trim(),
      style: isNonEmptyString(style) ? style.trim() : 'Modern',
      price: parsedPrice,
      currency: isNonEmptyString(currency) ? currency.trim().toUpperCase() : 'USD',
      inStock: typeof inStock === 'boolean' ? inStock : true,
      imageUrl: isNonEmptyString(imageUrl) ? imageUrl.trim() : '',
      description: isNonEmptyString(description) ? description.trim() : '',
      specifications: isPlainObject(specifications) ? specifications : {}
    },
    errors: []
  };
}

/**
 * Validate and normalize full or partial update payloads for PUT /api/products/:id.
 */
function validateProductUpdatePayload(body) {
  if (!isPlainObject(body)) {
    return { value: null, errors: ['Request body must be a JSON object'] };
  }

  const updatableFields = [
    'name',
    'department',
    'category',
    'style',
    'price',
    'inStock',
    'imageUrl',
    'description',
    'specifications'
  ];
  const provided = updatableFields.filter((field) => hasField(body, field));
  if (provided.length === 0) {
    return { value: null, errors: ['Provide at least one product field to update'] };
  }

  const errors = [];
  const updates = {};

  if (hasField(body, 'name')) {
    if (!isNonEmptyString(body.name)) errors.push('name must be a non-empty string');
    else updates.name = body.name.trim();
  }
  if (hasField(body, 'department')) {
    const normalizedDepartment = isNonEmptyString(body.department)
      ? ALLOWED_DEPARTMENTS.get(body.department.trim().toLowerCase())
      : null;
    if (!normalizedDepartment) errors.push('department must be either "Furniture" or "Appliances"');
    else updates.department = normalizedDepartment;
  }
  if (hasField(body, 'category')) {
    if (!isNonEmptyString(body.category)) errors.push('category must be a non-empty string');
    else updates.category = body.category.trim();
  }
  if (hasField(body, 'style')) {
    if (!isNonEmptyString(body.style)) errors.push('style must be a non-empty string');
    else updates.style = body.style.trim();
  }
  if (hasField(body, 'price')) {
    const parsedPrice = parsePositiveNumber(body.price);
    if (parsedPrice === null) errors.push('price must be a positive number');
    else updates.price = parsedPrice;
  }
  if (hasField(body, 'inStock')) {
    if (typeof body.inStock !== 'boolean') errors.push('inStock must be a boolean');
    else updates.inStock = body.inStock;
  }
  if (hasField(body, 'imageUrl')) {
    if (typeof body.imageUrl !== 'string') errors.push('imageUrl must be a string');
    else updates.imageUrl = body.imageUrl.trim();
  }
  if (hasField(body, 'description')) {
    if (typeof body.description !== 'string') errors.push('description must be a string');
    else updates.description = body.description.trim();
  }
  if (hasField(body, 'specifications')) {
    if (!isPlainObject(body.specifications)) errors.push('specifications must be a JSON object');
    else updates.specifications = body.specifications;
  }

  return errors.length > 0 ? { value: null, errors } : { value: updates, errors: [] };
}

/**
 * Validate and normalize payload for POST /api/orders.
 */
function validateOrderPayload(body) {
  if (!isPlainObject(body)) {
    return { value: null, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const { customerName, email, items, paymentMethod, totalAmount } = body;

  if (!isNonEmptyString(customerName)) {
    errors.push('customerName is required and must be a non-empty string');
  }

  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    errors.push('email is required and must be a valid email address');
  }

  const normalizedItems = normalizeOrderItems(items, errors);

  if (!isNonEmptyString(paymentMethod) || !ALLOWED_PAYMENT_METHODS.includes(paymentMethod.trim())) {
    errors.push(`paymentMethod must be one of: ${ALLOWED_PAYMENT_METHODS.join(', ')}`);
  }

  const parsedTotal = parsePositiveNumber(totalAmount);
  if (parsedTotal === null) {
    errors.push('totalAmount is required and must be a positive number');
  }

  if (errors.length > 0) {
    return { value: null, errors };
  }

  return {
    value: {
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
      items: normalizedItems,
      paymentMethod: paymentMethod.trim(),
      totalAmount: parsedTotal,
      status: 'confirmed'
    },
    errors: []
  };
}

/**
 * Validate and normalize full or partial update payloads for PUT /api/orders/:id.
 */
function validateOrderUpdatePayload(body) {
  if (!isPlainObject(body)) {
    return { value: null, errors: ['Request body must be a JSON object'] };
  }

  const updatableFields = ['customerName', 'email', 'items', 'paymentMethod', 'totalAmount', 'status'];
  const provided = updatableFields.filter((field) => hasField(body, field));
  if (provided.length === 0) {
    return { value: null, errors: ['Provide at least one order field to update'] };
  }

  const errors = [];
  const updates = {};

  if (hasField(body, 'customerName')) {
    if (!isNonEmptyString(body.customerName)) errors.push('customerName must be a non-empty string');
    else updates.customerName = body.customerName.trim();
  }
  if (hasField(body, 'email')) {
    if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
      errors.push('email must be a valid email address');
    } else {
      updates.email = body.email.trim().toLowerCase();
    }
  }
  if (hasField(body, 'items')) {
    const normalizedItems = normalizeOrderItems(body.items, errors);
    if (normalizedItems) updates.items = normalizedItems;
  }
  if (hasField(body, 'paymentMethod')) {
    if (!isNonEmptyString(body.paymentMethod) || !ALLOWED_PAYMENT_METHODS.includes(body.paymentMethod.trim())) {
      errors.push(`paymentMethod must be one of: ${ALLOWED_PAYMENT_METHODS.join(', ')}`);
    } else {
      updates.paymentMethod = body.paymentMethod.trim();
    }
  }
  if (hasField(body, 'totalAmount')) {
    const parsedTotal = parsePositiveNumber(body.totalAmount);
    if (parsedTotal === null) errors.push('totalAmount must be a positive number');
    else updates.totalAmount = parsedTotal;
  }
  if (hasField(body, 'status')) {
    const normalizedStatus = isNonEmptyString(body.status) ? body.status.trim().toLowerCase() : '';
    if (!ALLOWED_ORDER_STATUSES.includes(normalizedStatus)) {
      errors.push(`status must be one of: ${ALLOWED_ORDER_STATUSES.join(', ')}`);
    } else {
      updates.status = normalizedStatus;
    }
  }

  return errors.length > 0 ? { value: null, errors } : { value: updates, errors: [] };
}

module.exports = {
  validateDesignPayload,
  validateDesignUpdatePayload,
  validateProductPayload,
  validateProductUpdatePayload,
  validateOrderPayload,
  validateOrderUpdatePayload
};
