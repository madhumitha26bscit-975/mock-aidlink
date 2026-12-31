const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { db } = require('./db');

const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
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

function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return true;
  }

  if (pathname === '/api/health' && method === 'GET') {
    sendJson(res, 200, { status: 'ok', app: 'Aidlink', timestamp: new Date().toISOString() });
    return true;
  }

  if (pathname === '/api/admin/overview' && method === 'GET') {
    const stats = {
      users: db.prepare('SELECT COUNT(*) AS count FROM users').get().count,
      resources: db.prepare('SELECT COUNT(*) AS count FROM legal_resources').get().count,
      requests: db.prepare('SELECT COUNT(*) AS count FROM aid_requests').get().count,
      organisations: db.prepare('SELECT COUNT(*) AS count FROM aid_directory').get().count
    };
    const activities = db.prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 20').all();
    sendJson(res, 200, { stats, activities });
    return true;
  }

  if (pathname === '/api/stats' && method === 'GET') {
    const categories = db.prepare('SELECT COUNT(*) AS count FROM legal_categories').get().count;
    const resources = db.prepare('SELECT COUNT(*) AS count FROM legal_resources').get().count;
    const lawyers = db.prepare('SELECT COUNT(*) AS count FROM lawyers').get().count;
    const requests = db.prepare('SELECT COUNT(*) AS count FROM aid_requests').get().count;
    sendJson(res, 200, { categories, resources, lawyers, requests });
    return true;
  }

  if (pathname === '/api/updates' && method === 'GET') {
    const rows = db.prepare('SELECT * FROM legal_updates ORDER BY published_date DESC, id DESC').all();
    sendJson(res, 200, rows);
    return true;
  }

  if (pathname === '/api/feedback' && method === 'GET') {
    const rows = db.prepare('SELECT * FROM feedback ORDER BY id DESC LIMIT 30').all();
    sendJson(res, 200, rows);
    return true;
  }

  if (pathname === '/api/feedback' && method === 'POST') {
    readBody(req)
      .then(body => {
        const { name, feedback_type, rating, message } = body;
        if (!name || !message) {
          return sendJson(res, 400, { error: 'Name and message are required.' });
        }
        const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
        const info = db
          .prepare('INSERT INTO feedback (name, feedback_type, rating, message) VALUES (?, ?, ?, ?)')
          .run(name.trim(), (feedback_type || 'Review').trim(), safeRating, message.trim());
        sendJson(res, 201, db.prepare('SELECT * FROM feedback WHERE id = ?').get(info.lastInsertRowid));
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (pathname === '/api/notifications' && method === 'GET') {
    const announcements = db.prepare('SELECT id, title, summary, category, priority, published_date FROM legal_updates ORDER BY id DESC LIMIT 10').all()
      .map(u => ({
        id: `ann-${u.id}`,
        type: 'announcement',
        title: u.title,
        message: u.summary,
        tag: u.category,
        priority: u.priority,
        timestamp: u.published_date
      }));
    const reqUpdates = db.prepare('SELECT id, full_name, category, status, created_at FROM aid_requests ORDER BY id DESC LIMIT 10').all()
      .map(r => ({
        id: `req-${r.id}`,
        type: 'request_update',
        title: `Request #${r.id} is ${r.status}`,
        message: `${r.category} request from ${r.full_name} is currently marked as ${r.status}.`,
        tag: 'Request Update',
        priority: r.status === 'Resolved' ? 'Normal' : 'High',
        timestamp: r.created_at || new Date().toISOString()
      }));
    sendJson(res, 200, [...reqUpdates, ...announcements]);
    return true;
  }

  if (pathname === '/api/indian-rights' && method === 'GET') {
    const topic = urlObj.searchParams.get('topic');
    const q = urlObj.searchParams.get('q');
    let query = 'SELECT * FROM indian_rights WHERE 1=1';
    const params = [];
    if (topic && topic !== 'all') {
      query += ' AND topic = ?';
      params.push(topic);
    }
    if (q) {
      query += ' AND (law_name LIKE ? OR simple_title LIKE ? OR plain_explanation LIKE ?)';
      const pattern = `%${q}%`;
      params.push(pattern, pattern, pattern);
    }
    query += ' ORDER BY id ASC';
    const rows = db.prepare(query).all(...params);
    sendJson(res, 200, rows);
    return true;
  }

  if (pathname === '/api/directory' && method === 'GET') {
    const orgType = urlObj.searchParams.get('type');
    const location = urlObj.searchParams.get('location');
    const category = urlObj.searchParams.get('category');
    const q = urlObj.searchParams.get('q');
    let query = 'SELECT * FROM aid_directory WHERE 1=1';
    const params = [];
    if (orgType && orgType !== 'all') {
      query += ' AND org_type = ?';
      params.push(orgType);
    }
    if (location && location !== 'all') {
      query += ' AND location LIKE ?';
      params.push(`%${location}%`);
    }
    if (category && category !== 'all') {
      query += ' AND focus_area LIKE ?';
      params.push(`%${category}%`);
    }
    if (q) {
      query += ' AND (name LIKE ? OR location LIKE ? OR focus_area LIKE ?)';
      const pattern = `%${q}%`;
      params.push(pattern, pattern, pattern);
    }
    query += ' ORDER BY id ASC';
    const rows = db.prepare(query).all(...params);
    sendJson(res, 200, rows);
    return true;
  }

  const dirMatch = pathname.match(/^\/api\/directory\/(\d+)$/);
  if (dirMatch && method === 'GET') {
    const id = Number(dirMatch[1]);
    const row = db.prepare('SELECT * FROM aid_directory WHERE id = ?').get(id);
    if (!row) {
      return sendJson(res, 404, { error: 'Organisation not found.' });
    }
    sendJson(res, 200, row);
    return true;
  }

  if (pathname === '/api/directory' && method === 'POST') {
    readBody(req)
      .then(body => {
        const { name, org_type, location, address, focus_area, services, phone, email, website } = body;
        if (!name || !org_type || !location || !focus_area || !phone || !email) {
          return sendJson(res, 400, { error: 'Name, type, location, focus area, phone, and email are required.' });
        }
        const info = db
          .prepare(
            'INSERT INTO aid_directory (name, org_type, location, address, focus_area, services, phone, email, website) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
          )
          .run(
            name.trim(),
            org_type.trim(),
            location.trim(),
            (address || '').trim(),
            focus_area.trim(),
            (services || '').trim(),
            phone.trim(),
            email.trim(),
            (website || '').trim()
          );
        const created = db.prepare('SELECT * FROM aid_directory WHERE id = ?').get(info.lastInsertRowid);
        sendJson(res, 201, created);
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (dirMatch && method === 'PATCH') {
    const id = Number(dirMatch[1]);
    readBody(req)
      .then(body => {
        const existing = db.prepare('SELECT * FROM aid_directory WHERE id = ?').get(id);
        if (!existing) return sendJson(res, 404, { error: 'Organisation not found.' });
        db.prepare(
          'UPDATE aid_directory SET name = ?, org_type = ?, location = ?, address = ?, focus_area = ?, services = ?, phone = ?, email = ?, website = ? WHERE id = ?'
        ).run(
          (body.name ?? existing.name).trim(),
          (body.org_type ?? existing.org_type).trim(),
          (body.location ?? existing.location).trim(),
          (body.address ?? existing.address ?? '').trim(),
          (body.focus_area ?? existing.focus_area).trim(),
          (body.services ?? existing.services ?? '').trim(),
          (body.phone ?? existing.phone).trim(),
          (body.email ?? existing.email).trim(),
          (body.website ?? existing.website ?? '').trim(),
          id
        );
        sendJson(res, 200, db.prepare('SELECT * FROM aid_directory WHERE id = ?').get(id));
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (dirMatch && method === 'DELETE') {
    const id = Number(dirMatch[1]);
    const info = db.prepare('DELETE FROM aid_directory WHERE id = ?').run(id);
    if (info.changes === 0) return sendJson(res, 404, { error: 'Organisation not found.' });
    sendJson(res, 200, { deleted: true, id });
    return true;
  }

  if (pathname === '/api/services/search' && method === 'GET') {
    const location = (urlObj.searchParams.get('location') || '').trim();
    const category = (urlObj.searchParams.get('category') || '').trim();
    const q = (urlObj.searchParams.get('q') || '').trim();

    let dirQuery = 'SELECT * FROM aid_directory WHERE 1=1';
    const dirParams = [];
    if (location && location !== 'all') {
      dirQuery += ' AND location LIKE ?';
      dirParams.push(`%${location}%`);
    }
    if (category && category !== 'all') {
      dirQuery += ' AND focus_area LIKE ?';
      dirParams.push(`%${category}%`);
    }
    if (q) {
      dirQuery += ' AND (name LIKE ? OR focus_area LIKE ? OR location LIKE ?)';
      const p = `%${q}%`;
      dirParams.push(p, p, p);
    }

    let lawQuery = 'SELECT * FROM lawyers WHERE 1=1';
    const lawParams = [];
    if (location && location !== 'all') {
      lawQuery += ' AND location LIKE ?';
      lawParams.push(`%${location}%`);
    }
    if (category && category !== 'all') {
      lawQuery += ' AND specialization LIKE ?';
      lawParams.push(`%${category}%`);
    }
    if (q) {
      lawQuery += ' AND (name LIKE ? OR specialization LIKE ? OR location LIKE ?)';
      const p = `%${q}%`;
      lawParams.push(p, p, p);
    }

    const organisations = db.prepare(dirQuery + ' ORDER BY id ASC').all(...dirParams);
    const lawyers = db.prepare(lawQuery + ' ORDER BY experience_years DESC').all(...lawParams);
    sendJson(res, 200, { organisations, lawyers });
    return true;
  }

  if (pathname === '/api/dashboard' && method === 'GET') {
    const stats = {
      categories: db.prepare('SELECT COUNT(*) AS count FROM legal_categories').get().count,
      resources: db.prepare('SELECT COUNT(*) AS count FROM legal_resources').get().count,
      lawyers: db.prepare('SELECT COUNT(*) AS count FROM lawyers').get().count,
      requests: db.prepare('SELECT COUNT(*) AS count FROM aid_requests').get().count
    };
    const awareness = db.prepare(`
      SELECT r.id, r.title, r.summary, r.read_time, c.name AS category_name, c.icon AS category_icon
      FROM legal_resources r
      JOIN legal_categories c ON r.category_id = c.id
      ORDER BY r.id ASC LIMIT 4
    `).all();
    const updates = db.prepare('SELECT * FROM legal_updates ORDER BY published_date DESC, id DESC LIMIT 4').all();
    const recentRequests = db.prepare('SELECT id, full_name, category, urgency, status, created_at FROM aid_requests ORDER BY id DESC LIMIT 4').all();
    sendJson(res, 200, { stats, awareness, updates, recentRequests });
    return true;
  }

  if (pathname === '/api/categories' && method === 'GET') {
    const rows = db.prepare('SELECT * FROM legal_categories ORDER BY id ASC').all();
    sendJson(res, 200, rows);
    return true;
  }

  if (pathname === '/api/resources' && method === 'GET') {
    const categorySlug = urlObj.searchParams.get('category');
    const search = urlObj.searchParams.get('q');
    let query = `
      SELECT r.id, r.title, r.summary, r.content, r.read_time, r.created_at,
             c.slug AS category_slug, c.name AS category_name, c.icon AS category_icon
      FROM legal_resources r
      JOIN legal_categories c ON r.category_id = c.id
      WHERE 1=1
    `;
    const params = [];
    if (categorySlug && categorySlug !== 'all') {
      query += ' AND c.slug = ?';
      params.push(categorySlug);
    }
    if (search) {
      query += ' AND (r.title LIKE ? OR r.summary LIKE ? OR r.content LIKE ?)';
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern);
    }
    query += ' ORDER BY r.id ASC';
    const rows = db.prepare(query).all(...params);
    sendJson(res, 200, rows);
    return true;
  }

  if (pathname === '/api/resources' && method === 'POST') {
    readBody(req)
      .then(body => {
        const { category_id, title, summary, content, read_time } = body;
        if (!category_id || !title || !summary || !content) {
          return sendJson(res, 400, { error: 'category_id, title, summary, and content are required.' });
        }
        const info = db
          .prepare('INSERT INTO legal_resources (category_id, title, summary, content, read_time) VALUES (?, ?, ?, ?, ?)')
          .run(Number(category_id), title.trim(), summary.trim(), content.trim(), (read_time || '4 min read').trim());
        const created = db.prepare('SELECT * FROM legal_resources WHERE id = ?').get(info.lastInsertRowid);
        sendJson(res, 201, created);
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  const resMatch = pathname.match(/^\/api\/resources\/(\d+)$/);
  if (resMatch && method === 'PATCH') {
    const id = Number(resMatch[1]);
    readBody(req)
      .then(body => {
        const existing = db.prepare('SELECT * FROM legal_resources WHERE id = ?').get(id);
        if (!existing) return sendJson(res, 404, { error: 'Legal resource not found.' });
        db.prepare('UPDATE legal_resources SET title = ?, summary = ?, content = ?, read_time = ? WHERE id = ?').run(
          (body.title ?? existing.title).trim(),
          (body.summary ?? existing.summary).trim(),
          (body.content ?? existing.content).trim(),
          (body.read_time ?? existing.read_time).trim(),
          id
        );
        sendJson(res, 200, db.prepare('SELECT * FROM legal_resources WHERE id = ?').get(id));
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (resMatch && method === 'DELETE') {
    const id = Number(resMatch[1]);
    const info = db.prepare('DELETE FROM legal_resources WHERE id = ?').run(id);
    if (info.changes === 0) return sendJson(res, 404, { error: 'Legal resource not found.' });
    sendJson(res, 200, { deleted: true, id });
    return true;
  }

  if (pathname === '/api/users' && method === 'GET') {
    const rows = db.prepare('SELECT id, name, email, mobile, location, role, created_at FROM users ORDER BY id DESC').all();
    sendJson(res, 200, rows);
    return true;
  }

  const userMatch = pathname.match(/^\/api\/users\/(\d+)$/);
  if (userMatch && method === 'PATCH') {
    const id = Number(userMatch[1]);
    readBody(req)
      .then(body => {
        const existing = db.prepare('SELECT id, name, email, mobile, location, role FROM users WHERE id = ?').get(id);
        if (!existing) return sendJson(res, 404, { error: 'User not found.' });
        const allowedRoles = ['citizen', 'lawyer', 'admin'];
        const role = body.role && allowedRoles.includes(body.role) ? body.role : existing.role;
        db.prepare('UPDATE users SET role = ?, mobile = ?, location = ? WHERE id = ?').run(
          role,
          (body.mobile ?? existing.mobile ?? '').trim(),
          (body.location ?? existing.location ?? '').trim(),
          id
        );
        sendJson(res, 200, db.prepare('SELECT id, name, email, mobile, location, role, created_at FROM users WHERE id = ?').get(id));
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (userMatch && method === 'DELETE') {
    const id = Number(userMatch[1]);
    const info = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    if (info.changes === 0) return sendJson(res, 404, { error: 'User not found.' });
    sendJson(res, 200, { deleted: true, id });
    return true;
  }

  const profileMatch = pathname.match(/^\/api\/users\/(\d+)\/profile$/);
  if (profileMatch && method === 'PUT') {
    const id = Number(profileMatch[1]);
    readBody(req)
      .then(body => {
        const existing = db.prepare('SELECT id, name, email, mobile, location, role FROM users WHERE id = ?').get(id);
        if (!existing) return sendJson(res, 404, { error: 'User not found.' });
        const name = String(body.name ?? existing.name).trim();
        const mobile = String(body.mobile ?? existing.mobile ?? '').trim();
        const location = String(body.location ?? existing.location ?? '').trim();
        if (!name) return sendJson(res, 400, { error: 'Name cannot be empty.' });
        db.prepare('UPDATE users SET name = ?, mobile = ?, location = ? WHERE id = ?').run(name, mobile, location, id);
        sendJson(res, 200, db.prepare('SELECT id, name, email, mobile, location, role FROM users WHERE id = ?').get(id));
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  const pwMatch = pathname.match(/^\/api\/users\/(\d+)\/change-password$/);
  if (pwMatch && method === 'POST') {
    const id = Number(pwMatch[1]);
    readBody(req)
      .then(body => {
        const currentPassword = String(body.current_password || '');
        const newPassword = String(body.new_password || '');
        if (!currentPassword || newPassword.length < 6) {
          return sendJson(res, 400, { error: 'Current password and new password (6+ chars) are required.' });
        }
        const user = db.prepare('SELECT id, password_hash FROM users WHERE id = ?').get(id);
        if (!user) return sendJson(res, 404, { error: 'User not found.' });
        if (!verifyPassword(currentPassword, user.password_hash)) {
          return sendJson(res, 401, { error: 'Current password is incorrect.' });
        }
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), id);
        sendJson(res, 200, { message: 'Password updated successfully.' });
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (pathname === '/api/lawyers' && method === 'GET') {
    const spec = urlObj.searchParams.get('specialization');
    let rows;
    if (spec && spec !== 'all') {
      rows = db.prepare('SELECT * FROM lawyers WHERE specialization = ? ORDER BY experience_years DESC').all(spec);
    } else {
      rows = db.prepare('SELECT * FROM lawyers ORDER BY experience_years DESC').all();
    }
    sendJson(res, 200, rows);
    return true;
  }

  if (pathname === '/api/aid-requests' && method === 'GET') {
    const rows = db.prepare('SELECT * FROM aid_requests ORDER BY created_at DESC, id DESC').all();
    sendJson(res, 200, rows);
    return true;
  }

  if (pathname === '/api/aid-requests' && method === 'POST') {
    readBody(req)
      .then(body => {
        const { full_name, email, phone, category, urgency, description } = body;
        if (!full_name || !email || !phone || !category || !description) {
          return sendJson(res, 400, { error: 'All required fields must be filled out.' });
        }
        const stmt = db.prepare(`
          INSERT INTO aid_requests (full_name, email, phone, category, urgency, description, status)
          VALUES (?, ?, ?, ?, ?, ?, 'Pending')
        `);
        const info = stmt.run(
          full_name.trim(),
          email.trim(),
          phone.trim(),
          category.trim(),
          urgency || 'Medium',
          description.trim()
        );
        const created = db.prepare('SELECT * FROM aid_requests WHERE id = ?').get(info.lastInsertRowid);
        sendJson(res, 201, created);
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  const patchMatch = pathname.match(/^\/api\/aid-requests\/(\d+)$/);
  if (patchMatch && method === 'PATCH') {
    const id = Number(patchMatch[1]);
    readBody(req)
      .then(body => {
        const allowed = ['Pending', 'In Review', 'Assigned', 'Resolved'];
        if (!body.status || !allowed.includes(body.status)) {
          return sendJson(res, 400, { error: 'Invalid status value.' });
        }
        const info = db.prepare('UPDATE aid_requests SET status = ? WHERE id = ?').run(body.status, id);
        if (info.changes === 0) {
          return sendJson(res, 404, { error: 'Aid request not found.' });
        }
        const updated = db.prepare('SELECT * FROM aid_requests WHERE id = ?').get(id);
        sendJson(res, 200, updated);
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (patchMatch && method === 'DELETE') {
    const id = Number(patchMatch[1]);
    const info = db.prepare('DELETE FROM aid_requests WHERE id = ?').run(id);
    if (info.changes === 0) {
      return sendJson(res, 404, { error: 'Aid request not found.' });
    }
    sendJson(res, 200, { deleted: true, id });
    return true;
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    readBody(req)
      .then(body => {
        const { name, email, mobile, location, password } = body;
        if (!name || !email || !password || String(password).length < 6) {
          return sendJson(res, 400, { error: 'Name, email, and password (6+ chars) are required.' });
        }
        const cleanEmail = email.trim().toLowerCase();
        const cleanMobile = String(mobile || '').trim();
        const cleanLocation = String(location || '').trim();
        try {
          const info = db
            .prepare(
              'INSERT INTO users (name, email, mobile, location, password_hash) VALUES (?, ?, ?, ?, ?)'
            )
            .run(name.trim(), cleanEmail, cleanMobile, cleanLocation, hashPassword(password));
          sendJson(res, 201, {
            id: info.lastInsertRowid,
            name: name.trim(),
            email: cleanEmail,
            mobile: cleanMobile,
            location: cleanLocation,
            role: 'citizen'
          });
        } catch {
          sendJson(res, 409, { error: 'An account with this email already exists.' });
        }
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    readBody(req)
      .then(body => {
        const { email, password } = body;
        if (!email || !password) {
          return sendJson(res, 400, { error: 'Email and password are required.' });
        }
        const user = db
          .prepare('SELECT id, name, email, mobile, location, role, password_hash FROM users WHERE email = ?')
          .get(email.trim().toLowerCase());
        if (!user || !verifyPassword(password, user.password_hash)) {
          return sendJson(res, 401, { error: 'Invalid email or password.' });
        }
        sendJson(res, 200, {
          id: user.id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          location: user.location,
          role: user.role
        });
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (pathname === '/api/auth/forgot-password' && method === 'POST') {
    readBody(req)
      .then(body => {
        const email = String(body.email || '').trim().toLowerCase();
        if (!email) {
          return sendJson(res, 400, { error: 'Please enter your registered email address.' });
        }
        const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(email);
        if (!user) {
          return sendJson(res, 404, { error: 'No account found with that email address.' });
        }
        const token = String(crypto.randomInt(100000, 999999));
        const expiresAt = Date.now() + 15 * 60 * 1000;
        db.prepare('INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)').run(
          email,
          token,
          expiresAt
        );
        sendJson(res, 200, {
          message: 'A 6-digit password reset code has been generated (valid for 15 minutes).',
          demo_reset_code: token
        });
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  if (pathname === '/api/auth/reset-password' && method === 'POST') {
    readBody(req)
      .then(body => {
        const email = String(body.email || '').trim().toLowerCase();
        const token = String(body.token || '').trim();
        const newPassword = String(body.new_password || '');
        if (!email || !token || newPassword.length < 6) {
          return sendJson(res, 400, {
            error: 'Email, 6-digit reset code, and new password (6+ chars) are required.'
          });
        }
        const record = db
          .prepare(
            'SELECT * FROM password_resets WHERE email = ? AND token = ? AND used = 0 ORDER BY id DESC LIMIT 1'
          )
          .get(email, token);
        if (!record || record.expires_at < Date.now()) {
          return sendJson(res, 400, { error: 'Invalid or expired reset code.' });
        }
        db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(
          hashPassword(newPassword),
          email
        );
        db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(record.id);
        sendJson(res, 200, { message: 'Password reset successfully. You can now sign in.' });
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
    return true;
  }

  return false;
}

function serveStatic(req, res, urlObj) {
  let reqPath = urlObj.pathname === '/' ? '/index.html' : urlObj.pathname;
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(FRONTEND_DIR, safePath);

  if (!filePath.startsWith(FRONTEND_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (urlObj.pathname.startsWith('/api/')) {
    const handled = handleApi(req, res, urlObj);
    if (!handled) {
      sendJson(res, 404, { error: 'API endpoint not found.' });
    }
    return;
  }
  serveStatic(req, res, urlObj);
});

server.listen(PORT, () => {
  console.log(`Aidlink server running at http://localhost:${PORT}`);
});
