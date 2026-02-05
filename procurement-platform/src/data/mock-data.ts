// ==========================================
// Mock Data for KPMG Procurement Platform
// ==========================================

import {
  ComplianceRule,
  Policy,
  Template,
  ReferenceData,
  IntakeConfig,
  IntakeRequest,
  RedlinerConfig,
  DraftContract,
  RfpConfig,
  DraftRfp,
  ObligationsConfig,
  Obligation,
  AnalyticsData,
} from '@/types';

// ==========================================
// Global Config Data
// ==========================================

export const mockComplianceRules: ComplianceRule[] = [
  {
    id: 'cr-1',
    name: 'Vendor Due Diligence',
    description: 'All vendors must complete due diligence questionnaire before contract signing',
    category: 'Vendor Management',
    severity: 'high',
    enabled: true,
  },
  {
    id: 'cr-2',
    name: 'Budget Approval Threshold',
    description: 'Purchases over $50,000 require CFO approval',
    category: 'Financial',
    severity: 'critical',
    enabled: true,
  },
  {
    id: 'cr-3',
    name: 'Data Privacy Assessment',
    description: 'Contracts involving personal data require privacy impact assessment',
    category: 'Data Privacy',
    severity: 'high',
    enabled: true,
  },
  {
    id: 'cr-4',
    name: 'Insurance Requirements',
    description: 'Vendors must maintain minimum $1M liability insurance',
    category: 'Risk Management',
    severity: 'medium',
    enabled: true,
  },
  {
    id: 'cr-5',
    name: 'Conflict of Interest',
    description: 'Requestors must disclose any conflicts of interest with vendors',
    category: 'Ethics',
    severity: 'high',
    enabled: true,
  },
];

export const mockPolicies: Policy[] = [
  {
    id: 'pol-1',
    name: 'Procurement Policy',
    description: 'General procurement guidelines and procedures',
    content: 'This policy outlines the standard procedures for all procurement activities...',
    effectiveDate: '2024-01-01',
    category: 'Procurement',
  },
  {
    id: 'pol-2',
    name: 'Vendor Selection Policy',
    description: 'Criteria and process for vendor selection',
    content: 'All vendor selections must follow a competitive bidding process...',
    effectiveDate: '2024-01-01',
    category: 'Vendor Management',
  },
  {
    id: 'pol-3',
    name: 'Contract Authority Matrix',
    description: 'Signing authority levels for contracts',
    content: 'Contract signing authority is determined by contract value and risk level...',
    effectiveDate: '2024-01-01',
    category: 'Contracts',
  },
];

export const mockTemplates: Template[] = [
  {
    id: 'tpl-1',
    name: 'Standard Service Agreement',
    description: 'Template for professional services contracts',
    content: 'SERVICE AGREEMENT\n\nThis Agreement is entered into as of [DATE]...',
    category: 'Services',
    type: 'contract',
  },
  {
    id: 'tpl-2',
    name: 'Software License Agreement',
    description: 'Template for software licensing contracts',
    content: 'SOFTWARE LICENSE AGREEMENT\n\nLICENSOR grants LICENSEE...',
    category: 'Technology',
    type: 'contract',
  },
  {
    id: 'tpl-3',
    name: 'IT Services RFP',
    description: 'Request for proposal template for IT services',
    content: 'REQUEST FOR PROPOSAL\n\n1. Introduction...',
    category: 'Technology',
    type: 'rfp',
  },
  {
    id: 'tpl-4',
    name: 'Consulting RFP',
    description: 'Request for proposal template for consulting services',
    content: 'REQUEST FOR PROPOSAL\n\nConsulting Services...',
    category: 'Services',
    type: 'rfp',
  },
];

