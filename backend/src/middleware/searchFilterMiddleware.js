// Middleware for handling search, filter, sort, and pagination

const buildSearchFilter = (req, res, next) => {
  try {
    const {
      search,
      filter,
      sort,
      order = 'desc',
      page = 1,
      limit = 10,
      fields
    } = req.query;

    req.queryOptions = {
      search: search || '',
      filter: filter ? JSON.parse(filter) : {},
      sort: sort || 'createdAt',
      order: order === 'asc' ? 1 : -1,
      page: parseInt(page),
      limit: parseInt(limit),
      fields: fields ? fields.split(',') : []
    };

    next();
  } catch (error) {
    console.error('❌ Search Filter Middleware Error:', error.message);
    res.status(400).json({
      success: false,
      error: 'Invalid query parameters',
      details: error.message
    });
  }
};

// Apply search filter to mongoose query
const applySearchFilter = (query, options, searchFields = []) => {
  const { search, filter, sort, order, page, limit, fields } = options;

  // Apply text search
  if (search && searchFields.length > 0) {
    const searchConditions = searchFields.map(field => ({
      [field]: { $regex: search, $options: 'i' }
    }));
    query = query.or(searchConditions);
  }

  // Apply filters
  if (filter && Object.keys(filter).length > 0) {
    query = query.where(filter);
  }

  // Apply sorting
  if (sort) {
    query = query.sort({ [sort]: order });
  }

  // Apply field selection
  if (fields.length > 0) {
    query = query.select(fields.join(' '));
  }

  return query;
};

// Paginate query
const paginateQuery = async (query, page, limit) => {
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    query.skip(skip).limit(limit),
    query.model.countDocuments(query.getFilter())
  ]);

  return {
    data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

module.exports = {
  buildSearchFilter,
  applySearchFilter,
  paginateQuery
};
