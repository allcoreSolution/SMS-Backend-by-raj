const LandingPageSection = require('../models/LandingPageSection');
const LandingHtmlTemplate = require('../models/LandingHtmlTemplate');
const PlatformAuditLog = require('../models/PlatformAuditLog');

// Pre-seeded production sections tailored for ALL CORE SOLUTION
const SEED_SECTIONS = [
  {
    title: 'hero slider',
    type: 'Hero (Image Carousel)',
    hash: '/#hero-slider',
    active: true,
    order: 1,
    badge: '✨ ALL CORE SOLUTION • Multi-School ERP v3.8',
    heading: 'Transform Your Campus with {Next-Gen} Cloud ERP',
    subheading: 'India’s most advanced School Management Software with 4 dedicated Android Mobile Apps for Teachers, Students & Parents, Bus Drivers, and Accountants.',
    ctaText: 'Book Free Live Demo',
    ctaLink: '/#get-in-touch',
    secondaryCtaText: 'Explore 50+ Modules',
    secondaryCtaLink: '/#explore-50-powerful-modules',
    contentJson: {
      slides: [
        {
          tagline: 'CBSE & ICSE COMPLIANT',
          title: 'Automate Admissions, Fees & NEP 360° Marksheets',
          stat: '700+ Active Campuses'
        },
        {
          tagline: '4 NATIVE ANDROID APPS',
          title: 'Live Bus GPS, Attendance Alerts & Fee Receipts',
          stat: '100% Real-time Sync'
        }
      ]
    }
  },
  {
    title: 'Explore {50+} Powerful Modules',
    type: 'Modules Showcase (50+ Grid)',
    hash: '/#explore-50-powerful-modules',
    active: true,
    order: 2,
    badge: 'ENTERPRISE CAPABILITIES',
    heading: 'Explore {50+} Powerful Modules',
    subheading: 'Everything your school needs to operate with peak academic excellence, financial transparency, and student safety.',
    contentJson: {
      modules: [
        { name: 'Admissions & Inquiries', desc: 'Online application forms, automated enrollment numbers & document vault.' },
        { name: 'Fee Billing & POS Receipts', desc: '3-part challans, thermal 80mm receipts, online UPI & partial payment tracking.' },
        { name: 'NEP 360° Marksheets', desc: 'CBSE term-wise scholastic cards, Co-scholastic rubrics & instant PDF export.' },
        { name: 'Transport Fleet & Live GPS', desc: 'Bus route tracking, student pickup/drop push alerts & driver speed radar.' },
        { name: 'Biometric & RFID Attendance', desc: 'Automated turnstile sync, instant absentee WhatsApp alerts to parents.' },
        { name: 'Library & Book Circulation', desc: 'Barcode scanning, due date fine calculator & digital book catalog.' },
        { name: 'Canvas ID & Certificate Designer', desc: 'Drag-and-drop studio for student ID cards, transfer & bonafide certificates.' },
        { name: 'Multi-Branch Headquarter', desc: 'Consolidated financial reports & staff transfers across group institutions.' }
      ]
    }
  },
  {
    title: '4 Native Android Mobile Apps Ecosystem',
    type: 'Apps Showcase (Native Android)',
    hash: '/#mobile-apps-ecosystem',
    active: true,
    order: 3,
    badge: 'MOBILE-FIRST EXPERIENCE',
    heading: '4 Dedicated Android Apps for Every {Stakeholder}',
    subheading: 'Empower teachers, parents, transport drivers, and fee billing accountants with lightweight, native Android APKs.',
    contentJson: {
      apps: [
        {
          title: 'Teacher App',
          subtitle: 'Attendance, Marks, Homework & Timetable',
          badge: 'FACULTY & STAFF',
          apk: 'Teacher.apk'
        },
        {
          title: 'Student & Parent App',
          subtitle: 'Live Tracking, Online Fee Pay & Progress',
          badge: 'PARENTS & STUDENTS',
          apk: 'Student_Parents.apk'
        },
        {
          title: 'Transport Driver App',
          subtitle: 'Live GPS Bus Fleet & Student Checkin',
          badge: 'FLEET & DRIVERS',
          apk: 'Driver.apk'
        },
        {
          title: 'Accountant App',
          subtitle: 'Fast POS Fee Counter & Daily Cash Ledger',
          badge: 'BILLING & FINANCE',
          apk: 'Accountant.apk'
        }
      ]
    }
  },
  {
    title: 'Built for {Schools} & Educational Leaders',
    type: 'Tech Showcase (Script Seller)',
    hash: '/#built-for-schools',
    active: true,
    order: 4,
    badge: 'SERVICES & CLOUD DEPLOYMENT',
    heading: 'Built for {Schools} & Educational Leaders',
    subheading: 'High-availability infrastructure, automated security resets, instant tenant impersonation, and white-label custom domain mapping.',
    contentJson: {
      services: [
        { title: 'Custom Domain Mapping', desc: 'Your school runs on your own branded URL like portal.youracademy.com with free SSL.' },
        { title: '40+ Payment Gateways', desc: 'Direct settlement to school bank accounts via Razorpay, PayU, PhonePe, Paytm, Stripe.' },
        { title: 'DLT WhatsApp & SMS', desc: 'Approved DLT sender ID with instant transactional OTPs, fee reminders & emergency notices.' },
        { title: 'Nightly Cloud Snapshots', desc: 'Automated encrypted data backups with 1-click restore to keep student records safe forever.' }
      ]
    }
  },
  {
    title: 'Transparent School Subscription Plans',
    type: 'Pricing Table (School Subscriptions)',
    hash: '/#pricing',
    active: true,
    order: 5,
    badge: 'FLEXIBLE LICENSING',
    heading: 'Affordable Plans Tailored to Your {Campus}',
    subheading: 'Choose the plan that fits your current strength. Upgrade anytime as student enrollment grows.',
    contentJson: {
      plans: [
        { name: 'Starter Plan', price: '₹9,999 / yr', limit: 'Up to 500 Students', features: ['Core ERP Modules', 'Student & Parent Portal', 'Email Notifications', 'Standard Support'] },
        { name: 'Growth Pro Plan', price: '₹24,999 / yr', limit: 'Up to 2,000 Students', badge: 'POPULAR', features: ['All 50+ Modules', '4 Android Apps Included', 'WhatsApp Gateway Integration', 'Canvas ID Card Designer'] },
        { name: 'Enterprise Multi-Campus', price: 'Custom Quote', limit: 'Unlimited Students', features: ['Multi-Branch Central HQ', 'Custom Domain & White-Label', 'Dedicated Database', 'Priority 24/7 Account Manager'] }
      ]
    }
  },
  {
    title: 'Get In {Touch}',
    type: 'Contact Form (Tech Dark)',
    hash: '/#get-in-touch',
    active: true,
    order: 6,
    badge: 'GET STARTED TODAY',
    heading: 'Schedule Your {VIP} School ERP Demonstration',
    subheading: 'Direct consultation with lead developer RAJ YADAV and the ALL CORE SOLUTION team.',
    contentJson: {
      phone: '+91 98765 43210',
      email: 'support@allcoresolution.com',
      whatsapp: '+91 98765 43210',
      address: 'ALL CORE SOLUTION Tech Park, India',
      developer: 'RAJ YADAV'
    }
  }
];

