// utils/permissionsMaster.js

const SUPERADMIN_PERMISSIONS = [
  {
    key: "tenants",
    name: "Tenants & Schools",
    icon: "Building2",
    description: "Manage registered schools, onboarding, plan allocation, and tenant domains.",
    permissions: [
      { name: "View Schools Directory", slug: "tenants.view" },
      { name: "Register New School", slug: "tenants.create" },
      { name: "Edit School Profile", slug: "tenants.edit" },
      { name: "Suspend / Activate School", slug: "tenants.status" },
      { name: "Delete School Tenant", slug: "tenants.delete" },
      { name: "Impersonate School Admin", slug: "tenants.impersonate" },
      { name: "Manage School Custom Domains", slug: "tenants.domains" }
    ]
  },
  {
    key: "plans",
    name: "SaaS Plans & Add-ons",
    icon: "Layers",
    description: "Subscription tiers, custom plan limits, and add-on pricing.",
    permissions: [
      { name: "View Plans & Tiers", slug: "plans.view" },
      { name: "Create & Edit SaaS Plans", slug: "plans.manage" },
      { name: "Configure Plan Add-ons", slug: "plans.addons.manage" },
      { name: "Adjust Pricing & Billing Cycles", slug: "plans.pricing" }
    ]
  },
  {
    key: "billing",
    name: "Payments & Invoicing",
    icon: "CreditCard",
    description: "Platform subscription fees, gateway integrations, and GST invoices.",
    permissions: [
      { name: "View Transaction History", slug: "billing.payments.view" },
      { name: "Generate & Download Invoices", slug: "billing.invoices.manage" },
      { name: "Configure Payment Gateways", slug: "billing.gateways.manage" },
      { name: "Manage License Orders", slug: "billing.license_orders.manage" }
    ]
  },
  {
    key: "team",
    name: "Platform Team & RBAC",
    icon: "Users",
    description: "Platform super administrators, support agents, and access privileges.",
    permissions: [
      { name: "View Team Members", slug: "team.view" },
      { name: "Add Team Member", slug: "team.create" },
      { name: "Edit Team Member Profile", slug: "team.edit" },
      { name: "Manage Roles & Permissions", slug: "team.roles.manage" },
      { name: "Reset Passwords & Status", slug: "team.security" },
      { name: "Delete Team Member", slug: "team.delete" }
    ]
  },
  {
    key: "comms",
    name: "Communication & Telecom Hub",
    icon: "Wallet",
    description: "Comms wallets, SMS & WhatsApp gateways, Meta DLT, and rate cards.",
    permissions: [
      { name: "Wallet Oversight & Recharges", slug: "comms.wallets.manage" },
      { name: "Configure Rate Cards", slug: "comms.rates.manage" },
      { name: "SMS Gateways & Routing", slug: "comms.sms.manage" },
      { name: "Meta WhatsApp & DLT Setup", slug: "comms.meta_dlt.manage" },
      { name: "View Delivery Reports", slug: "comms.reports.view" }
    ]
  },
  {
    key: "server",
    name: "Infrastructure & Telemetry",
    icon: "Server",
    description: "Server metrics, database nodes, automated backups, and cron monitor.",
    permissions: [
      { name: "View Server Telemetry & Health", slug: "server.health.view" },
      { name: "Trigger Automated Backups", slug: "server.backups.manage" },
      { name: "Manage Storage Nodes", slug: "server.storage.manage" },
      { name: "Monitor Cron Jobs", slug: "server.cron.manage" },
      { name: "Software Update Deployments", slug: "server.updates.manage" }
    ]
  },
  {
    key: "settings",
    name: "Global Platform Settings",
    icon: "Settings",
    description: "White-label branding, SMTP configurations, and system defaults.",
    permissions: [
      { name: "Platform General Settings", slug: "settings.general.manage" },
      { name: "App Branding & White Label", slug: "settings.branding.manage" },
      { name: "Configure Mail / SMTP Servers", slug: "settings.smtp.manage" },
      { name: "Telegram Bot Integration", slug: "settings.telegram.manage" },
      { name: "Registration & Security Policy", slug: "settings.security.manage" }
    ]
  },
  {
    key: "website",
    name: "Website & Landing CMS",
    icon: "LayoutTemplate",
    description: "Marketing landing pages, visual theme engine, and ready templates.",
    permissions: [
      { name: "Manage Website Pages", slug: "website.pages.manage" },
      { name: "Visual Site Builder", slug: "website.builder.manage" },
      { name: "Template Library Oversight", slug: "website.templates.manage" },
      { name: "SEO & Header / Footer Config", slug: "website.seo.manage" }
    ]
  },
  {
    key: "support",
    name: "Customer Support Desk",
    icon: "Headset",
    description: "Incoming support tickets from schools, resolution tracking, and chat.",
    permissions: [
      { name: "View Support Tickets", slug: "support.tickets.view" },
      { name: "Assign & Reply to Tickets", slug: "support.tickets.reply" },
      { name: "Close & Resolve Issues", slug: "support.tickets.close" }
    ]
  }
];

