const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'aidlink.db');
const db = new DatabaseSync(dbPath);

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS legal_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS legal_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      read_time TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES legal_categories (id)
    );

    CREATE TABLE IF NOT EXISTS lawyers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialization TEXT NOT NULL,
      experience_years INTEGER NOT NULL,
      location TEXT NOT NULL,
      languages TEXT NOT NULL,
      pro_bono INTEGER DEFAULT 1,
      email TEXT NOT NULL,
      phone TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS aid_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      category TEXT NOT NULL,
      urgency TEXT NOT NULL DEFAULT 'Medium',
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      mobile TEXT DEFAULT '',
      location TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'citizen',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      token TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS legal_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Normal',
      published_date TEXT NOT NULL
    );
  `);

  // Safe migration for existing databases created before mobile/location columns
  const userCols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!userCols.includes('mobile')) {
    db.exec("ALTER TABLE users ADD COLUMN mobile TEXT DEFAULT ''");
  }
  if (!userCols.includes('location')) {
    db.exec("ALTER TABLE users ADD COLUMN location TEXT DEFAULT ''");
  }

  const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM legal_categories').get().count;
  if (categoryCount === 0) {
    const insertCategory = db.prepare(
      'INSERT INTO legal_categories (slug, name, description, icon) VALUES (?, ?, ?, ?)'
    );
    const categories = [
      ['fundamental-rights', 'Fundamental Rights', 'Know your constitutional protections, equality rights, and freedom of expression.', '⚖️'],
      ['women-safety', 'Women & Child Safety', 'Legal protections against harassment, domestic violence, and child rights laws.', '🛡️'],
      ['labor-rights', 'Labor & Employment', 'Workplace rights, fair wages, wrongful termination, and safe working conditions.', '💼'],
      ['cyber-law', 'Cyber & Digital Law', 'Protection against online fraud, identity theft, cyberbullying, and data privacy.', '🔐'],
      ['consumer-rights', 'Consumer Protection', 'Rights against defective goods, unfair trade practices, and service disputes.', '🛒'],
      ['property-law', 'Property & Housing', 'Tenant rights, lease agreements, land disputes, and inheritance basics.', '🏠']
    ];
    for (const c of categories) {
      insertCategory.run(...c);
    }

    const insertResource = db.prepare(
      'INSERT INTO legal_resources (category_id, title, summary, content, read_time) VALUES (?, ?, ?, ?, ?)'
    );
    const resources = [
      [1, 'Understanding Your Right to Legal Aid', 'Free legal representation is a constitutional guarantee for eligible citizens.', 'Under constitutional legal aid provisions, citizens who cannot afford legal representation are entitled to free legal services. Local legal services authorities provide lawyers, court fee waivers, and mediation support.', '4 min read'],
      [1, 'What to Do If You Are Detained', 'Step-by-step guide to your rights during police questioning or arrest.', 'You have the right to know the grounds of your arrest, the right to consult a legal practitioner of your choice, and the right to be produced before a magistrate within 24 hours. Always inform a family member immediately.', '5 min read'],
      [2, 'Workplace Harassment Protections', 'How to report harassment and what remedies the law provides.', 'Every organization is legally required to maintain a safe workplace and an internal complaints committee. Victims can file a written complaint within the stipulated timeframe and request confidentiality and interim relief.', '6 min read'],
      [3, 'Minimum Wage and Overtime Rules', 'Ensure you are being paid fairly under employment standards.', 'Workers are entitled to statutory minimum wages, timely salary payment, and overtime compensation for hours worked beyond the standard shift. Maintain copies of payslips and appointment letters as evidence.', '4 min read'],
      [4, 'Reporting Online Financial Fraud', 'Immediate steps to recover funds and file a cybercrime complaint.', 'Call the national cybercrime helpline immediately to freeze fraudulent transactions. Preserve screenshots, transaction IDs, URLs, and communication logs before filing a formal complaint online or at a cyber cell.', '5 min read'],
      [5, 'How to File a Consumer Complaint', 'Simple process to seek refunds, replacements, or compensation.', 'Before approaching a consumer forum, send a written notice to the seller requesting resolution. If unresolved, file a complaint with receipts, warranty cards, and correspondence copies.', '4 min read'],
      [6, 'Tenant Rights & Security Deposits', 'Know your rights regarding rent hikes, eviction notices, and deposit refunds.', 'A written rental agreement protects both landlord and tenant. Landlords must provide reasonable notice before eviction and return security deposits minus documented damages after move-out.', '5 min read']
    ];
    for (const r of resources) {
      insertResource.run(...r);
    }

    const insertLawyer = db.prepare(
      'INSERT INTO lawyers (name, specialization, experience_years, location, languages, pro_bono, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const lawyers = [
      ['Adv. Meera Krishnan', 'Women & Child Safety', 11, 'Chennai', 'English, Tamil', 1, 'meera.k@aidlink.org', '+91-98400-11223'],
      ['Adv. Rohan Deshmukh', 'Labor & Employment', 9, 'Mumbai', 'English, Hindi, Marathi', 1, 'rohan.d@aidlink.org', '+91-98200-33445'],
      ['Adv. Ananya Nair', 'Cyber & Digital Law', 7, 'Bengaluru', 'English, Malayalam, Hindi', 1, 'ananya.n@aidlink.org', '+91-98800-55667'],
      ['Adv. Vikramaditya Rao', 'Fundamental Rights', 14, 'New Delhi', 'English, Hindi, Telugu', 1, 'vikram.r@aidlink.org', '+91-98100-77889'],
      ['Adv. Priya Sharma', 'Consumer Protection', 6, 'Hyderabad', 'English, Hindi, Telugu', 1, 'priya.s@aidlink.org', '+91-98660-99001'],
      ['Adv. Karthik Subramanian', 'Property & Housing', 12, 'Coimbatore', 'English, Tamil', 1, 'karthik.s@aidlink.org', '+91-98940-22334']
    ];
    for (const l of lawyers) {
      insertLawyer.run(...l);
    }

    const insertRequest = db.prepare(
      'INSERT INTO aid_requests (full_name, email, phone, category, urgency, description, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insertRequest.run(
      'Arjun Verma',
      'arjun.verma@example.com',
      '+91-90000-12345',
      'Consumer Protection',
      'Medium',
      'Received a defective laptop from an online seller and refund request was denied.',
      'In Review'
    );
    insertRequest.run(
      'Kavitha R.',
      'kavitha.r@example.com',
      '+91-90000-67890',
      'Labor & Employment',
      'High',
      'Salary has been pending for two months after resignation with no response from HR.',
      'Pending'
    );
  }
  const updateCount = db.prepare('SELECT COUNT(*) AS count FROM legal_updates').get().count;
  if (updateCount === 0) {
    const insertUpdate = db.prepare(
      'INSERT INTO legal_updates (title, summary, category, priority, published_date) VALUES (?, ?, ?, ?, ?)'
    );
    const updates = [
      ['Free Legal Aid Camp — This Saturday', 'District Legal Services Authority is hosting a free walk-in legal consultation camp from 9 AM to 4 PM.', 'Event', 'High', '2026-12-28'],
      ['Updated Online Consumer Complaint Portal', 'Citizens can now attach invoices and warranty PDFs directly while filing consumer grievances online.', 'Policy', 'Normal', '2026-12-20'],
      ['24/7 Cyber Fraud Reporting Helpline Active', 'Report unauthorized UPI or card transactions immediately to improve fund recovery chances.', 'Alert', 'High', '2026-12-15'],
      ['New Pro Bono Lawyers Joined Aidlink', 'Six additional advocates specializing in labor, housing, and women safety are now available for free advice.', 'Community', 'Normal', '2026-12-10']
    ];
    for (const u of updates) {
      insertUpdate.run(...u);
    }
  }
}

initDatabase();

module.exports = { db, initDatabase };

if (require.main === module) {
  console.log('Aidlink SQLite database initialized and seeded at:', dbPath);
}