export const mockReferenceData: ReferenceData = {
  categories: [
    { id: 'cat-1', name: 'Technology', description: 'Software, hardware, and IT services' },
    { id: 'cat-2', name: 'Professional Services', description: 'Consulting, legal, and advisory services' },
    { id: 'cat-3', name: 'Facilities', description: 'Office supplies, maintenance, and real estate' },
    { id: 'cat-4', name: 'Marketing', description: 'Advertising, events, and promotional materials' },
    { id: 'cat-5', name: 'HR Services', description: 'Recruitment, training, and benefits' },
  ],
  departments: [
    { id: 'dept-1', name: 'Engineering' },
    { id: 'dept-2', name: 'Finance' },
    { id: 'dept-3', name: 'Marketing' },
    { id: 'dept-4', name: 'Operations' },
    { id: 'dept-5', name: 'Human Resources' },
    { id: 'dept-6', name: 'Legal' },
  ],
  vendors: [
    { id: 'v-1', name: 'TechCorp Solutions', category: 'Technology', rating: 4.5 },
    { id: 'v-2', name: 'CloudFirst Inc', category: 'Technology', rating: 4.8 },
    { id: 'v-3', name: 'Premier Consulting', category: 'Professional Services', rating: 4.2 },
    { id: 'v-4', name: 'Office Plus', category: 'Facilities', rating: 4.0 },
    { id: 'v-5', name: 'Digital Marketing Pro', category: 'Marketing', rating: 4.6 },
  ],
  currencies: [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  ],
};

// ==========================================
// Intake Agent Data
// ==========================================

export const mockIntakeConfig: IntakeConfig = {
  routingRules: [
    {
      id: 'rr-1',
      name: 'Catalog Auto-Approve',
      condition: 'Item is in catalog AND budget < $5,000',
      action: 'auto-approve',
      priority: 1,
    },
    {
      id: 'rr-2',
      name: 'Standard Approval',
      condition: 'Budget between $5,000 and $50,000',
      action: 'standard-approval',
      priority: 2,
    },
    {
      id: 'rr-3',
      name: 'Extended Approval',
      condition: 'Budget > $50,000 OR high-risk category',
      action: 'extended-approval',
      priority: 3,
    },
  ],
  approvalStages: [
    { id: 'as-1', name: 'Manager Review', approver: 'Direct Manager', status: 'pending' },
    { id: 'as-2', name: 'Procurement Review', approver: 'Procurement Team', status: 'pending' },
    { id: 'as-3', name: 'Finance Approval', approver: 'Finance Director', status: 'pending' },
    { id: 'as-4', name: 'Executive Approval', approver: 'CFO', status: 'pending' },
  ],
  catalogItems: [
    {
      id: 'ci-1',
      name: 'Standard Laptop',
      description: 'Dell XPS 15 or equivalent',
      category: 'Technology',
      estimatedPrice: 1800,
      currency: 'USD',
      autoApprove: true,
      vendor: 'TechCorp Solutions',
    },
    {
      id: 'ci-2',
      name: 'Office Chair',
      description: 'Ergonomic office chair',
      category: 'Facilities',
      estimatedPrice: 450,
      currency: 'USD',
      autoApprove: true,
      vendor: 'Office Plus',
    },
    {
      id: 'ci-3',
      name: 'Software License - Microsoft 365',
      description: 'Annual Microsoft 365 Business license',
      category: 'Technology',
      estimatedPrice: 299,
      currency: 'USD',
      autoApprove: true,
      vendor: 'CloudFirst Inc',
    },
    {
      id: 'ci-4',
      name: 'Conference Room AV Setup',
      description: 'Video conferencing equipment package',
      category: 'Technology',
      estimatedPrice: 5500,
      currency: 'USD',
      autoApprove: false,
      vendor: 'TechCorp Solutions',
    },
  ],
};