const SCHOOL_PERMISSIONS = [
  {
    key: "academics",
    name: "Academics & Curriculum",
    icon: "BookOpen",
    permissions: [
      { name: "Academic Sessions Switch & Manage", slug: "academics.sessions.manage" },
      { name: "Classes & Sections Setup", slug: "academics.classes.manage" },
      { name: "Subjects & Syllabus Allocation", slug: "academics.subjects.manage" },
      { name: "Assign Subject & Class Teachers", slug: "academics.assign_teachers.manage" },
      { name: "Class Timetable Builder", slug: "academics.timetable.manage" },
      { name: "Student Class Promotion", slug: "academics.promote.manage" }
    ]
  },
  {
    key: "students",
    name: "Student Registry & Directory",
    icon: "Users",
    permissions: [
      { name: "New Student Admission", slug: "students.admission.create" },
      { name: "Student Directory List & View", slug: "students.list.view" },
      { name: "Student Profile Edit & Photo Upload", slug: "students.profile.edit" },
      { name: "Student Daily Attendance Punch", slug: "students.attendance.manage" },
      { name: "Behavior & Incident Records", slug: "students.behavior.manage" },
      { name: "Medical & Health Records", slug: "students.health.manage" },
      { name: "Transfer Certificate & TC Exit", slug: "students.exit.manage" },
      { name: "Parent & Guardian Information", slug: "students.parents.manage" }
    ]
  },
  {
    key: "fees",
    name: "Fees & Counter Collection",
    icon: "Wallet",
    permissions: [
      { name: "Fee Groups & Structure Manage", slug: "fees.structure.manage" },
      { name: "Counter Fee Collection Punch", slug: "fees.collect.manage" },
      { name: "Offline & Bank Challan Generation", slug: "fees.challans.manage" },
      { name: "Assign Fees to Class / Students", slug: "fees.assign.manage" },
      { name: "Due Fees Ledger & Search", slug: "fees.due.view" },
      { name: "Transaction Reversal & Void Receipt", slug: "fees.revert.manage" },
      { name: "Fee Discounts & Concessions", slug: "fees.discounts.manage" }
    ]
  },
  {
    key: "accounts",
    name: "Finance & Accounts",
    icon: "Calculator",
    permissions: [
      { name: "Income Voucher Entry", slug: "accounts.income.manage" },
      { name: "Expense Voucher Entry", slug: "accounts.expense.manage" },
      { name: "Income & Expense Heads Setup", slug: "accounts.heads.manage" },
      { name: "School Bank Accounts & Transfers", slug: "accounts.bank.manage" },
      { name: "Finance Audit Ledger & Balance Sheet", slug: "accounts.reports.view" }
    ]
  },
  {
    key: "exams",
    name: "Offline Examinations & Marks",
    icon: "FileText",
    permissions: [
      { name: "Exam Datesheets & Schedules", slug: "exams.datesheet.manage" },
      { name: "Admit Card Generation & Print", slug: "exams.admit_cards.manage" },
      { name: "Teacher Marks Entry & Lock", slug: "exams.marks.entry" },
      { name: "Grading Scale & Co-curricular Areas", slug: "exams.grades.manage" },
      { name: "Generate & Print Report Cards", slug: "exams.report_cards.manage" }
    ]
  },
  {
    key: "online_exams",
    name: "Online CBT Examination Engine",
    icon: "MonitorPlay",
    permissions: [
      { name: "Online Quiz & Test Builder", slug: "online_exams.manage" },
      { name: "Question Bank & Categorization", slug: "online_exams.questions.manage" },
      { name: "Evaluate & Publish Results", slug: "online_exams.results.manage" }
    ]
  },
  {
    key: "cbc",
    name: "Competency-Based Curriculum (CBC)",
    icon: "Network",
    permissions: [
      { name: "Strands & Learning Outcomes", slug: "cbc.strands.manage" },
      { name: "Formative & Summative Assessments", slug: "cbc.assessments.manage" },
      { name: "Core Competency Reports", slug: "cbc.reports.view" }
    ]
  },
  {
    key: "hr",
    name: "Human Resource & Payroll",
    icon: "UserCog",
    permissions: [
      { name: "Staff Directory & Profile", slug: "hr.staff.manage" },
      { name: "Staff Biometric Attendance", slug: "hr.attendance.manage" },
      { name: "Monthly Payroll Generation & Payslips", slug: "hr.payroll.manage" },
      { name: "Leave Authorizations & Approvals", slug: "hr.leaves.manage" },
      { name: "Staff Designations & Departments", slug: "hr.designations.manage" },
      { name: "Staff Performance Appraisals", slug: "hr.appraisals.manage" }
    ]
  },
  {
    key: "front_office",
    name: "Front Office & Visitors",
    icon: "Monitor",
    permissions: [
      { name: "Admission Enquiries & Followups", slug: "front_office.enquiries.manage" },
      { name: "Visitor Book & Campus Passes", slug: "front_office.visitors.manage" },
      { name: "Student Gate Pass Terminal", slug: "front_office.gate_pass.manage" },
      { name: "Parent & Public Complaints", slug: "front_office.complaints.manage" },
      { name: "Postal Records & Courier Dispatch", slug: "front_office.postal.manage" }
    ]
  },
  {
    key: "leads",
    name: "Lead CRM & Admissions Funnel",
    icon: "TrendingUp",
    permissions: [
      { name: "Lead Pipeline Kanban Board", slug: "leads.pipeline.manage" },
      { name: "Log Calls & Followups", slug: "leads.followups.manage" },
      { name: "Lead Sources & Conversion Stages", slug: "leads.sources.manage" }
    ]
  },
  {
    key: "transport",
    name: "Fleet & Transport Management",
    icon: "Bus",
    permissions: [
      { name: "Vehicle & Fleet Register", slug: "transport.vehicles.manage" },
      { name: "Routes, Stoppages & Fare Setup", slug: "transport.routes.manage" },
      { name: "Assign Students & Staff to Routes", slug: "transport.assign.manage" },
      { name: "Driver Profiles & Tracking", slug: "transport.drivers.manage" }
    ]
  },
  {
    key: "hostel",
    name: "Hostel & Dormitory",
    icon: "Building",
    permissions: [
      { name: "Hostel Buildings & Room Types", slug: "hostel.rooms.manage" },
      { name: "Student Bed & Room Allocation", slug: "hostel.allocation.manage" }
    ]
  },
  {
    key: "library",
    name: "Library & Book Circulation",
    icon: "Library",
    permissions: [
      { name: "Books Catalog & Barcode Register", slug: "library.books.manage" },
      { name: "Issue & Return Book Circulation", slug: "library.circulation.manage" },
      { name: "Overdue Fines & Member Cards", slug: "library.fines.manage" }
    ]
  },
  {
    key: "inventory",
    name: "Inventory & Assets",
    icon: "Warehouse",
    permissions: [
      { name: "Store Inventory Items & Categories", slug: "inventory.items.manage" },
      { name: "Issue Items to Staff / Department", slug: "inventory.issue.manage" },
      { name: "Asset Register & Depreciation", slug: "inventory.assets.manage" },
      { name: "Vendor Management & Purchase Logs", slug: "inventory.vendors.manage" }
    ]
  },
  {
    key: "ptm",
    name: "PTM Meetings & Follow-ups",
    icon: "Calendar",
    permissions: [
      { name: "Schedule Parent-Teacher Meetings", slug: "ptm.schedule.manage" },
      { name: "Record Parent Remarks & Attendance", slug: "ptm.remarks.manage" }
    ]
  },
  {
    key: "lesson_plan",
    name: "Lesson Planner & Syllabus Tracker",
    icon: "BookMarked",
    permissions: [
      { name: "Submit Daily / Weekly Lesson Plans", slug: "lesson_plan.submit" },
      { name: "Review & Approve Lesson Plans", slug: "lesson_plan.review.manage" },
      { name: "Syllabus Coverage Tracking", slug: "lesson_plan.coverage.view" }
    ]
  },
  {
    key: "cctv",
    name: "CCTV & Campus Surveillance",
    icon: "Cctv",
    permissions: [
      { name: "Live Camera Wall View", slug: "cctv.live.view" },
      { name: "Camera Configurations & RTSP", slug: "cctv.manage" },
      { name: "Access & Surveillance Logs", slug: "cctv.logs.view" }
    ]
  },
  {
    key: "settings",
    name: "School Settings & Administration",
    icon: "Settings",
    permissions: [
      { name: "School Profile & General Configuration", slug: "settings.school_profile.manage" },
      { name: "Roles & Permissions (RBAC)", slug: "settings.roles.manage" },
      { name: "Payment Gateway Credentials", slug: "settings.gateway.manage" },
      { name: "Notification Triggers & Templates", slug: "settings.notifications.manage" },
      { name: "Custom Fields Builder", slug: "settings.custom_fields.manage" },
      { name: "Audit Trail & System Backups", slug: "settings.backup.manage" }
    ]
  }
];

