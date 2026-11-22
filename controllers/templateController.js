const ReadyTemplate = require('../models/ReadyTemplate');
const PlatformAuditLog = require('../models/PlatformAuditLog');

// Pre-seeded template presets
const SEED_TEMPLATES = [
  // 1. ID Cards (Student)
  {
    name: 'Modern Student ID Card — Landscape',
    category: 'id_card',
    tags: ['Student', 'Landscape', 'RFID'],
    dimensions: { widthMm: 85.6, heightMm: 54, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'navy',
      schoolName: '{{school_name}}',
      title: 'STUDENT IDENTITY CARD',
      fields: ['Name: {{student_name}}', 'Roll No: {{roll_no}}', 'Class: {{class}} - {{section}}', 'Blood Group: {{blood_group}}', 'Phone: {{phone}}']
    }
  },
  {
    name: 'Classic Student ID Card — Portrait with QR',
    category: 'id_card',
    tags: ['Student', 'Portrait', 'QR Code'],
    dimensions: { widthMm: 54, heightMm: 85.6, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'teal',
      schoolName: '{{school_name}}',
      title: 'STUDENT PASS',
      fields: ['{{student_name}}', 'Class {{class}}-{{section}}', 'Adm No: {{admission_no}}', 'Valid Thru: {{academic_year}}']
    }
  },
  {
    name: 'Primary & Kindergarten Badge ID',
    category: 'id_card',
    tags: ['Primary', 'Kids', 'Colorful'],
    dimensions: { widthMm: 85.6, heightMm: 54, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'amber',
      schoolName: '{{school_name}}',
      title: 'JUNIOR SCHOLAR',
      fields: ['{{student_name}}', 'Grade: {{class}}', 'Guardian: {{father_name}}', 'Emergency: {{emergency_contact}}']
    }
  },

  // 2. Staff ID Cards
  {
    name: 'Executive Faculty & Teacher Badge',
    category: 'staff_id_card',
    tags: ['Faculty', 'Teacher', 'Vertical'],
    dimensions: { widthMm: 54, heightMm: 85.6, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'purple',
      schoolName: '{{school_name}}',
      title: 'FACULTY IDENTITY',
      fields: ['{{staff_name}}', 'Dept: {{department}}', 'Emp ID: {{employee_id}}', 'Designation: {{designation}}']
    }
  },
  {
    name: 'Transport Driver & Fleet Pass',
    category: 'staff_id_card',
    tags: ['Transport', 'Driver', 'Bus'],
    dimensions: { widthMm: 85.6, heightMm: 54, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'amber',
      schoolName: '{{school_name}}',
      title: 'CAMPUS TRANSPORT PASS',
      fields: ['Driver: {{staff_name}}', 'Route: {{route_name}}', 'Bus No: {{vehicle_no}}', 'License: {{license_no}}']
    }
  },

  // 3. Marksheets
  {
    name: 'CBSE Annual Academic Marksheet (Hologram Border)',
    category: 'marksheet',
    tags: ['CBSE', 'Report Card', 'A4'],
    dimensions: { widthMm: 210, heightMm: 297, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'gold',
      schoolName: '{{school_name}}',
      title: 'ANNUAL SCHOLASTIC PROGRESS REPORT',
      fields: ['Student: {{student_name}}', 'Roll: {{roll_no}}', 'Session: {{academic_year}}', 'Result: PASSED (Grade A1)']
    }
  },
  {
    name: 'NEP 360° Holistic Progress Card (HPC)',
    category: 'marksheet',
    tags: ['NEP 2020', 'Holistic', '360 Assessment'],
    dimensions: { widthMm: 297, heightMm: 210, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'teal',
      schoolName: '{{school_name}}',
      title: '360° HOLISTIC PROGRESS CARD',
      fields: ['Competency Domains', 'Self Reflection', 'Peer Review', 'Teacher Narrative']
    }
  },

  // 4. Fee Receipts
  {
    name: 'Thermal Pos Fee Receipt (80mm Auto-Cut)',
    category: 'fee_receipt',
    tags: ['Thermal', 'POS', '80mm'],
    dimensions: { widthMm: 80, heightMm: 160, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'mono',
      schoolName: '{{school_name}}',
      title: 'FEE PAYMENT RECEIPT',
      fields: ['Rec No: {{receipt_no}}', 'Date: {{date}}', 'Student: {{student_name}}', 'Total Paid: ₹{{amount}}']
    }
  },
  {
    name: 'Official 3-Part School/Parent/Bank Challan',
    category: 'fee_receipt',
    tags: ['Triplicate', 'Challan', 'Bank Copy'],
    dimensions: { widthMm: 297, heightMm: 210, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'navy',
      schoolName: '{{school_name}}',
      title: 'FEE CHALLAN (TRIPLICATE)',
      fields: ['Student Copy | School Copy | Bank Copy', 'Due Date: {{due_date}}', 'Tuition + Lab + Transport']
    }
  },

  // 5. Certificates
  {
    name: 'Bonafide Student Certificate (Govt Approved)',
    category: 'bonafide',
    tags: ['Bonafide', 'Official', 'Passport Verification'],
    dimensions: { widthMm: 210, heightMm: 297, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'gold',
      schoolName: '{{school_name}}',
      title: 'BONAFIDE CERTIFICATE',
      fields: ['This is to certify that {{student_name}} is a bonafide student of Grade {{class}}.']
    }
  },
  {
    name: 'School Leaving & Transfer Certificate (TC)',
    category: 'transfer_certificate',
    tags: ['TC', 'Leaving', 'Affiliated'],
    dimensions: { widthMm: 210, heightMm: 297, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'navy',
      schoolName: '{{school_name}}',
      title: 'TRANSFER CERTIFICATE',
      fields: ['TC Book No: {{tc_no}}', 'Admission No: {{admission_no}}', 'Conduct: Exemplary']
    }
  },
  {
    name: 'Course & Workshop Certificate — Kids',
    category: 'course_certificate',
    tags: ['Course', 'Diploma', 'Kids'],
    dimensions: { widthMm: 297, heightMm: 210, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'purple',
      schoolName: '{{school_name}}',
      title: 'CERTIFICATE OF COMPLETION',
      fields: ['Awarded to {{student_name}} for successfully completing Coding & Robotics Summer Camp.']
    }
  },
  {
    name: 'Annual Exam Admit Card & Hall Ticket',
    category: 'admit_card',
    tags: ['Admit Card', 'Hall Ticket', 'Exam Center'],
    dimensions: { widthMm: 210, heightMm: 148, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'navy',
      schoolName: '{{school_name}}',
      title: 'BOARD EXAM ADMIT CARD',
      fields: ['Candidate: {{student_name}}', 'Roll No: {{roll_no}}', 'Center Code: {{exam_center}}', 'Subject Timetable Attached']
    }
  },
  {
    name: 'Student Birthday Card & Principal Wishes',
    category: 'birthday_card',
    tags: ['Birthday', 'Wishes', 'Greeting'],
    dimensions: { widthMm: 210, heightMm: 148, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'amber',
      schoolName: '{{school_name}}',
      title: 'HAPPY BIRTHDAY!',
      fields: ['Wishing {{student_name}} a year filled with joy, wisdom and scholastic excellence!']
    }
  },
  {
    name: 'National Festival & Annual Sports Day Banner',
    category: 'festival_banner',
    tags: ['Banner', 'Festival', 'Sports'],
    dimensions: { widthMm: 297, heightMm: 210, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'teal',
      schoolName: '{{school_name}}',
      title: 'ANNUAL ATHLETIC MEET & SPORTS FESTIVAL',
      fields: ['Date: {{event_date}}', 'Venue: Campus Main Stadium', 'Chief Guest: District Magistrate']
    }
  },
  {
    name: 'Character & Conduct Certificate (Principal Sealed)',
    category: 'character_certificate',
    tags: ['Character', 'Good Conduct', 'Official'],
    dimensions: { widthMm: 210, heightMm: 297, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'gold',
      schoolName: '{{school_name}}',
      title: 'CHARACTER & CONDUCT CERTIFICATE',
      fields: ['This is to certify that {{student_name}} bears an exemplary moral character and disciplined conduct.']
    }
  },
  {
    name: 'Interactive QR Student Profile & Digital Badge',
    category: 'interactive',
    tags: ['Interactive', 'QR Code', 'Digital'],
    dimensions: { widthMm: 120, heightMm: 120, orientation: 'landscape' },
    isDesignerMade: true,
    contentJson: {
      theme: 'purple',
      schoolName: '{{school_name}}',
      title: 'DIGITAL PROFILE BADGE',
      fields: ['Scan to verify student credentials & attendance records online.', 'ID: {{student_name}}']
    }
  },
  {
    name: 'Academic Syllabus & Examination Schedule',
    category: 'academic',
    tags: ['Academic', 'Syllabus', 'Exam'],
    dimensions: { widthMm: 210, heightMm: 297, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'navy',
      schoolName: '{{school_name}}',
      title: 'ACADEMIC SYLLABUS & SCHEDULE',
      fields: ['Session: {{academic_year}}', 'Course Curriculum & Examination Dates']
    }
  },
  {
    name: 'Universal Institutional Circular & Notice',
    category: 'general',
    tags: ['General', 'Circular', 'Notice'],
    dimensions: { widthMm: 210, heightMm: 297, orientation: 'portrait' },
    isDesignerMade: true,
    contentJson: {
      theme: 'mono',
      schoolName: '{{school_name}}',
      title: 'INSTITUTIONAL CIRCULAR',
      fields: ['Notice Ref: {{circular_no}}', 'Date: {{date}}', 'To all respected Parents, Guardians & Students']
    }
  }
];