export const mockIntakeRequests: IntakeRequest[] = [
  {
    id: 'ir-1',
    title: 'New Development Laptops',
    description: 'Need 5 new laptops for the engineering team expansion',
    category: 'Technology',
    requestor: 'John Smith',
    department: 'Engineering',
    budget: 9000,
    currency: 'USD',
    urgency: 'medium',
    status: 'in-review',
    currentApprovalStage: 1,
    approvalStages: [
      { id: 'as-1', name: 'Manager Review', approver: 'Sarah Johnson', status: 'approved', timestamp: '2024-01-15T10:30:00Z' },
      { id: 'as-2', name: 'Procurement Review', approver: 'Mike Chen', status: 'current' },
      { id: 'as-3', name: 'Finance Approval', approver: 'Lisa Wong', status: 'pending' },
    ],
    createdAt: '2024-01-14T09:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'ir-2',
    title: 'Marketing Campaign Software',
    description: 'Subscription to marketing automation platform',
    category: 'Marketing',
    requestor: 'Emily Davis',
    department: 'Marketing',
    budget: 24000,
    currency: 'USD',
    urgency: 'high',
    status: 'submitted',
    currentApprovalStage: 0,
    approvalStages: [
      { id: 'as-1', name: 'Manager Review', approver: 'Tom Wilson', status: 'current' },
      { id: 'as-2', name: 'Procurement Review', approver: 'Mike Chen', status: 'pending' },
      { id: 'as-3', name: 'Finance Approval', approver: 'Lisa Wong', status: 'pending' },
    ],
    createdAt: '2024-01-16T14:00:00Z',
    updatedAt: '2024-01-16T14:00:00Z',
  },
  {
    id: 'ir-3',
    title: 'Office Furniture Refresh',
    description: 'Ergonomic chairs and standing desks for the finance team',
    category: 'Facilities',
    requestor: 'Robert Brown',
    department: 'Finance',
    budget: 15000,
    currency: 'USD',
    urgency: 'low',
    status: 'approved',
    currentApprovalStage: 3,
    approvalStages: [
      { id: 'as-1', name: 'Manager Review', approver: 'Lisa Wong', status: 'approved', timestamp: '2024-01-10T11:00:00Z' },
      { id: 'as-2', name: 'Procurement Review', approver: 'Mike Chen', status: 'approved', timestamp: '2024-01-11T09:30:00Z' },
      { id: 'as-3', name: 'Finance Approval', approver: 'CFO', status: 'approved', timestamp: '2024-01-12T16:00:00Z' },
    ],
    createdAt: '2024-01-09T08:00:00Z',
    updatedAt: '2024-01-12T16:00:00Z',
  },
  {
    id: 'ir-4',
    title: 'Cloud Infrastructure Expansion',
    description: 'AWS reserved instances for production workloads',
    category: 'Technology',
    requestor: 'Alex Kumar',
    department: 'Engineering',
    budget: 75000,
    currency: 'USD',
    urgency: 'critical',
    status: 'in-review',
    currentApprovalStage: 2,
    approvalStages: [
      { id: 'as-1', name: 'Manager Review', approver: 'Sarah Johnson', status: 'approved', timestamp: '2024-01-13T10:00:00Z' },
      { id: 'as-2', name: 'Procurement Review', approver: 'Mike Chen', status: 'approved', timestamp: '2024-01-14T14:00:00Z' },
      { id: 'as-3', name: 'Finance Approval', approver: 'Lisa Wong', status: 'current' },
      { id: 'as-4', name: 'Executive Approval', approver: 'CFO', status: 'pending' },
    ],
    createdAt: '2024-01-12T11:00:00Z',
    updatedAt: '2024-01-14T14:00:00Z',
  },
];

// ==========================================
// Redliner Agent Data
// ==========================================

export const mockRedlinerConfig: RedlinerConfig = {
  aggressiveness: 'moderate',
  focusAreas: {
    liability: true,
    ip: true,
    paymentTerms: true,
    termination: true,
    confidentiality: true,
    indemnification: true,
  },
  riskTolerance: 'medium',
  clauseLibrary: [
    {
      id: 'cl-1',
      name: 'Standard Liability Cap',
      category: 'Liability',
      content: 'Total liability shall not exceed the total fees paid under this Agreement.',
    },
    {
      id: 'cl-2',
      name: 'IP Ownership',
      category: 'Intellectual Property',
      content: 'All intellectual property created during the engagement shall be owned by Client.',
    },
    {
      id: 'cl-3',
      name: 'Net 30 Payment Terms',
      category: 'Payment',
      content: 'Payment is due within thirty (30) days of invoice receipt.',
    },
    {
      id: 'cl-4',
      name: 'Termination for Convenience',
      category: 'Termination',
      content: 'Either party may terminate this Agreement with 30 days written notice.',
    },
  ],
};