const DEFAULT_SUPERADMIN_ROLES = [
  {
    name: "SuperAdmin",
    scope: "superadmin",
    isSystem: true,
    description: "Platform owner with unrestricted access to all tenants, billing, server, and platform settings.",
    permissions: ["all"]
  },
  {
    name: "Operations & Tenant Manager",
    scope: "superadmin",
    isSystem: false,
    description: "Manages school onboarding, plan upgrades, domains, and school account status.",
    permissions: [
      "tenants.view", "tenants.create", "tenants.edit", "tenants.status", "tenants.domains",
      "plans.view", "billing.payments.view", "support.tickets.view", "support.tickets.reply"
    ]
  },
  {
    name: "Billing & Financial Controller",
    scope: "superadmin",
    isSystem: false,
    description: "Oversees subscription invoices, payments, payment gateways, and communications wallet rate cards.",
    permissions: [
      "billing.payments.view", "billing.invoices.manage", "billing.gateways.manage", "billing.license_orders.manage",
      "plans.view", "plans.pricing", "comms.wallets.manage", "comms.rates.manage"
    ]
  },
  {
    name: "Customer Support Lead",
    scope: "superadmin",
    isSystem: false,
    description: "Handles incoming customer support tickets, school troubleshooting, and communication oversight.",
    permissions: [
      "tenants.view", "support.tickets.view", "support.tickets.reply", "support.tickets.close",
      "comms.reports.view"
    ]
  },
  {
    name: "Content & Visual Specialist",
    scope: "superadmin",
    isSystem: false,
    description: "Builds landing pages, visual templates, theme styling, and public documentation.",
    permissions: [
      "website.pages.manage", "website.builder.manage", "website.templates.manage", "website.seo.manage",
      "settings.branding.manage"
    ]
  }
];

