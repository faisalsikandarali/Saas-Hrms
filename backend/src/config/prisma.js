const path = require('path');
const dotenv = require('dotenv');

// Load .env from repo root or backend/.env if not already in environment
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Build DATABASE_URL from separate DB_* variables when provided (handles special chars in password safely)
if (process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) {
  const user = encodeURIComponent(process.env.DB_USER);
  const pass = process.env.DB_PASSWORD ? `:${encodeURIComponent(process.env.DB_PASSWORD)}` : '';
  const port = process.env.DB_PORT || '3306';
  process.env.DATABASE_URL = `mysql://${user}${pass}@${process.env.DB_HOST}:${port}/${process.env.DB_NAME}`;
}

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