export const mockDraftContracts: DraftContract[] = [
  {
    id: 'dc-1',
    name: 'TechCorp Master Services Agreement',
    originalContent: `MASTER SERVICES AGREEMENT

This Master Services Agreement ("Agreement") is entered into as of January 1, 2024.

1. SERVICES
Vendor shall provide professional services as described in each Statement of Work.

2. PAYMENT TERMS
Client shall pay all undisputed invoices within 45 days of receipt.

3. LIABILITY
Vendor's total liability shall be unlimited for any claims arising under this Agreement.

4. INTELLECTUAL PROPERTY
All work product created shall be owned by Vendor, with Client receiving a limited license.

5. CONFIDENTIALITY
Confidential information may be shared with third parties at Vendor's discretion.

6. TERMINATION
This Agreement may only be terminated by Vendor with 90 days notice.`,
    redlinedContent: '',
    redlines: [
      {
        id: 'rl-1',
        type: 'modification',
        originalText: 'within 45 days of receipt',
        newText: 'within 30 days of receipt',
        justification: 'Standard payment terms should be Net 30 per company policy',
        riskLevel: 'medium',
        category: 'Payment Terms',
        startIndex: 180,
        endIndex: 205,
      },
      {
        id: 'rl-2',
        type: 'modification',
        originalText: 'shall be unlimited',
        newText: 'shall not exceed the total fees paid under this Agreement',
        justification: 'Unlimited liability exposes the company to significant financial risk',
        riskLevel: 'high',
        category: 'Liability',
        startIndex: 250,
        endIndex: 268,
      },
      {
        id: 'rl-3',
        type: 'modification',
        originalText: 'shall be owned by Vendor, with Client receiving a limited license',
        newText: 'shall be owned by Client',
        justification: 'Work product paid for by Client should be owned by Client',
        riskLevel: 'high',
        category: 'Intellectual Property',
        startIndex: 340,
        endIndex: 405,
      },
      {
        id: 'rl-4',
        type: 'modification',
        originalText: 'may be shared with third parties at Vendor\'s discretion',
        newText: 'shall not be disclosed without Client\'s prior written consent',
        justification: 'Confidentiality clause is too permissive and creates data security risk',
        riskLevel: 'high',
        category: 'Confidentiality',
        startIndex: 480,
        endIndex: 535,
      },
      {
        id: 'rl-5',
        type: 'modification',
        originalText: 'may only be terminated by Vendor with 90 days notice',
        newText: 'may be terminated by either party with 30 days written notice',
        justification: 'Termination rights should be mutual and with reasonable notice period',
        riskLevel: 'medium',
        category: 'Termination',
        startIndex: 580,
        endIndex: 632,
      },
    ],
    status: 'reviewed',
    uploadedAt: '2024-01-10T09:00:00Z',
    reviewedAt: '2024-01-10T09:05:00Z',
    riskScore: 78,
  },
  {
    id: 'dc-2',
    name: 'CloudFirst Software License',
    originalContent: 'SOFTWARE LICENSE AGREEMENT\n\nThis Agreement governs the use of...',
    redlinedContent: '',
    redlines: [],
    status: 'uploaded',
    uploadedAt: '2024-01-15T14:00:00Z',
    riskScore: 0,
  },
];

// ==========================================
// RFP Generator Data
// ==========================================

export const mockRfpConfig: RfpConfig = {
  sectionTemplates: [
    {
      id: 'st-1',
      name: 'Introduction & Background',
      content: '## Introduction\n\n[Company Name] is seeking proposals for...',
      order: 1,
      required: true,
    },
    {
      id: 'st-2',
      name: 'Scope of Work',
      content: '## Scope of Work\n\nThe selected vendor will be responsible for...',
      order: 2,
      required: true,
    },
    {
      id: 'st-3',
      name: 'Technical Requirements',
      content: '## Technical Requirements\n\nThe solution must meet the following...',
      order: 3,
      required: true,
    },
    {
      id: 'st-4',
      name: 'Vendor Qualifications',
      content: '## Vendor Qualifications\n\nVendors must demonstrate...',
      order: 4,
      required: true,
    },
    {
      id: 'st-5',
      name: 'Pricing & Commercial Terms',
      content: '## Pricing\n\nPlease provide detailed pricing including...',
      order: 5,
      required: true,
    },
    {
      id: 'st-6',
      name: 'Evaluation Criteria',
      content: '## Evaluation Criteria\n\nProposals will be evaluated based on...',
      order: 6,
      required: true,
    },
  ],
  evaluationPresets: [
    {
      id: 'ep-1',
      name: 'Standard Evaluation',
      criteria: [
        { name: 'Technical Capability', weight: 30, description: 'Ability to meet technical requirements' },
        { name: 'Experience', weight: 20, description: 'Relevant experience and references' },
        { name: 'Price', weight: 25, description: 'Competitive pricing' },
        { name: 'Timeline', weight: 15, description: 'Ability to meet project timeline' },
        { name: 'Support', weight: 10, description: 'Post-implementation support offering' },
      ],
    },
    {
      id: 'ep-2',
      name: 'Technology Focus',
      criteria: [
        { name: 'Technical Capability', weight: 40, description: 'Ability to meet technical requirements' },
        { name: 'Innovation', weight: 20, description: 'Innovative approach and solutions' },
        { name: 'Security', weight: 20, description: 'Security features and compliance' },
        { name: 'Price', weight: 15, description: 'Competitive pricing' },
        { name: 'Support', weight: 5, description: 'Post-implementation support offering' },
      ],
    },
  ],
  categoryMappings: [
    { categoryId: 'cat-1', templateIds: ['st-1', 'st-2', 'st-3', 'st-4', 'st-5', 'st-6'], evaluationPresetId: 'ep-2', defaultTimeline: 45 },
    { categoryId: 'cat-2', templateIds: ['st-1', 'st-2', 'st-4', 'st-5', 'st-6'], evaluationPresetId: 'ep-1', defaultTimeline: 30 },
  ],
};

