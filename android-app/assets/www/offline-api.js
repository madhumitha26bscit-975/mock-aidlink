(function () {
  if (location.protocol !== 'file:') return;

  const STORE_KEY = 'aidlink_apk_db_v1';

  const DEFAULT_DB = {
    categories: [
      { id: 1, slug: 'fundamental-rights', name: 'Fundamental Rights', description: 'Know your constitutional protections, equality rights, and freedom of expression.', icon: '⚖️' },
      { id: 2, slug: 'women-safety', name: 'Women & Child Safety', description: 'Legal protections against harassment, domestic violence, and child rights laws.', icon: '🛡️' },
      { id: 3, slug: 'labor-rights', name: 'Labor & Employment', description: 'Workplace rights, fair wages, wrongful termination, and safe working conditions.', icon: '💼' },
      { id: 4, slug: 'cyber-law', name: 'Cyber & Digital Law', description: 'Protection against online fraud, identity theft, cyberbullying, and data privacy.', icon: '🔐' },
      { id: 5, slug: 'consumer-rights', name: 'Consumer Protection', description: 'Rights against defective goods, unfair trade practices, and service disputes.', icon: '🛒' },
      { id: 6, slug: 'property-law', name: 'Property & Housing', description: 'Tenant rights, lease agreements, land disputes, and inheritance basics.', icon: '🏠' }
    ],
    resources: [
      { id: 1, category_id: 1, title: 'Understanding Your Right to Legal Aid', summary: 'Free legal representation is a constitutional guarantee for eligible citizens.', content: 'Under constitutional legal aid provisions, citizens who cannot afford legal representation are entitled to free legal services. Local legal services authorities provide lawyers, court fee waivers, and mediation support.', read_time: '4 min read' },
      { id: 2, category_id: 1, title: 'What to Do If You Are Detained', summary: 'Step-by-step guide to your rights during police questioning or arrest.', content: 'You have the right to know the grounds of your arrest, the right to consult a legal practitioner of your choice, and the right to be produced before a magistrate within 24 hours. Always inform a family member immediately.', read_time: '5 min read' },
      { id: 3, category_id: 2, title: 'Workplace Harassment Protections', summary: 'How to report harassment and what remedies the law provides.', content: 'Every organization is legally required to maintain a safe workplace and an internal complaints committee. Victims can file a written complaint within the stipulated timeframe and request confidentiality and interim relief.', read_time: '6 min read' },
      { id: 4, category_id: 3, title: 'Minimum Wage and Overtime Rules', summary: 'Ensure you are being paid fairly under employment standards.', content: 'Workers are entitled to statutory minimum wages, timely salary payment, and overtime compensation for hours worked beyond the standard shift. Maintain copies of payslips and appointment letters as evidence.', read_time: '4 min read' },
      { id: 5, category_id: 4, title: 'Reporting Online Financial Fraud', summary: 'Immediate steps to recover funds and file a cybercrime complaint.', content: 'Call the national cybercrime helpline (1930) immediately to freeze fraudulent transactions. Preserve screenshots, transaction IDs, URLs, and communication logs before filing a formal complaint online or at a cyber cell.', read_time: '5 min read' },
      { id: 6, category_id: 5, title: 'How to File a Consumer Complaint', summary: 'Simple process to seek refunds, replacements, or compensation.', content: 'Before approaching a consumer forum, send a written notice to the seller requesting resolution. If unresolved, file a complaint with receipts, warranty cards, and correspondence copies.', read_time: '4 min read' },
      { id: 7, category_id: 6, title: 'Tenant Rights & Security Deposits', summary: 'Know your rights regarding rent hikes, eviction notices, and deposit refunds.', content: 'A written rental agreement protects both landlord and tenant. Landlords must provide reasonable notice before eviction and return security deposits minus documented damages after move-out.', read_time: '5 min read' }
    ],
    lawyers: [
      { id: 1, name: 'Adv. Meera Krishnan', specialization: 'Women & Child Safety', experience_years: 11, location: 'Chennai', languages: 'English, Tamil', pro_bono: 1, email: 'meera.k@aidlink.org', phone: '+91-98400-11223' },
      { id: 2, name: 'Adv. Rohan Deshmukh', specialization: 'Labor & Employment', experience_years: 9, location: 'Mumbai', languages: 'English, Hindi, Marathi', pro_bono: 1, email: 'rohan.d@aidlink.org', phone: '+91-98200-33445' },
      { id: 3, name: 'Adv. Ananya Nair', specialization: 'Cyber & Digital Law', experience_years: 7, location: 'Bengaluru', languages: 'English, Malayalam, Hindi', pro_bono: 1, email: 'ananya.n@aidlink.org', phone: '+91-98800-55667' },
      { id: 4, name: 'Adv. Vikramaditya Rao', specialization: 'Fundamental Rights', experience_years: 14, location: 'New Delhi', languages: 'English, Hindi, Telugu', pro_bono: 1, email: 'vikram.r@aidlink.org', phone: '+91-98100-77889' },
      { id: 5, name: 'Adv. Priya Sharma', specialization: 'Consumer Protection', experience_years: 6, location: 'Hyderabad', languages: 'English, Hindi, Telugu', pro_bono: 1, email: 'priya.s@aidlink.org', phone: '+91-98660-99001' },
      { id: 6, name: 'Adv. Karthik Subramanian', specialization: 'Property & Housing', experience_years: 12, location: 'Coimbatore', languages: 'English, Tamil', pro_bono: 1, email: 'karthik.s@aidlink.org', phone: '+91-98940-22334' }
    ],
    aid_requests: [
      { id: 1, full_name: 'Arjun Verma', email: 'arjun.verma@example.com', phone: '+91-90000-12345', category: 'Consumer Protection', urgency: 'Medium', description: 'Received a defective laptop from an online seller and refund request was denied.', status: 'In Review', created_at: '2026-12-26 10:00:00' },
      { id: 2, full_name: 'Kavitha R.', email: 'kavitha.r@example.com', phone: '+91-90000-67890', category: 'Labor & Employment', urgency: 'High', description: 'Salary has been pending for two months after resignation with no response from HR.', status: 'Pending', created_at: '2026-12-28 14:30:00' }
    ],
    updates: [
      { id: 1, title: 'Free Legal Aid Camp — This Saturday', summary: 'District Legal Services Authority is hosting a free walk-in legal consultation camp from 9 AM to 4 PM.', category: 'Event', priority: 'High', published_date: '2026-12-28' },
      { id: 2, title: 'Updated Online Consumer Complaint Portal', summary: 'Citizens can now attach invoices and warranty PDFs directly while filing consumer grievances online.', category: 'Policy', priority: 'Normal', published_date: '2026-12-20' },
      { id: 3, title: '24/7 Cyber Fraud Reporting Helpline Active', summary: 'Report unauthorized UPI or card transactions immediately to improve fund recovery chances.', category: 'Alert', priority: 'High', published_date: '2026-12-15' },
      { id: 4, title: 'New Pro Bono Lawyers Joined Aidlink', summary: 'Six additional advocates specializing in labor, housing, and women safety are now available for free advice.', category: 'Community', priority: 'Normal', published_date: '2026-12-10' }
    ],
    indian_rights: [
      { id: 1, law_name: 'Article 14 — Constitution of India', topic: 'Equality', simple_title: 'Right to Equality', plain_explanation: 'Every person in India is equal before the law. The government cannot treat you unfairly because of your religion, caste, gender, or place of birth.', key_takeaway: 'Laws apply equally to everyone—rich or poor, citizen or leader.' },
      { id: 2, law_name: 'Article 19 — Constitution of India', topic: 'Freedom', simple_title: 'Right to Freedom', plain_explanation: 'Citizens have the right to express their opinions, meet peacefully without arms, form associations, move freely across India, and choose any lawful job.', key_takeaway: 'You can speak freely and work anywhere in India within reasonable legal limits.' },
      { id: 3, law_name: 'Article 21 — Constitution of India', topic: 'Life & Liberty', simple_title: 'Right to Life and Dignity', plain_explanation: 'No one can take away your life or personal freedom except through a fair legal process. Courts also recognize clean air, privacy, and education as part of this right.', key_takeaway: 'You have the right to live safely, privately, and with dignity.' },
      { id: 4, law_name: 'Article 39A — Constitution of India', topic: 'Legal Aid', simple_title: 'Right to Free Legal Aid', plain_explanation: 'The State must ensure that justice is never denied due to poverty. Eligible citizens—including women, children, and low-income workers—can get a free lawyer.', key_takeaway: 'Visit your District Legal Services Authority (DLSA) for free legal help.' },
      { id: 5, law_name: 'Right to Information (RTI) Act, 2005', topic: 'Transparency', simple_title: 'Right to Ask the Government Questions', plain_explanation: 'Any Indian citizen can request official information or records from a government office for a nominal fee, and the office must reply within 30 days.', key_takeaway: 'Hold public offices accountable by filing an RTI online or by post.' },
      { id: 6, law_name: 'Consumer Protection Act, 2019', topic: 'Consumer', simple_title: 'Protection Against Bad Products & Scams', plain_explanation: 'If you buy a defective product or face unfair charges, you can claim a refund, replacement, or compensation through Consumer Commissions.', key_takeaway: 'Always keep bills, receipts, and warranty cards as proof.' },
      { id: 7, law_name: 'POSH Act, 2013', topic: 'Women Safety', simple_title: 'Safe Workplace for Women', plain_explanation: 'Every workplace with 10 or more employees must have an Internal Complaints Committee (ICC) to handle sexual harassment complaints confidentially.', key_takeaway: 'Harassment at work is illegal—you have the right to report it safely.' },
      { id: 8, law_name: 'Information Technology Act, 2000', topic: 'Cyber Law', simple_title: 'Protection Against Online Crime', plain_explanation: 'Hacking, identity theft, online fraud, and sharing private images without consent are punishable crimes under Indian cyber law.', key_takeaway: 'Call 1930 immediately if you experience online financial fraud.' }
    ],
    directory: [
      { id: 1, name: 'National Legal Services Authority (NALSA)', org_type: 'Legal Aid Centre', location: 'New Delhi', address: '12/11, Jam Nagar House, Shahjahan Road, New Delhi - 110011', focus_area: 'Free legal aid, Lok Adalats, and victim compensation', services: 'Free Legal Aid, Lok Adalat Mediation, Victim Compensation, Legal Awareness Camps', phone: '15100', email: 'nalsa-dla@nic.in', website: 'https://nalsa.gov.in' },
      { id: 2, name: 'Tamil Nadu State Legal Services Authority', org_type: 'Legal Aid Centre', location: 'Chennai, TN', address: 'North Fort Road, High Court Campus, Chennai - 600104', focus_area: 'Statewide free legal representation and mediation', services: 'Free Legal Representation, Pre-Litigation Mediation, Family Counselling, Legal Aid Clinics', phone: '044-25342441', email: 'tnslsa@tn.gov.in', website: 'https://tnslsa.tn.gov.in' },
      { id: 3, name: 'District Legal Services Authority — Coimbatore', org_type: 'Legal Aid Centre', location: 'Coimbatore, TN', address: 'Combined Court Complex, Arts College Road, Coimbatore - 641018', focus_area: 'Local legal aid clinics, family mediation, court support', services: 'Court Assistance, Dispute Mediation, Women & Senior Citizen Aid, Paralegal Support', phone: '0422-2214620', email: 'dlsacbe@tn.gov.in', website: 'https://districts.ecourts.gov.in' },
      { id: 4, name: 'Human Rights Law Network (HRLN)', org_type: 'NGO', location: 'Pan India', address: '576, Masjid Road, Jangpura, New Delhi - 110014', focus_area: 'Human rights litigation, women safety, and labor justice', services: 'Public Interest Litigation, Women Safety Advocacy, Labor Rights Support, Fact-Finding', phone: '011-24374501', email: 'contact@hrln.org', website: 'https://hrln.org' },
      { id: 5, name: 'Majlis Legal Centre', org_type: 'NGO', location: 'Mumbai, MH', address: '2nd Floor, Building No. 4, Santacruz East, Mumbai - 400055', focus_area: 'Women and child rights advocacy and free legal counsel', services: 'Domestic Violence Support, Free Legal Counsel, Court Accompaniment, Rights Training', phone: '022-26661252', email: 'majlislaw@gmail.com', website: 'https://majlislaw.com' },
      { id: 6, name: 'Commonwealth Human Rights Initiative (CHRI)', org_type: 'NGO', location: 'New Delhi', address: '55A, Third Floor, Siddharth Chambers-1, Kalu Sarai, New Delhi - 110016', focus_area: 'Police reforms, RTI awareness, and access to justice', services: 'RTI Filing Help, Police Accountability Guidance, Prison Rights Aid, Legal Research', phone: '011-43180200', email: 'info@humanrightsinitiative.org', website: 'https://humanrightsinitiative.org' },
      { id: 7, name: 'Bar Council of India', org_type: 'Legal Organisation', location: 'New Delhi', address: '21, Rouse Avenue Institutional Area, New Delhi - 110002', focus_area: 'Legal profession regulation and legal education standards', services: 'Advocate Enrollment Info, Disciplinary Complaints, Legal Education Standards', phone: '011-49225000', email: 'info@barcouncilofindia.org', website: 'https://barcouncilofindia.org' },
      { id: 8, name: 'Vidhi Centre for Legal Policy', org_type: 'Legal Organisation', location: 'Bengaluru / Delhi', address: 'D-359, Defence Colony, New Delhi - 110024', focus_area: 'Independent legal research and public policy reform', services: 'Legal Policy Research, Legislative Drafting, Public Law Briefs, Citizen Law Guides', phone: '011-43102767', email: 'contact@vidhilegalpolicy.in', website: 'https://vidhilegalpolicy.in' }
    ],
    users: [],
    password_resets: [],
    feedback: [
      { id: 1, name: 'Priya N.', feedback_type: 'Review', rating: 5, message: 'Very clear explanation of Indian citizen rights in simple language!', created_at: '2026-12-27 09:00:00' }
    ],
    activity_logs: [
      { id: 1, action: 'System Initialized', details: 'Aidlink app ready with seeded legal guides, lawyers, and directory.', actor: 'System', created_at: '2026-12-25 09:00:00' },
      { id: 2, action: 'Aid Request Received', details: 'Consumer Protection request submitted by Arjun Verma.', actor: 'Arjun Verma', created_at: '2026-12-26 10:00:00' },
      { id: 3, action: 'Aid Request Received', details: 'High-urgency Labor & Employment request submitted by Kavitha R.', actor: 'Kavitha R.', created_at: '2026-12-28 14:30:00' }
    ]
  };

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    localStorage.setItem(STORE_KEY, JSON.stringify(DEFAULT_DB));
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }

  function saveDb(db) {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  }

  function nextId(arr) {
    return arr.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  }

  function jsonRes(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  function joinResources(db) {
    return db.resources.map(r => {
      const c = db.categories.find(cat => cat.id === Number(r.category_id)) || {};
      return Object.assign({}, r, {
        category_slug: c.slug || '',
        category_name: c.name || 'General',
        category_icon: c.icon || '📄'
      });
    });
  }

  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
    if (!rawUrl.startsWith('/api/') && !rawUrl.startsWith('file:///api/')) {
      return origFetch(input, init);
    }

    const cleanUrl = rawUrl.replace(/^file:\/\/\//, '/');
    const urlObj = new URL('http://aidlink.local' + cleanUrl);
    const p = urlObj.pathname;
    const method = ((init && init.method) || 'GET').toUpperCase();
    let body = {};
    if (init && init.body) {
      try { body = JSON.parse(init.body); } catch (_) { body = {}; }
    }

    const db = loadDb();
    const includes = (s, q) => String(s || '').toLowerCase().includes(String(q || '').toLowerCase());

    if (p === '/api/health') return jsonRes({ status: 'ok', app: 'Aidlink', mode: 'offline-apk' });
    if (p === '/api/stats') return jsonRes({ categories: db.categories.length, resources: db.resources.length, lawyers: db.lawyers.length, requests: db.aid_requests.length });
    if (p === '/api/categories') return jsonRes(db.categories);
    if (p === '/api/updates') return jsonRes(db.updates);

    if (p === '/api/dashboard') {
      return jsonRes({
        stats: { categories: db.categories.length, resources: db.resources.length, lawyers: db.lawyers.length, requests: db.aid_requests.length },
        awareness: joinResources(db).slice(0, 4),
        updates: db.updates.slice(0, 4),
        recentRequests: db.aid_requests.slice().reverse().slice(0, 4)
      });
    }

    if (p === '/api/admin/overview') {
      return jsonRes({
        stats: { users: db.users.length, resources: db.resources.length, requests: db.aid_requests.length, organisations: db.directory.length },
        activities: db.activity_logs.slice().reverse().slice(0, 20)
      });
    }

    if (p === '/api/resources' && method === 'GET') {
      const cat = urlObj.searchParams.get('category');
      const q = urlObj.searchParams.get('q');
      let list = joinResources(db);
      if (cat && cat !== 'all') list = list.filter(i => i.category_slug === cat);
      if (q) list = list.filter(i => includes(i.title, q) || includes(i.summary, q) || includes(i.content, q));
      return jsonRes(list);
    }
    if (p === '/api/resources' && method === 'POST') {
      const item = { id: nextId(db.resources), category_id: Number(body.category_id) || 1, title: body.title, summary: body.summary, content: body.content, read_time: body.read_time || '4 min read' };
      db.resources.push(item);
      db.activity_logs.push({ id: nextId(db.activity_logs), action: 'Resource Added', details: item.title, actor: 'Admin', created_at: new Date().toISOString() });
      saveDb(db);
      return jsonRes(item, 201);
    }
    let m = p.match(/^\/api\/resources\/(\d+)$/);
    if (m && method === 'DELETE') {
      const id = Number(m[1]);
      db.resources = db.resources.filter(r => r.id !== id);
      saveDb(db);
      return jsonRes({ deleted: true, id });
    }

    if (p === '/api/indian-rights') {
      const topic = urlObj.searchParams.get('topic');
      const q = urlObj.searchParams.get('q');
      let list = db.indian_rights;
      if (topic && topic !== 'all') list = list.filter(i => i.topic === topic);
      if (q) list = list.filter(i => includes(i.law_name, q) || includes(i.simple_title, q) || includes(i.plain_explanation, q));
      return jsonRes(list);
    }

    if (p === '/api/lawyers') {
      const spec = urlObj.searchParams.get('specialization');
      return jsonRes(spec && spec !== 'all' ? db.lawyers.filter(l => l.specialization === spec) : db.lawyers);
    }

    if (p === '/api/directory' && method === 'GET') {
      const t = urlObj.searchParams.get('type');
      const loc = urlObj.searchParams.get('location');
      const cat = urlObj.searchParams.get('category');
      const q = urlObj.searchParams.get('q');
      let list = db.directory;
      if (t && t !== 'all') list = list.filter(o => o.org_type === t);
      if (loc && loc !== 'all') list = list.filter(o => includes(o.location, loc));
      if (cat && cat !== 'all') list = list.filter(o => includes(o.focus_area, cat));
      if (q) list = list.filter(o => includes(o.name, q) || includes(o.location, q) || includes(o.focus_area, q));
      return jsonRes(list);
    }
    if (p === '/api/directory' && method === 'POST') {
      const org = Object.assign({ id: nextId(db.directory) }, body);
      db.directory.push(org);
      saveDb(db);
      return jsonRes(org, 201);
    }
    m = p.match(/^\/api\/directory\/(\d+)$/);
    if (m) {
      const id = Number(m[1]);
      if (method === 'GET') {
        const org = db.directory.find(o => o.id === id);
        return org ? jsonRes(org) : jsonRes({ error: 'Organisation not found.' }, 404);
      }
      if (method === 'PATCH') {
        const idx = db.directory.findIndex(o => o.id === id);
        if (idx < 0) return jsonRes({ error: 'Organisation not found.' }, 404);
        db.directory[idx] = Object.assign({}, db.directory[idx], body, { id });
        saveDb(db);
        return jsonRes(db.directory[idx]);
      }
      if (method === 'DELETE') {
        db.directory = db.directory.filter(o => o.id !== id);
        saveDb(db);
        return jsonRes({ deleted: true, id });
      }
    }

    if (p === '/api/services/search') {
      const loc = urlObj.searchParams.get('location');
      const cat = urlObj.searchParams.get('category');
      const q = urlObj.searchParams.get('q');
      let organisations = db.directory;
      let lawyers = db.lawyers;
      if (loc && loc !== 'all') {
        organisations = organisations.filter(o => includes(o.location, loc));
        lawyers = lawyers.filter(l => includes(l.location, loc));
      }
      if (cat && cat !== 'all') {
        organisations = organisations.filter(o => includes(o.focus_area, cat));
        lawyers = lawyers.filter(l => includes(l.specialization, cat));
      }
      if (q) {
        organisations = organisations.filter(o => includes(o.name, q) || includes(o.focus_area, q) || includes(o.location, q));
        lawyers = lawyers.filter(l => includes(l.name, q) || includes(l.specialization, q) || includes(l.location, q));
      }
      return jsonRes({ organisations, lawyers });
    }

    if (p === '/api/aid-requests' && method === 'GET') {
      return jsonRes(db.aid_requests.slice().reverse());
    }
    if (p === '/api/aid-requests' && method === 'POST') {
      const reqItem = {
        id: nextId(db.aid_requests),
        full_name: body.full_name,
        email: body.email,
        phone: body.phone,
        category: body.category,
        urgency: body.urgency || 'Medium',
        description: body.description,
        status: 'Pending',
        created_at: new Date().toISOString()
      };
      db.aid_requests.push(reqItem);
      db.activity_logs.push({ id: nextId(db.activity_logs), action: 'Aid Request Received', details: reqItem.category + ' request submitted by ' + reqItem.full_name, actor: reqItem.full_name, created_at: new Date().toISOString() });
      saveDb(db);
      return jsonRes(reqItem, 201);
    }
    m = p.match(/^\/api\/aid-requests\/(\d+)$/);
    if (m) {
      const id = Number(m[1]);
      if (method === 'PATCH') {
        const idx = db.aid_requests.findIndex(r => r.id === id);
        if (idx < 0) return jsonRes({ error: 'Not found.' }, 404);
        db.aid_requests[idx].status = body.status;
        saveDb(db);
        return jsonRes(db.aid_requests[idx]);
      }
      if (method === 'DELETE') {
        db.aid_requests = db.aid_requests.filter(r => r.id !== id);
        saveDb(db);
        return jsonRes({ deleted: true, id });
      }
    }

    if (p === '/api/notifications') {
      const ann = db.updates.map(u => ({ id: 'ann-' + u.id, type: 'announcement', title: u.title, message: u.summary, tag: u.category, priority: u.priority, timestamp: u.published_date }));
      const reqs = db.aid_requests.slice().reverse().map(r => ({ id: 'req-' + r.id, type: 'request_update', title: 'Request #' + r.id + ' is ' + r.status, message: r.category + ' request from ' + r.full_name + ' is currently marked as ' + r.status + '.', tag: 'Request Update', priority: r.status === 'Resolved' ? 'Normal' : 'High', timestamp: r.created_at }));
      return jsonRes(reqs.concat(ann));
    }

    if (p === '/api/feedback' && method === 'GET') return jsonRes(db.feedback.slice().reverse());
    if (p === '/api/feedback' && method === 'POST') {
      const fb = { id: nextId(db.feedback), name: body.name, feedback_type: body.feedback_type || 'Review', rating: Number(body.rating) || 5, message: body.message, created_at: new Date().toISOString() };
      db.feedback.push(fb);
      saveDb(db);
      return jsonRes(fb, 201);
    }

    if (p === '/api/users' && method === 'GET') {
      return jsonRes(db.users.map(u => ({ id: u.id, name: u.name, email: u.email, mobile: u.mobile, location: u.location, role: u.role })));
    }
    m = p.match(/^\/api\/users\/(\d+)\/profile$/);
    if (m && method === 'PUT') {
      const id = Number(m[1]);
      const u = db.users.find(x => x.id === id);
      if (!u) return jsonRes({ error: 'User not found.' }, 404);
      u.name = body.name || u.name;
      u.mobile = body.mobile ?? u.mobile;
      u.location = body.location ?? u.location;
      saveDb(db);
      return jsonRes({ id: u.id, name: u.name, email: u.email, mobile: u.mobile, location: u.location, role: u.role });
    }
    m = p.match(/^\/api\/users\/(\d+)\/change-password$/);
    if (m && method === 'POST') {
      const id = Number(m[1]);
      const u = db.users.find(x => x.id === id);
      if (!u) return jsonRes({ error: 'User not found.' }, 404);
      if (u.password !== body.current_password) return jsonRes({ error: 'Current password is incorrect.' }, 401);
      u.password = body.new_password;
      saveDb(db);
      return jsonRes({ message: 'Password updated successfully.' });
    }
    m = p.match(/^\/api\/users\/(\d+)$/);
    if (m && method === 'PATCH') {
      const id = Number(m[1]);
      const u = db.users.find(x => x.id === id);
      if (!u) return jsonRes({ error: 'User not found.' }, 404);
      if (body.role) u.role = body.role;
      saveDb(db);
      return jsonRes({ id: u.id, name: u.name, email: u.email, mobile: u.mobile, location: u.location, role: u.role });
    }
    if (m && method === 'DELETE') {
      const id = Number(m[1]);
      db.users = db.users.filter(x => x.id !== id);
      saveDb(db);
      return jsonRes({ deleted: true, id });
    }

    if (p === '/api/auth/register' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (db.users.some(u => u.email === email)) return jsonRes({ error: 'An account with this email already exists.' }, 409);
      const u = { id: nextId(db.users), name: body.name, email, mobile: body.mobile || '', location: body.location || '', password: body.password, role: 'citizen' };
      db.users.push(u);
      db.activity_logs.push({ id: nextId(db.activity_logs), action: 'User Registered', details: u.name + ' created an account.', actor: u.name, created_at: new Date().toISOString() });
      saveDb(db);
      return jsonRes({ id: u.id, name: u.name, email: u.email, mobile: u.mobile, location: u.location, role: u.role }, 201);
    }
    if (p === '/api/auth/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const u = db.users.find(x => x.email === email);
      if (!u || u.password !== body.password) return jsonRes({ error: 'Invalid email or password.' }, 401);
      return jsonRes({ id: u.id, name: u.name, email: u.email, mobile: u.mobile, location: u.location, role: u.role });
    }
    if (p === '/api/auth/forgot-password' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const u = db.users.find(x => x.email === email);
      if (!u) return jsonRes({ error: 'No account found with that email address.' }, 404);
      const token = String(Math.floor(100000 + Math.random() * 900000));
      db.password_resets.push({ email, token, used: false });
      saveDb(db);
      return jsonRes({ message: 'A 6-digit password reset code has been generated.', demo_reset_code: token });
    }
    if (p === '/api/auth/reset-password' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const rec = db.password_resets.slice().reverse().find(r => r.email === email && r.token === String(body.token || '').trim() && !r.used);
      if (!rec) return jsonRes({ error: 'Invalid or expired reset code.' }, 400);
      const u = db.users.find(x => x.email === email);
      if (u) u.password = body.new_password;
      rec.used = true;
      saveDb(db);
      return jsonRes({ message: 'Password reset successfully. You can now sign in.' });
    }

    return jsonRes({ error: 'API endpoint not found.' }, 404);
  };
})();