const DEFAULT_SCHOOL_ROLES = [
  {
    name: "Admin",
    scope: "school",
    isSystem: true,
    description: "Campus administrator with full privileges across all school operational and financial modules.",
    permissions: ["all"]
  },
  {
    name: "Principal / Academic Director",
    scope: "school",
    isSystem: false,
    description: "Academic leadership overseeing curriculum, timetable, student records, examinations, and staff.",
    permissions: [
      "academics.sessions.manage", "academics.classes.manage", "academics.subjects.manage", "academics.assign_teachers.manage", "academics.timetable.manage", "academics.promote.manage",
      "students.admission.create", "students.list.view", "students.profile.edit", "students.attendance.manage", "students.behavior.manage", "students.exit.manage",
      "exams.datesheet.manage", "exams.marks.entry", "exams.report_cards.manage",
      "hr.staff.manage", "hr.leaves.manage", "ptm.schedule.manage", "lesson_plan.review.manage"
    ]
  },
  {
    name: "Accountant",
    scope: "school",
    isSystem: true,
    description: "Fee cashier and accountant managing collection, due tracking, income/expenses, and challans.",
    permissions: [
      "fees.structure.manage", "fees.collect.manage", "fees.challans.manage", "fees.assign.manage", "fees.due.view", "fees.discounts.manage",
      "accounts.income.manage", "accounts.expense.manage", "accounts.heads.manage", "accounts.bank.manage", "accounts.reports.view",
      "students.list.view"
    ]
  },
  {
    name: "Teacher",
    scope: "school",
    isSystem: true,
    description: "Class & subject educator conducting daily attendance, marks entry, and lesson plans.",
    permissions: [
      "academics.timetable.manage",
      "students.list.view", "students.attendance.manage", "students.behavior.manage",
      "exams.marks.entry", "online_exams.manage",
      "lesson_plan.submit", "ptm.remarks.manage"
    ]
  },
  {
    name: "Front Office Executive",
    scope: "school",
    isSystem: false,
    description: "Front desk staff handling admission inquiries, visitor logs, and gate passes.",
    permissions: [
      "front_office.enquiries.manage", "front_office.visitors.manage", "front_office.gate_pass.manage", "front_office.complaints.manage",
      "leads.pipeline.manage", "leads.followups.manage",
      "students.list.view"
    ]
  },
  {
    name: "Transport Coordinator",
    scope: "school",
    isSystem: false,
    description: "Supervises vehicle fleet, bus routes, pick-up stops, and driver tracking.",
    permissions: [
      "transport.vehicles.manage", "transport.routes.manage", "transport.assign.manage", "transport.drivers.manage",
      "students.list.view"
    ]
  },
  {
    name: "Librarian",
    scope: "school",
    isSystem: false,
    description: "Manages catalog, book lending, and overdue fines.",
    permissions: [
      "library.books.manage", "library.circulation.manage", "library.fines.manage",
      "students.list.view"
    ]
  }
];