export const mockDraftRfps: DraftRfp[] = [
  {
    id: 'rfp-1',
    title: 'Cloud Migration Services',
    category: 'Technology',
    scope: 'Migration of on-premise infrastructure to AWS cloud',
    timeline: 60,
    budget: 500000,
    requirements: [
      'Experience with AWS migrations',
      'Certified cloud architects',
      'Zero-downtime migration approach',
      'Data security compliance',
    ],
    sections: [
      { id: 's-1', name: 'Introduction', content: 'We are seeking a qualified vendor...' },
      { id: 's-2', name: 'Scope', content: 'The project involves migrating...' },
    ],
    evaluationCriteria: [
      { name: 'Technical Capability', weight: 40, description: 'Cloud expertise' },
      { name: 'Experience', weight: 25, description: 'Similar project experience' },
      { name: 'Price', weight: 20, description: 'Competitive pricing' },
      { name: 'Timeline', weight: 15, description: 'Realistic timeline' },
    ],
    status: 'in-progress',
    createdAt: '2024-01-08T10:00:00Z',
    updatedAt: '2024-01-14T16:00:00Z',
  },
  {
    id: 'rfp-2',
    title: 'Annual Audit Services',
    category: 'Professional Services',
    scope: 'External audit for FY2024',
    timeline: 30,
    budget: 150000,
    requirements: [
      'Big 4 or equivalent experience',
      'Industry expertise',
      'SOX compliance experience',
    ],
    sections: [],
    evaluationCriteria: [],
    status: 'draft',
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-01-15T09:00:00Z',
  },
];

// ==========================================
// Obligations Agent Data
// ==========================================

export const mockObligationsConfig: ObligationsConfig = {
  alertThresholds: {
    critical: 3,
    warning: 7,
    notice: 14,
  },
  reminderSchedule: {
    enabled: true,
    frequency: 'weekly',
    recipients: ['procurement@company.com', 'legal@company.com'],
  },
  defaultOwners: [
    { categoryId: 'cat-1', ownerEmail: 'tech.procurement@company.com', ownerName: 'Tech Procurement' },
    { categoryId: 'cat-2', ownerEmail: 'services.procurement@company.com', ownerName: 'Services Procurement' },
  ],
};

