const crypto = require('crypto');

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

function sanitizeText(value, maxLength = 1000) {
  return String(value || '').trim().slice(0, maxLength);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) {
    return crypto.createHash('sha256').update(String(password)).digest('hex') === storedHash;
  }
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function requireRole(allowedRoles, req, res) {
  const role = String(req.headers['x-user-role'] || 'citizen').toLowerCase();
  if (!allowedRoles.includes(role)) {
    res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Access denied. Insufficient role permissions.' }));
    return false;
  }
  return true;
}

module.exports = {
  isValidEmail,
  isValidPassword,
  sanitizeText,
  hashPassword,
  verifyPassword,
  requireRole
};
