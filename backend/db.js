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

    CREATE TABLE IF NOT EXISTS indian_rights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      law_name TEXT NOT NULL,
      topic TEXT NOT NULL,
      simple_title TEXT NOT NULL,
      plain_explanation TEXT NOT NULL,
      key_takeaway TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS aid_directory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      org_type TEXT NOT NULL,
      location TEXT NOT NULL,
      address TEXT DEFAULT '',
      focus_area TEXT NOT NULL,
      services TEXT DEFAULT '',
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      website TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      actor TEXT NOT NULL DEFAULT 'System',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      feedback_type TEXT NOT NULL DEFAULT 'Review',
      rating INTEGER NOT NULL DEFAULT 5,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      permissions TEXT NOT NULL DEFAULT 'all',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'announcement',
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
  `);

  const dirCols = db.prepare('PRAGMA table_info(aid_directory)').all().map(c => c.name);
  if (!dirCols.includes('address')) {
    db.exec("ALTER TABLE aid_directory ADD COLUMN address TEXT DEFAULT ''");
  }
  if (!dirCols.includes('services')) {
    db.exec("ALTER TABLE aid_directory ADD COLUMN services TEXT DEFAULT ''");
  }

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
  const rightsCount = db.prepare('SELECT COUNT(*) AS count FROM indian_rights').get().count;
  if (rightsCount === 0) {
    const insertRight = db.prepare(
      'INSERT INTO indian_rights (law_name, topic, simple_title, plain_explanation, key_takeaway) VALUES (?, ?, ?, ?, ?)'
    );
    const rights = [
      ['Article 14 — Constitution of India', 'Equality', 'Right to Equality', 'Every person in India is equal before the law. The government cannot treat you unfairly because of your religion, caste, gender, or place of birth.', 'Laws apply equally to everyone—rich or poor, citizen or leader.'],
      ['Article 19 — Constitution of India', 'Freedom', 'Right to Freedom', 'Citizens have the right to express their opinions, meet peacefully without arms, form associations, move freely across India, and choose any lawful job.', 'You can speak freely and work anywhere in India within reasonable legal limits.'],
      ['Article 21 — Constitution of India', 'Life & Liberty', 'Right to Life and Dignity', 'No one can take away your life or personal freedom except through a fair legal process. Courts also recognize clean air, privacy, and education as part of this right.', 'You have the right to live safely, privately, and with dignity.'],
      ['Article 39A — Constitution of India', 'Legal Aid', 'Right to Free Legal Aid', 'The State must ensure that justice is never denied due to poverty. Eligible citizens—including women, children, and low-income workers—can get a free lawyer.', 'Visit your District Legal Services Authority (DLSA) for free legal help.'],
      ['Right to Information (RTI) Act, 2005', 'Transparency', 'Right to Ask the Government Questions', 'Any Indian citizen can request official information or records from a government office for a nominal fee, and the office must reply within 30 days.', 'Hold public offices accountable by filing an RTI online or by post.'],
      ['Consumer Protection Act, 2019', 'Consumer', 'Protection Against Bad Products & Scams', 'If you buy a defective product or face unfair charges, you can claim a refund, replacement, or compensation through Consumer Commissions.', 'Always keep bills, receipts, and warranty cards as proof.'],
      ['POSH Act, 2013', 'Women Safety', 'Safe Workplace for Women', 'Every workplace with 10 or more employees must have an Internal Complaints Committee (ICC) to handle sexual harassment complaints confidentially.', 'Harassment at work is illegal—you have the right to report it safely.'],
      ['Information Technology Act, 2000', 'Cyber Law', 'Protection Against Online Crime', 'Hacking, identity theft, online fraud, and sharing private images without consent are punishable crimes under Indian cyber law.', 'Call 1930 immediately if you experience online financial fraud.']
    ];
    for (const r of rights) {
      insertRight.run(...r);
    }
  }
  const dirCount = db.prepare('SELECT COUNT(*) AS count FROM aid_directory').get().count;
  if (dirCount === 0) {
    const insertDir = db.prepare(
      'INSERT INTO aid_directory (name, org_type, location, focus_area, phone, email, website) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const entries = [
      ['National Legal Services Authority (NALSA)', 'Legal Aid Centre', 'New Delhi', 'Free legal aid, Lok Adalats, and victim compensation', '15100', 'nalsa-dla@nic.in', 'https://nalsa.gov.in'],
      ['Tamil Nadu State Legal Services Authority', 'Legal Aid Centre', 'Chennai, TN', 'Statewide free legal representation and mediation', '044-25342441', 'tnslsa@tn.gov.in', 'https://tnslsa.tn.gov.in'],
      ['District Legal Services Authority — Coimbatore', 'Legal Aid Centre', 'Coimbatore, TN', 'Local legal aid clinics, family mediation, court support', '0422-2214620', 'dlsacbe@tn.gov.in', 'https://districts.ecourts.gov.in'],
      ['Human Rights Law Network (HRLN)', 'NGO', 'Pan India', 'Human rights litigation, women safety, and labor justice', '011-24374501', 'contact@hrln.org', 'https://hrln.org'],
      ['Majlis Legal Centre', 'NGO', 'Mumbai, MH', 'Women and child rights advocacy and free legal counsel', '022-26661252', 'majlislaw@gmail.com', 'https://majlislaw.com'],
      ['Commonwealth Human Rights Initiative (CHRI)', 'NGO', 'New Delhi', 'Police reforms, RTI awareness, and access to justice', '011-43180200', 'info@humanrightsinitiative.org', 'https://humanrightsinitiative.org'],
      ['Bar Council of India', 'Legal Organisation', 'New Delhi', 'Legal profession regulation and legal education standards', '011-49225000', 'info@barcouncilofindia.org', 'https://barcouncilofindia.org'],
      ['Vidhi Centre for Legal Policy', 'Legal Organisation', 'Bengaluru / Delhi', 'Independent legal research and public policy reform', '011-43102767', 'contact@vidhilegalpolicy.in', 'https://vidhilegalpolicy.in']
    ];
    for (const e of entries) {
      insertDir.run(...e);
    }
  }

  // Ensure address and services are populated for all directory entries
  const orgDetails = [
    ['National Legal Services Authority (NALSA)', '12/11, Jam Nagar House, Shahjahan Road, New Delhi - 110011', 'Free Legal Aid, Lok Adalat Mediation, Victim Compensation, Legal Awareness Camps'],
    ['Tamil Nadu State Legal Services Authority', 'North Fort Road, High Court Campus, Chennai - 600104', 'Free Legal Representation, Pre-Litigation Mediation, Family Counselling, Legal Aid Clinics'],
    ['District Legal Services Authority — Coimbatore', 'Combined Court Complex, Arts College Road, Coimbatore - 641018', 'Court Assistance, Dispute Mediation, Women & Senior Citizen Aid, Paralegal Support'],
    ['Human Rights Law Network (HRLN)', '576, Masjid Road, Jangpura, New Delhi - 110014', 'Public Interest Litigation, Women Safety Advocacy, Labor Rights Support, Fact-Finding'],
    ['Majlis Legal Centre', '2nd Floor, Building No. 4, Santacruz East, Mumbai - 400055', 'Domestic Violence Support, Free Legal Counsel, Court Accompaniment, Rights Training'],
    ['Commonwealth Human Rights Initiative (CHRI)', '55A, Third Floor, Siddharth Chambers-1, Kalu Sarai, New Delhi - 110016', 'RTI Filing Help, Police Accountability Guidance, Prison Rights Aid, Legal Research'],
    ['Bar Council of India', '21, Rouse Avenue Institutional Area, New Delhi - 110002', 'Advocate Enrollment Info, Disciplinary Complaints, Legal Education Standards'],
    ['Vidhi Centre for Legal Policy', 'D-359, Defence Colony, New Delhi - 110024', 'Legal Policy Research, Legislative Drafting, Public Law Briefs, Citizen Law Guides']
  ];
  const updateDetail = db.prepare("UPDATE aid_directory SET address = ?, services = ? WHERE name = ? AND (address = '' OR address IS NULL)");
  for (const [name, address, services] of orgDetails) {
    updateDetail.run(address, services, name);
  }
  const logCount = db.prepare('SELECT COUNT(*) AS count FROM activity_logs').get().count;
  if (logCount === 0) {
    const insertLog = db.prepare('INSERT INTO activity_logs (action, details, actor) VALUES (?, ?, ?)');
    insertLog.run('System Initialized', 'Aidlink database seeded with initial legal guides, lawyers, and directory.', 'System');
    insertLog.run('Aid Request Received', 'Consumer Protection request submitted by Arjun Verma.', 'Arjun Verma');
    insertLog.run('Aid Request Received', 'High-urgency Labor & Employment request submitted by Kavitha R.', 'Kavitha R.');
  }
}

initDatabase();

module.exports = { db, initDatabase };

if (require.main === module) {
  console.log('Aidlink SQLite database initialized and seeded at:', dbPath);
}