export const mockObligations: Obligation[] = [
  {
    id: 'ob-1',
    contractId: 'dc-1',
    contractName: 'TechCorp Master Services Agreement',
    title: 'Quarterly Business Review',
    description: 'Conduct quarterly business review meeting with vendor',
    dueDate: '2024-01-25T00:00:00Z',
    status: 'pending',
    type: 'reporting',
    owner: 'Mike Chen',
    ownerEmail: 'mike.chen@company.com',
    category: 'Review',
    priority: 'medium',
    notes: ['Initial meeting scheduled', 'Prepare performance metrics'],
    reminders: [],
  },
  {
    id: 'ob-2',
    contractId: 'dc-1',
    contractName: 'TechCorp Master Services Agreement',
    title: 'Annual Insurance Certificate',
    description: 'Obtain updated certificate of insurance from vendor',
    dueDate: '2024-01-20T00:00:00Z',
    status: 'at-risk',
    type: 'compliance',
    owner: 'Sarah Johnson',
    ownerEmail: 'sarah.johnson@company.com',
    category: 'Compliance',
    priority: 'high',
    notes: ['Reminder sent to vendor'],
    reminders: [{ sentAt: '2024-01-13T10:00:00Z', type: 'email' }],
  },
  {
    id: 'ob-3',
    contractId: 'dc-2',
    contractName: 'CloudFirst Software License',
    title: 'License Renewal Decision',
    description: 'Decide on license renewal 60 days before expiration',
    dueDate: '2024-02-15T00:00:00Z',
    status: 'pending',
    type: 'renewal',
    owner: 'Alex Kumar',
    ownerEmail: 'alex.kumar@company.com',
    category: 'Renewal',
    priority: 'high',
    notes: [],
    reminders: [],
  },
  {
    id: 'ob-4',
    contractId: 'dc-1',
    contractName: 'TechCorp Master Services Agreement',
    title: 'Data Security Audit',
    description: 'Complete annual data security audit of vendor systems',
    dueDate: '2024-01-18T00:00:00Z',
    status: 'overdue',
    type: 'compliance',
    owner: 'Lisa Wong',
    ownerEmail: 'lisa.wong@company.com',
    category: 'Security',
    priority: 'critical',
    notes: ['Audit delayed due to vendor availability'],
    reminders: [
      { sentAt: '2024-01-11T09:00:00Z', type: 'email' },
      { sentAt: '2024-01-15T09:00:00Z', type: 'email' },
    ],
  },
  {
    id: 'ob-5',
    contractId: 'dc-2',
    contractName: 'CloudFirst Software License',
    title: 'Usage Report Review',
    description: 'Review monthly software usage reports',
    dueDate: '2024-01-31T00:00:00Z',
    status: 'pending',
    type: 'reporting',
    owner: 'Tom Wilson',
    ownerEmail: 'tom.wilson@company.com',
    category: 'Review',
    priority: 'low',
    notes: [],
    reminders: [],
  },
  {
    id: 'ob-6',
    contractId: 'dc-1',
    contractName: 'TechCorp Master Services Agreement',
    title: 'SLA Performance Review',
    description: 'Review vendor SLA performance metrics',
    dueDate: '2024-01-10T00:00:00Z',
    status: 'completed',
    type: 'sla',
    owner: 'Mike Chen',
    ownerEmail: 'mike.chen@company.com',
    category: 'Review',
    priority: 'medium',
    completedAt: '2024-01-09T14:00:00Z',
    notes: ['All SLA targets met', 'Performance report filed'],
    reminders: [],
  },
];

// ==========================================
// Analytics Data
// ==========================================

export const mockAnalyticsData: AnalyticsData = {
  overview: {
    totalRequests: 156,
    approvedRequests: 124,
    pendingRequests: 18,
    rejectedRequests: 14,
    totalSpend: 2450000,
    contractsReviewed: 47,
    rfpsGenerated: 23,
  },
  trends: [
    { date: '2024-01-01', requests: 12, spend: 180000, approvals: 10 },
    { date: '2024-01-08', requests: 15, spend: 220000, approvals: 12 },
    { date: '2024-01-15', requests: 18, spend: 310000, approvals: 15 },
    { date: '2024-01-22', requests: 14, spend: 195000, approvals: 11 },
    { date: '2024-01-29', requests: 20, spend: 420000, approvals: 17 },
    { date: '2024-02-05', requests: 16, spend: 280000, approvals: 14 },
  ],
  categoryBreakdown: [
    { category: 'Technology', count: 58, spend: 1200000 },
    { category: 'Professional Services', count: 34, spend: 680000 },
    { category: 'Facilities', count: 28, spend: 320000 },
    { category: 'Marketing', count: 22, spend: 180000 },
    { category: 'HR Services', count: 14, spend: 70000 },
  ],
  obligationMetrics: {
    total: 48,
    completed: 32,
    pending: 12,
    overdue: 4,
    complianceRate: 87.5,
  },
  obligationTrends: [
    { date: '2024-01-01', completed: 5, added: 8, overdue: 1 },
    { date: '2024-01-08', completed: 7, added: 6, overdue: 2 },
    { date: '2024-01-15', completed: 8, added: 10, overdue: 1 },
    { date: '2024-01-22', completed: 6, added: 5, overdue: 3 },
    { date: '2024-01-29', completed: 6, added: 7, overdue: 2 },
  ],
};