const DEFAULT_BRANCH_ROLES = [
  {
    name: "Super Admin",
    scope: "branch",
    isSystem: true,
    description: "Trust executive with unrestricted multi-campus governance across all branches.",
    permissions: ["all"]
  },
  {
    name: "Regional Campus Director",
    scope: "branch",
    isSystem: false,
    description: "Directs cluster of campuses, inspecting attendance, academic progress, and branch managers.",
    permissions: [
      "overview.view", "overview.kpis", "overview.export",
      "branches.view", "branches.edit", "branches.status", "branches.launch",
      "attendance.students.view", "attendance.staff.view", "attendance.trends.export",
      "communications.view", "communications.broadcast"
    ]
  },
  {
    name: "Chief Financial Auditor",
    scope: "branch",
    isSystem: false,
    description: "Audits cross-branch fee collections, defaulters, expenses, and invoices.",
    permissions: [
      "finances.fees.view", "finances.fees.audit", "finances.expense.view", "finances.expense.audit", "finances.export",
      "payments.view", "payments.invoices"
    ]
  },
  {
    name: "Central Curriculum Coordinator",
    scope: "branch",
    isSystem: false,
    description: "Oversees syllabus standardization, document templates, and circulars across campuses.",
    permissions: [
      "templates.view", "templates.create", "templates.edit", "templates.download",
      "communications.view", "communications.broadcast"
    ]
  }
];

module.exports = {
  SUPERADMIN_PERMISSIONS,
  SCHOOL_PERMISSIONS,
  DEFAULT_SUPERADMIN_ROLES,
  DEFAULT_SCHOOL_ROLES,
  DEFAULT_BRANCH_ROLES
};
