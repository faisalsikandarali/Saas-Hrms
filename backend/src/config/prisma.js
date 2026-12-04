const { PrismaClient } = require('@prisma/client');

const globalForPrisma = global;

const basePrisma = globalForPrisma.__prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__prisma = basePrisma;
}

/**
 * Recursively adds `_id` alias for `id` (and `fullName` for Employee objects)
 * so all frontend React components expecting MongoDB `_id` continue working seamlessly.
 */
function withCompat(data) {
  if (data === null || data === undefined) return data;
  if (data instanceof Date) return data;
  if (Array.isArray(data)) return data.map(withCompat);
  if (typeof data !== 'object') return data;

  const out = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = withCompat(v);
  }
  if (out.id && !out._id) {
    out._id = out.id;
  }
  if (out.firstName !== undefined && out.lastName !== undefined && !out.fullName) {
    out.fullName = `${out.firstName || ''} ${out.lastName || ''}`.trim();
  }
  return out;
}

/**
 * Helper to extract tenant organization ID consistently
 */
function getTenantOrg(req) {
  if (req.user && req.user.role !== 'super_admin' && req.user.organization) {
    return typeof req.user.organization === 'object'
      ? (req.user.organization.id || req.user.organization._id)
      : req.user.organization;
  }
  return null;
}

module.exports = {
  prisma: basePrisma,
  withCompat,
  getTenantOrg
};
