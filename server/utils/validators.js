const ALLOWED_DEPARTMENTS = new Map([
  ['furniture', 'Furniture'],
  ['appliances', 'Appliances']
]);

const ALLOWED_PAYMENT_METHODS = ['UPI', 'Credit Card', 'Debit Card'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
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

  let normalizedDesigner = null;
  if (isNonEmptyString(designer)) {
    normalizedDesigner = {
      name: designer.trim(),
      studio: 'Independent Studio',
      email: ''
    };
  } else if (isPlainObject(designer) && isNonEmptyString(designer.name)) {
    normalizedDesigner = {
      name: designer.name.trim(),
      studio: isNonEmptyString(designer.studio) ? designer.studio.trim() : 'Independent Studio',
      email: isNonEmptyString(designer.email) ? designer.email.trim() : ''
    };
  } else {
    errors.push('designer is required (non-empty string or object with a name field)');
  }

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

  const parsedPrice = typeof price === 'number' || isNonEmptyString(price) ? Number(price) : NaN;
  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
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

  if (!Array.isArray(items) || items.length === 0) {
    errors.push('items is required and must be a non-empty array');
  } else {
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
    });
  }

  if (!isNonEmptyString(paymentMethod) || !ALLOWED_PAYMENT_METHODS.includes(paymentMethod.trim())) {
    errors.push(`paymentMethod must be one of: ${ALLOWED_PAYMENT_METHODS.join(', ')}`);
  }

  const parsedTotal =
    typeof totalAmount === 'number' || isNonEmptyString(totalAmount) ? Number(totalAmount) : NaN;
  if (!Number.isFinite(parsedTotal) || parsedTotal <= 0) {
    errors.push('totalAmount is required and must be a positive number');
  }

  if (errors.length > 0) {
    return { value: null, errors };
  }

  return {
    value: {
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
      items: items.map((item) => ({
        productId: isNonEmptyString(item.productId) ? item.productId.trim() : '',
        name: item.name.trim(),
        quantity: Number(item.quantity),
        price: Number(item.price)
      })),
      paymentMethod: paymentMethod.trim(),
      totalAmount: parsedTotal,
      status: 'confirmed'
    },
    errors: []
  };
}

module.exports = {
  validateDesignPayload,
  validateProductPayload,
  validateOrderPayload
};