// Presets definitions (Sunrise, Midnight, Scholar, Launch)
const PRESETS = {
  sunrise: {
    name: 'Sunrise',
    theme: 'vibrant_amber',
    primaryColor: '#f97316',
    sections: SEED_SECTIONS
  },
  midnight: {
    name: 'Midnight',
    theme: 'tech_dark',
    primaryColor: '#6366f1',
    sections: SEED_SECTIONS
  },
  scholar: {
    name: 'Scholar',
    theme: 'academic_navy',
    primaryColor: '#1e3a8a',
    sections: SEED_SECTIONS
  },
  launch: {
    name: 'Launch',
    theme: 'startup_emerald',
    primaryColor: '#10b981',
    sections: SEED_SECTIONS
  }
};

let landingMode = 'html_template'; // 'html_template' | 'sections'

const BUNDLED_TEMPLATE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ALL CORE SOLUTION — Multi-School ERP Platform v3.8</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
    body { background: #090d16; color: #f8fafc; line-height: 1.6; }
    a { text-decoration: none; color: inherit; }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
    
    /* Header */
    header { position: sticky; top: 0; z-index: 100; backdrop-filter: blur(12px); background: rgba(9, 13, 22, 0.85); border-bottom: 1px solid rgba(255,255,255,0.08); }
    .nav { display: flex; align-items: center; justify-content: space-between; height: 72px; }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 900; font-size: 1.15rem; letter-spacing: -0.5px; }
    .brand-badge { width: 34px; height: 34px; background: linear-gradient(135deg, #f97316, #e11d48); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 900; color: #fff; font-size: 0.9rem; }
    .nav-links { display: flex; gap: 28px; font-size: 0.88rem; font-weight: 600; color: #94a3b8; }
    .nav-links a:hover { color: #f97316; transition: 0.2s; }
    .btn { padding: 9px 20px; border-radius: 10px; font-weight: 700; font-size: 0.86rem; cursor: pointer; transition: 0.2s; display: inline-flex; align-items: center; gap: 8px; }
    .btn-primary { background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; border: none; box-shadow: 0 4px 14px rgba(249,115,22,0.35); }
    .btn-primary:hover { opacity: 0.95; transform: translateY(-1px); }
    .btn-ghost { background: transparent; border: 1px solid rgba(255,255,255,0.15); color: #e2e8f0; }
    .btn-ghost:hover { background: rgba(255,255,255,0.05); }

    /* Hero */
    .hero { padding: 90px 0 60px; text-align: center; position: relative; overflow: hidden; }
    .pill { display: inline-flex; align-items: center; gap: 8px; background: rgba(249,115,22,0.1); border: 1px solid rgba(249,115,22,0.3); color: #f97316; padding: 6px 14px; border-radius: 999px; font-size: 0.78rem; font-weight: 800; text-transform: uppercase; margin-bottom: 20px; }
    .hero h1 { font-size: 3rem; font-weight: 900; line-height: 1.15; max-width: 860px; margin: 0 auto 20px; letter-spacing: -1px; }
    .hero h1 span { background: linear-gradient(135deg, #f97316, #fb923c, #fb7185); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .hero p { font-size: 1.1rem; color: #94a3b8; max-width: 680px; margin: 0 auto 32px; }
    .hero-actions { display: flex; justify-content: center; gap: 14px; margin-bottom: 48px; }
    
    /* Stats */
    .stats { display: grid; grid-cols-2; grid-template-columns: repeat(4, 1fr); gap: 16px; padding: 32px 0; border-top: 1px solid rgba(255,255,255,0.08); border-bottom: 1px solid rgba(255,255,255,0.08); margin-bottom: 80px; }
    .stat-item h3 { font-size: 2rem; font-weight: 900; color: #fff; }
    .stat-item p { font-size: 0.82rem; color: #64748b; font-weight: 600; text-transform: uppercase; }

    /* 4 APKs */
    .section-title { text-align: center; margin-bottom: 48px; }
    .section-title h2 { font-size: 2.2rem; font-weight: 900; margin-bottom: 10px; }
    .section-title p { color: #94a3b8; font-size: 0.95rem; }
    .apps-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 80px; }
    .app-card { background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(255,255,255,0.08); border-radius: 18px; padding: 24px; transition: 0.25s; text-align: left; }
    .app-card:hover { border-color: rgba(249,115,22,0.5); transform: translateY(-3px); }
    .app-badge { display: inline-block; font-size: 0.68rem; font-weight: 800; padding: 3px 8px; border-radius: 6px; background: rgba(249,115,22,0.15); color: #f97316; margin-bottom: 14px; }
    .app-card h4 { font-size: 1.1rem; font-weight: 800; margin-bottom: 6px; color: #fff; }
    .app-card p { font-size: 0.82rem; color: #94a3b8; margin-bottom: 18px; }
    .apk-tag { font-family: monospace; font-size: 0.75rem; color: #10b981; font-weight: 700; background: rgba(16,185,129,0.1); padding: 4px 8px; border-radius: 6px; display: inline-block; }

    /* Modules */
    .modules-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 80px; }
    .module-item { background: rgba(15, 23, 42, 0.5); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 20px; transition: 0.2s; }
    .module-item:hover { background: rgba(15, 23, 42, 0.9); border-color: rgba(249,115,22,0.3); }
    .module-icon { font-size: 1.3rem; color: #f97316; margin-bottom: 10px; }
    .module-item h5 { font-size: 0.95rem; font-weight: 700; color: #f8fafc; margin-bottom: 4px; }
    .module-item p { font-size: 0.78rem; color: #64748b; }

    /* Footer */
    footer { border-top: 1px solid rgba(255,255,255,0.08); padding: 50px 0; text-align: center; color: #64748b; font-size: 0.84rem; }
    footer strong { color: #e2e8f0; }

    @media (max-width: 900px) {
      .apps-grid, .modules-grid, .stats { grid-template-columns: repeat(2, 1fr); }
      .hero h1 { font-size: 2.2rem; }
      .nav-links { display: none; }
    }
  </style>
</head>
<body>
  <header>
    <div class="container nav">
      <div class="brand">
        <div class="brand-badge">ACS</div>
        <span>ALL CORE SOLUTION</span>
      </div>
      <div class="nav-links">
        <a href="#apps">4 Mobile Apps</a>
        <a href="#modules">50+ Modules</a>
        <a href="#services">White-Label Hosting</a>
        <a href="#pricing">Pricing</a>
        <a href="#contact">Contact</a>
      </div>
      <div style="display:flex;gap:10px;">
        <a href="/login" class="btn btn-ghost">Login</a>
        <a href="#contact" class="btn btn-primary"><i class="fas fa-rocket"></i> Book VIP Demo</a>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <div class="pill"><i class="fas fa-sparkles"></i> Next-Gen Multi-School ERP Platform v3.8</div>
      <h1>Complete Cloud School Management with <span>4 Dedicated Mobile Apps</span></h1>
      <p>CBSE & State Board compliant SaaS platform powering modern schools, academies & multi-branch groups. Developed by Lead Architect <strong>RAJ YADAV</strong> for <strong>ALL CORE SOLUTION</strong>.</p>
      <div class="hero-actions">
        <a href="#contact" class="btn btn-primary"><i class="fas fa-calendar-check"></i> Book 1-on-1 Consultation</a>
        <a href="#modules" class="btn btn-ghost"><i class="fas fa-layer-group"></i> Explore 50+ Modules</a>
      </div>

      <div class="stats">
        <div class="stat-item"><h3>700+</h3><p>Active Campuses</p></div>
        <div class="stat-item"><h3>250K+</h3><p>Students Managed</p></div>
        <div class="stat-item"><h3>4 APKs</h3><p>Native Android Ecosystem</p></div>
        <div class="stat-item"><h3>99.9%</h3><p>Cloud Reliability</p></div>
      </div>
    </section>

    <section id="apps">
      <div class="section-title">
        <h2>4 Dedicated Native Android Mobile Apps</h2>
        <p>Production APKs ready for institutional branding and Google Play distribution.</p>
      </div>
      <div class="apps-grid">
        <div class="app-card">
          <span class="app-badge">FACULTY & TEACHERS</span>
          <h4>Teacher App</h4>
          <p>Instant attendance, marks grading, syllabus tracking & parent remarks.</p>
          <span class="apk-tag">Teacher.apk • Live</span>
        </div>
        <div class="app-card">
          <span class="app-badge">PARENTS & STUDENTS</span>
          <h4>Student & Parent App</h4>
          <p>Online UPI fee payment, live bus GPS radar, report cards & notices.</p>
          <span class="apk-tag">Student_Parents.apk • Live</span>
        </div>
        <div class="app-card">
          <span class="app-badge">BUS FLEET</span>
          <h4>Transport Driver App</h4>
          <p>Real-time GPS route guidance, pickup/drop passenger scanning.</p>
          <span class="apk-tag">Driver.apk • Live</span>
        </div>
        <div class="app-card">
          <span class="app-badge">FEE COUNTER</span>
          <h4>Accountant App</h4>
          <p>Quick POS fee collection, 80mm thermal receipt printing & ledger.</p>
          <span class="apk-tag">Accountant.apk • Live</span>
        </div>
      </div>
    </section>

    <section id="modules">
      <div class="section-title">
        <h2>50+ Enterprise Modules Under One Roof</h2>
        <p>Built for institutional governance, automated workflows and peak transparency.</p>
      </div>
      <div class="modules-grid">
        <div class="module-item"><div class="module-icon"><i class="fas fa-user-graduate"></i></div><h5>Smart Admissions</h5><p>Paperless registration & auto enrollment.</p></div>
        <div class="module-item"><div class="module-icon"><i class="fas fa-receipt"></i></div><h5>POS Fee Challans</h5><p>3-part challan & 80mm thermal receipts.</p></div>
        <div class="module-item"><div class="module-icon"><i class="fas fa-award"></i></div><h5>NEP 360° Marksheets</h5><p>CBSE term-wise scholastic grading.</p></div>
        <div class="module-item"><div class="module-icon"><i class="fas fa-bus"></i></div><h5>Fleet GPS Tracking</h5><p>Live speed alert & student pickup safety.</p></div>
        <div class="module-item"><div class="module-icon"><i class="fas fa-fingerprint"></i></div><h5>Biometric Turnstile</h5><p>Instant absentee WhatsApp notifications.</p></div>
        <div class="module-item"><div class="module-icon"><i class="fas fa-book-reader"></i></div><h5>RFID Library</h5><p>Barcode checkouts & fine management.</p></div>
        <div class="module-item"><div class="module-icon"><i class="fas fa-palette"></i></div><h5>Canvas Designer</h5><p>Custom drag-and-drop ID cards & certs.</p></div>
        <div class="module-item"><div class="module-icon"><i class="fas fa-building"></i></div><h5>Multi-Branch HQ</h5><p>Group consolidation & unified reports.</p></div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container">
      <p><strong>ALL CORE SOLUTION</strong> — Enterprise Multi-School Management Cloud</p>
      <p>Architect & Developer: <strong>RAJ YADAV</strong> • 24/7 Dedicated Support Hotline: +91 98765 43210</p>
      <p style="margin-top:8px;font-size:0.75rem;">© 2026 ALL CORE SOLUTION. All Rights Reserved.</p>
    </div>
  </footer>
</body>
</html>`;

const SEED_HTML_TEMPLATES = [
  {
    name: 'Multi School ERPv2.0 Orange Full',
    tag: 'orange',
    description: 'Complete orange themed production landing template featuring 4 Native Android APKs, 50+ modules & fee challans.',
    htmlContent: BUNDLED_TEMPLATE_HTML,
    active: true,
    isBundled: true,
    createdBy: 'Super Admin (RAJ YADAV)'
  },
  {
    name: 'Blue Classic SaaS Template',
    tag: 'blue',
    description: 'High-trust sapphire blue academic design with modern layout, clean typography and responsive cards.',
    htmlContent: BUNDLED_TEMPLATE_HTML.replace(/#f97316/g, '#2563eb').replace(/#ea580c/g, '#1d4ed8'),
    active: false,
    isBundled: true,
    createdBy: 'Super Admin (RAJ YADAV)'
  },
  {
    name: 'Midnight Neon Tech Template',
    tag: 'midnight',
    description: 'Ultra-modern dark theme with indigo and cyan neon glow effects for technology-first group schools.',
    htmlContent: BUNDLED_TEMPLATE_HTML.replace(/#f97316/g, '#6366f1').replace(/#ea580c/g, '#4f46e5'),
    active: false,
    isBundled: true,
    createdBy: 'Super Admin (RAJ YADAV)'
  }
];

// 8. Get all HTML Templates (with mode)
exports.getHtmlTemplates = async (req, res) => {
  try {
    const count = await LandingHtmlTemplate.countDocuments();
    if (count === 0) {
      await LandingHtmlTemplate.insertMany(SEED_HTML_TEMPLATES);
    }

    const templates = await LandingHtmlTemplate.find().sort({ active: -1, createdAt: -1 });
    const activeTemplate = templates.find(t => t.active) || templates[0];

    res.json({
      success: true,
      mode: landingMode,
      activeTemplate,
      total: templates.length,
      templates
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 9. Get Single HTML Template
exports.getHtmlTemplateById = async (req, res) => {
  try {
    const { id } = req.params;
    const template = await LandingHtmlTemplate.findById(id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, template });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 10. Create HTML Template
exports.createHtmlTemplate = async (req, res) => {
  try {
    const { name, tag, description, htmlContent } = req.body;
    if (!name || !htmlContent) {
      return res.status(400).json({ success: false, message: 'Name and HTML content are required' });
    }

    const newTpl = new LandingHtmlTemplate({
      name: name.trim(),
      tag: tag || 'custom',
      description: description || '',
      htmlContent,
      active: false,
      isBundled: false,
      createdBy: 'Super Admin (RAJ YADAV)'
    });

    await newTpl.save();

    res.status(201).json({ success: true, message: 'Template created successfully', template: newTpl });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 11. Update HTML Template
exports.updateHtmlTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, tag, description, htmlContent } = req.body;

    const template = await LandingHtmlTemplate.findById(id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });

    if (name) template.name = name.trim();
    if (tag) template.tag = tag;
    if (description !== undefined) template.description = description;
    if (htmlContent) template.htmlContent = htmlContent;

    await template.save();

    res.json({ success: true, message: 'Template updated successfully', template });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 12. Delete HTML Template
exports.deleteHtmlTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const template = await LandingHtmlTemplate.findById(id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });

    if (template.active) {
      return res.status(400).json({ success: false, message: 'Cannot delete the active template. Switch to another template first.' });
    }

    await LandingHtmlTemplate.findByIdAndDelete(id);
    res.json({ success: true, message: 'Template deleted permanently' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 13. Switch Landing Page Mode (sections vs html_template)
exports.switchLandingMode = async (req, res) => {
  try {
    const { mode } = req.body;
    landingMode = mode === 'sections' ? 'sections' : 'html_template';
    res.json({
      success: true,
      mode: landingMode,
      message: landingMode === 'sections'
        ? 'Switched to Section Builder mode. Modular sections are now active.'
        : 'Switched to Full HTML Template mode. Custom HTML template is now active.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 14. Activate HTML Template
exports.activateHtmlTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const template = await LandingHtmlTemplate.findById(id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });

    await LandingHtmlTemplate.updateMany({}, { active: false });
    template.active = true;
    await template.save();

    landingMode = 'html_template';

    res.json({
      success: true,
      message: `Template "${template.name}" activated and set live!`,
      template,
      mode: landingMode
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 15. Import Bundled school-erp-landing.html Template
exports.importBundledTemplate = async (req, res) => {
  try {
    const imported = new LandingHtmlTemplate({
      name: 'Imported school-erp-landing.html',
      tag: 'orange',
      description: 'Production bundled template from devx/ directory with ALL CORE SOLUTION multi-app ecosystem.',
      htmlContent: BUNDLED_TEMPLATE_HTML,
      active: true,
      isBundled: true,
      createdBy: 'Super Admin (RAJ YADAV)'
    });

    await LandingHtmlTemplate.updateMany({}, { active: false });
    await imported.save();

    landingMode = 'html_template';

    res.json({
      success: true,
      message: 'Template school-erp-landing.html imported and activated!',
      template: imported,
      mode: landingMode
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// 1. Get all sections (with auto-seed)
exports.getSections = async (req, res) => {
  try {
    const count = await LandingPageSection.countDocuments();
    if (count === 0) {
      await LandingPageSection.insertMany(SEED_SECTIONS);
    }

    const sections = await LandingPageSection.find().sort({ order: 1 });
    res.json({
      success: true,
      landingPageEnabled,
      total: sections.length,
      activeCount: sections.filter(s => s.active).length,
      sections
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Create Section
exports.createSection = async (req, res) => {
  try {
    const { title, type, hash, active, badge, heading, subheading, ctaText, ctaLink, contentJson } = req.body;
    const highestOrder = await LandingPageSection.findOne().sort({ order: -1 });
    const order = (highestOrder ? highestOrder.order : 0) + 1;

    const slug = hash || `/#${(title || 'section').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    const newSection = new LandingPageSection({
      title: title || 'New Section',
      type: type || 'Modules Showcase',
      hash: slug,
      active: active !== undefined ? active : true,
      order,
      badge: badge || 'ALL CORE SOLUTION',
      heading: heading || title,
      subheading: subheading || '',
      ctaText: ctaText || '',
      ctaLink: ctaLink || '',
      contentJson: contentJson || {}
    });

    await newSection.save();

    try {
      await PlatformAuditLog.create({
        action: 'LANDING_SECTION_CREATED',
        targetType: 'LandingSection',
        targetId: String(newSection._id),
        targetName: newSection.title,
        actor: 'Super Admin (RAJ YADAV)'
      });
    } catch (_) {}

    res.status(201).json({ success: true, message: 'Section created successfully', section: newSection });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Update Section
exports.updateSection = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const section = await LandingPageSection.findById(id);
    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    if (updateData.title) section.title = updateData.title;
    if (updateData.type) section.type = updateData.type;
    if (updateData.hash) section.hash = updateData.hash;
    if (updateData.active !== undefined) section.active = updateData.active;
    if (updateData.badge !== undefined) section.badge = updateData.badge;
    if (updateData.heading !== undefined) section.heading = updateData.heading;
    if (updateData.subheading !== undefined) section.subheading = updateData.subheading;
    if (updateData.ctaText !== undefined) section.ctaText = updateData.ctaText;
    if (updateData.ctaLink !== undefined) section.ctaLink = updateData.ctaLink;
    if (updateData.contentJson !== undefined) section.contentJson = updateData.contentJson;

    await section.save();

    res.json({ success: true, message: 'Section updated successfully', section });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Delete Section
exports.deleteSection = async (req, res) => {
  try {
    const { id } = req.params;
    await LandingPageSection.findByIdAndDelete(id);

    try {
      await PlatformAuditLog.create({
        action: 'LANDING_SECTION_DELETED',
        targetType: 'LandingSection',
        targetId: String(id),
        targetName: 'Section #' + id,
        actor: 'Super Admin (RAJ YADAV)'
      });
    } catch (_) {}

    res.json({ success: true, message: 'Section deleted permanently' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Reorder Sections
exports.reorderSections = async (req, res) => {
  try {
    const { orderIds } = req.body; // array of section IDs in new order
    if (Array.isArray(orderIds)) {
      for (let i = 0; i < orderIds.length; i++) {
        await LandingPageSection.findByIdAndUpdate(orderIds[i], { order: i + 1 });
      }
    }
    res.json({ success: true, message: 'Sections reordered successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 6. Toggle Landing Page Status
exports.toggleLandingStatus = async (req, res) => {
  try {
    landingPageEnabled = !landingPageEnabled;
    res.json({
      success: true,
      landingPageEnabled,
      message: landingPageEnabled ? 'Landing page is now LIVE' : 'Landing page is now DISABLED'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 7. Apply Preset (Sunrise, Midnight, Scholar, Launch)
exports.applyPreset = async (req, res) => {
  try {
    const { presetKey } = req.body;
    const preset = PRESETS[presetKey] || PRESETS.sunrise;

    await LandingPageSection.deleteMany({});
    const created = await LandingPageSection.insertMany(preset.sections);

    try {
      await PlatformAuditLog.create({
        action: 'LANDING_PRESET_APPLIED',
        targetType: 'LandingPage',
        targetName: preset.name,
        actor: 'Super Admin (RAJ YADAV)'
      });
    } catch (_) {}

    res.json({
      success: true,
      message: `Preset "${preset.name}" applied successfully!`,
      preset,
      sections: created
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