// 1. Get all templates with seed fallback
exports.getAllTemplates = async (req, res) => {
  try {
    const { category, search } = req.query;
    
    // Auto-seed if empty
    const count = await ReadyTemplate.countDocuments();
    if (count === 0) {
      await ReadyTemplate.insertMany(SEED_TEMPLATES);
    }

    const query = {};
    if (category && category !== 'All' && category !== 'all') {
      query.category = category.toLowerCase().replace(/\s+/g, '_');
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const templates = await ReadyTemplate.find(query).sort({ createdAt: -1 });

    // Category distribution counts
    const allTemplates = await ReadyTemplate.find({}, 'category');
    const categoryCounts = {};
    allTemplates.forEach(t => {
      categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
    });

    res.json({
      success: true,
      total: templates.length,
      categoryCounts,
      templates
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Get single template
exports.getTemplateById = async (req, res) => {
  try {
    const { id } = req.params;
    const template = await ReadyTemplate.findById(id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Create Template
exports.createTemplate = async (req, res) => {
  try {
    const { name, category, dimensions, contentJson, tags, thumbnailUrl } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Template name is required' });

    const template = new ReadyTemplate({
      name,
      category: (category || 'id_card').toLowerCase().replace(/\s+/g, '_'),
      dimensions: dimensions || { widthMm: 85.6, heightMm: 54, orientation: 'landscape' },
      contentJson: contentJson || {},
      tags: tags || ['Custom'],
      thumbnailUrl: thumbnailUrl || '',
      isDesignerMade: true,
      createdBy: 'Super Admin (RAJ YADAV)'
    });

    await template.save();

    try {
      await PlatformAuditLog.create({
        action: 'TEMPLATE_CREATED',
        targetType: 'Template',
        targetId: String(template._id),
        targetName: template.name,
        actor: 'Super Admin (RAJ YADAV)',
        details: { category: template.category }
      });
    } catch (_) {}

    res.status(201).json({ success: true, message: 'Template created successfully', template });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Update Template
exports.updateTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, dimensions, contentJson, tags, thumbnailUrl } = req.body;

    const template = await ReadyTemplate.findById(id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });

    if (name) template.name = name;
    if (category) template.category = category.toLowerCase().replace(/\s+/g, '_');
    if (dimensions) template.dimensions = dimensions;
    if (contentJson) template.contentJson = contentJson;
    if (tags) template.tags = tags;
    if (thumbnailUrl !== undefined) template.thumbnailUrl = thumbnailUrl;

    await template.save();

    try {
      await PlatformAuditLog.create({
        action: 'TEMPLATE_UPDATED',
        targetType: 'Template',
        targetId: String(template._id),
        targetName: template.name,
        actor: 'Super Admin (RAJ YADAV)',
        details: { category: template.category }
      });
    } catch (_) {}

    res.json({ success: true, message: 'Template updated successfully', template });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Delete Template
exports.deleteTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    await ReadyTemplate.findByIdAndDelete(id);

    try {
      await PlatformAuditLog.create({
        action: 'TEMPLATE_DELETED',
        targetType: 'Template',
        targetId: String(id),
        targetName: 'Template #' + id,
        actor: 'Super Admin (RAJ YADAV)'
      });
    } catch (_) {}

    res.json({ success: true, message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 6. Clone / Duplicate Template
exports.cloneTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const original = await ReadyTemplate.findById(id);
    if (!original) return res.status(404).json({ success: false, message: 'Template not found' });

    const clone = new ReadyTemplate({
      name: `${original.name} (Copy)`,
      category: original.category,
      dimensions: original.dimensions,
      contentJson: original.contentJson,
      tags: [...(original.tags || []), 'Copy'],
      thumbnailUrl: original.thumbnailUrl,
      isDesignerMade: true,
      createdBy: 'Super Admin (RAJ YADAV)'
    });

    await clone.save();

    res.status(201).json({ success: true, message: 'Template duplicated successfully', template: clone });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
