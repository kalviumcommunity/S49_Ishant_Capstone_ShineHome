const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

/**
 * Validate whether an identifier matches MongoDB's 24-character hex ObjectId format.
 */
function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_REGEX.test(id);
}

/**
 * Escape special regular expression characters in user-supplied query text.
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Build a case-insensitive exact-match RegExp for MongoDB string filters.
 */
function exactInsensitiveRegex(value) {
  return new RegExp(`^${escapeRegex(String(value).trim())}$`, 'i');
}

/**
 * Check case-insensitive string equality between a field value and a filter value.
 */
function matchesExactFilter(fieldValue, filterValue) {
  if (filterValue === undefined || String(filterValue).trim() === '') {
    return true;
  }
  return String(fieldValue || '').trim().toLowerCase() === String(filterValue).trim().toLowerCase();
}

/**
 * Parse and validate an optional maxPrice query parameter.
 */
function parseMaxPrice(rawMaxPrice) {
  if (rawMaxPrice === undefined || String(rawMaxPrice).trim() === '') {
    return { value: null, error: null };
  }
  const parsed = Number(rawMaxPrice);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { value: null, error: 'maxPrice must be a valid non-negative number' };
  }
  return { value: parsed, error: null };
}

/**
 * Build a MongoDB query object for designs from ?category= and ?search= query params.
 */
function buildDesignMongoQuery({ category, search }) {
  const query = {};
  if (category && String(category).trim() !== '') {
    query.category = exactInsensitiveRegex(category);
  }
  if (search && String(search).trim() !== '') {
    const searchRegex = new RegExp(escapeRegex(String(search).trim()), 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { style: searchRegex },
      { category: searchRegex },
      { 'designer.name': searchRegex },
      { 'designer.studio': searchRegex }
    ];
  }
  return query;
}

/**
 * Filter in-memory design objects using ?category= and ?search= query params.
 */
function filterDesignsInMemory(items, { category, search }) {
  const normalizedSearch = search ? String(search).trim().toLowerCase() : '';

  return items.filter((design) => {
    if (!matchesExactFilter(design.category, category)) {
      return false;
    }
    if (!normalizedSearch) {
      return true;
    }
    const searchableFields = [
      design.title,
      design.description,
      design.style,
      design.category,
      design.designer && design.designer.name,
      design.designer && design.designer.studio
    ];
    return searchableFields.some(
      (field) => field && String(field).toLowerCase().includes(normalizedSearch)
    );
  });
}

/**
 * Build a MongoDB query object for products from department, category, style, and maxPrice.
 */
function buildProductMongoQuery({ department, category, style, maxPrice }) {
  const query = {};
  if (department && String(department).trim() !== '') {
    query.department = exactInsensitiveRegex(department);
  }
  if (category && String(category).trim() !== '') {
    query.category = exactInsensitiveRegex(category);
  }
  if (style && String(style).trim() !== '') {
    query.style = exactInsensitiveRegex(style);
  }
  if (maxPrice !== null) {
    query.price = { $lte: maxPrice };
  }
  return query;
}

/**
 * Filter in-memory product objects using department, category, style, and maxPrice.
 */
function filterProductsInMemory(items, { department, category, style, maxPrice }) {
  return items.filter((product) => {
    if (!matchesExactFilter(product.department, department)) {
      return false;
    }
    if (!matchesExactFilter(product.category, category)) {
      return false;
    }
    if (!matchesExactFilter(product.style, style)) {
      return false;
    }
    if (maxPrice !== null && product.price > maxPrice) {
      return false;
    }
    return true;
  });
}

module.exports = {
  isValidObjectId,
  parseMaxPrice,
  buildDesignMongoQuery,
  filterDesignsInMemory,
  buildProductMongoQuery,
  filterProductsInMemory
};
