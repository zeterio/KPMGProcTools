// ==========================================
// Seed/Reference Data for KPMG Procurement Platform
// This is configuration data, NOT mock transactional data
// All transactional data (requests, contracts, etc.) comes from user actions + AI
// ==========================================

import {
  ComplianceRule,
  Policy,
  Template,
  ReferenceData,
  IntakeConfig,
  RedlinerConfig,
  RfpConfig,
  ObligationsConfig,
} from '@/types';

// ==========================================
// Reference Data (Dropdowns, Categories, etc.)
// ==========================================

export const referenceData: ReferenceData = {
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
  vendors: [],
  currencies: [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  ],
};

// ==========================================
// Default Compliance Rules (Configurable by admin)
// ==========================================

export const defaultComplianceRules: ComplianceRule[] = [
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

// ==========================================
// Default Policies
// ==========================================

export const defaultPolicies: Policy[] = [
  {
    id: 'pol-1',
    name: 'Procurement Policy',
    description: 'General procurement guidelines and procedures',
    content: `PROCUREMENT POLICY

1. PURPOSE
This policy establishes guidelines for procuring goods and services to ensure compliance, value optimization, and risk management.

2. SCOPE
Applies to all procurement activities across the organization.

3. PRINCIPLES
- Competitive bidding for purchases over $10,000
- Vendor qualification requirements
- Budget approval workflows
- Documentation requirements

4. APPROVAL THRESHOLDS
- Under $5,000: Manager approval
- $5,000 - $50,000: Director approval
- Over $50,000: Executive approval`,
    effectiveDate: '2024-01-01',
    category: 'Procurement',
  },
  {
    id: 'pol-2',
    name: 'Vendor Selection Policy',
    description: 'Criteria and process for vendor selection',
    content: `VENDOR SELECTION POLICY

1. VENDOR QUALIFICATION
All vendors must:
- Complete vendor registration
- Provide insurance certificates
- Pass compliance screening

2. SELECTION CRITERIA
- Technical capability
- Financial stability
- References
- Pricing competitiveness

3. DUE DILIGENCE
- Background checks for high-value contracts
- Security assessments for technology vendors`,
    effectiveDate: '2024-01-01',
    category: 'Vendor Management',
  },
];

// ==========================================
// Default Templates
// ==========================================

export const defaultTemplates: Template[] = [
  {
    id: 'tpl-1',
    name: 'Standard Service Agreement',
    description: 'Template for professional services contracts',
    content: `SERVICE AGREEMENT

This Service Agreement ("Agreement") is entered into as of [DATE] between:

CLIENT: [Company Name]
PROVIDER: [Vendor Name]

1. SERVICES
Provider shall perform the services described in Exhibit A.

2. TERM
This Agreement shall commence on [Start Date] and continue for [Duration].

3. COMPENSATION
Client shall pay Provider according to the fee schedule in Exhibit B.

4. CONFIDENTIALITY
Both parties shall maintain confidentiality of proprietary information.

5. TERMINATION
Either party may terminate with 30 days written notice.`,
    category: 'Services',
    type: 'contract',
  },
  {
    id: 'tpl-2',
    name: 'Software License Agreement',
    description: 'Template for software licensing contracts',
    content: `SOFTWARE LICENSE AGREEMENT

1. GRANT OF LICENSE
Licensor grants Licensee a non-exclusive license to use the Software.

2. RESTRICTIONS
Licensee shall not:
- Reverse engineer the Software
- Sublicense without consent
- Use beyond licensed scope

3. SUPPORT
Licensor shall provide support as described in Exhibit A.

4. FEES
License fees are specified in Exhibit B.`,
    category: 'Technology',
    type: 'contract',
  },
];

// ==========================================
// Default Agent Configurations
// ==========================================

export const defaultIntakeConfig: IntakeConfig = {
  routingRules: [
    {
      id: 'rr-1',
      name: 'Low Value Auto-Route',
      condition: 'Budget under $5,000',
      action: 'standard-approval',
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
      name: 'Executive Approval',
      condition: 'Budget over $50,000',
      action: 'extended-approval',
      priority: 3,
    },
  ],
  approvalStages: [
    { id: 'as-1', name: 'Manager Review', approver: 'Direct Manager', status: 'pending' },
    { id: 'as-2', name: 'Procurement Review', approver: 'Procurement Team', status: 'pending' },
    { id: 'as-3', name: 'Finance Approval', approver: 'Finance Director', status: 'pending' },
  ],
  catalogItems: [
    {
      id: 'ci-1',
      name: 'Standard Laptop',
      description: 'Business laptop (Dell XPS or equivalent)',
      category: 'Technology',
      estimatedPrice: 1800,
      currency: 'USD',
      autoApprove: false,
    },
    {
      id: 'ci-2',
      name: 'Office Chair',
      description: 'Ergonomic office chair',
      category: 'Facilities',
      estimatedPrice: 450,
      currency: 'USD',
      autoApprove: false,
    },
    {
      id: 'ci-3',
      name: 'Software License - Microsoft 365',
      description: 'Annual Microsoft 365 Business license per user',
      category: 'Technology',
      estimatedPrice: 299,
      currency: 'USD',
      autoApprove: false,
    },
  ],
};

export const defaultRedlinerConfig: RedlinerConfig = {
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
      content: 'Total liability shall not exceed the total fees paid under this Agreement in the preceding 12 months.',
    },
    {
      id: 'cl-2',
      name: 'Work Product IP Ownership',
      category: 'Intellectual Property',
      content: 'All work product created by Provider specifically for Client under this Agreement shall be owned by Client upon payment in full.',
    },
    {
      id: 'cl-3',
      name: 'Net 30 Payment Terms',
      category: 'Payment',
      content: 'Payment is due within thirty (30) days of invoice receipt. Late payments shall accrue interest at 1.5% per month.',
    },
    {
      id: 'cl-4',
      name: 'Mutual Termination for Convenience',
      category: 'Termination',
      content: 'Either party may terminate this Agreement for convenience upon thirty (30) days prior written notice to the other party.',
    },
    {
      id: 'cl-5',
      name: 'Maximum Payment Terms (Net 30)',
      category: 'Payment',
      content: 'Payment terms must not exceed 30 days (Net 30). Terms longer than 30 days create cash flow risk and should be flagged. Standard payment terms are Net 30.',
    },
    {
      id: 'cl-6',
      name: 'Mutual Termination Rights Required',
      category: 'Termination',
      content: 'Both parties must have equal rights to terminate for convenience. One-sided termination clauses (where only one party can terminate without cause) are HIGH RISK and must be flagged.',
    },
    {
      id: 'cl-7',
      name: 'Liability Cap Maximum 100%',
      category: 'Liability',
      content: 'Liability caps should not exceed 100% of annual contract value or fees paid. Caps exceeding 100% (e.g., 200%) expose the company to excessive risk and must be flagged.',
    },
    {
      id: 'cl-8',
      name: 'Minimum Cure Period 30 Days',
      category: 'Termination',
      content: 'The cure period for material breach must be at least 30 days to allow adequate time for remediation. Cure periods shorter than 30 days (e.g., 10 days) should be flagged as risk.',
    },
  ],
};

export const defaultRfpConfig: RfpConfig = {
  sectionTemplates: [
    {
      id: 'st-1',
      name: 'Introduction & Background',
      content: '## 1. Introduction\n\n[Company Name] ("Company") is seeking proposals for [Brief Description].\n\n### About Us\n[Company background]\n\n### Purpose of this RFP\n[Explain what you\'re looking to achieve]',
      order: 1,
      required: true,
    },
    {
      id: 'st-2',
      name: 'Scope of Work',
      content: '## 2. Scope of Work\n\n### Overview\n[High-level description]\n\n### Deliverables\n[List of expected deliverables]\n\n### Timeline\n[Project timeline expectations]',
      order: 2,
      required: true,
    },
    {
      id: 'st-3',
      name: 'Technical Requirements',
      content: '## 3. Technical Requirements\n\n### Mandatory Requirements\n[Must-have features/capabilities]\n\n### Desired Requirements\n[Nice-to-have features]',
      order: 3,
      required: true,
    },
    {
      id: 'st-4',
      name: 'Vendor Qualifications',
      content: '## 4. Vendor Qualifications\n\n### Experience\n[Required experience]\n\n### Certifications\n[Required certifications]\n\n### References\n[Reference requirements]',
      order: 4,
      required: true,
    },
    {
      id: 'st-5',
      name: 'Pricing Structure',
      content: '## 5. Pricing\n\n### Pricing Format\n[How pricing should be submitted]\n\n### Cost Breakdown\n[Required cost categories]',
      order: 5,
      required: true,
    },
    {
      id: 'st-6',
      name: 'Evaluation Criteria',
      content: '## 6. Evaluation Criteria\n\nProposals will be evaluated based on the following criteria:\n\n[Criteria table]',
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
        { name: 'Experience & References', weight: 20, description: 'Relevant experience and quality of references' },
        { name: 'Price', weight: 25, description: 'Competitive and transparent pricing' },
        { name: 'Timeline', weight: 15, description: 'Realistic timeline and approach' },
        { name: 'Support & Maintenance', weight: 10, description: 'Post-implementation support offering' },
      ],
    },
    {
      id: 'ep-2',
      name: 'Technology Focus',
      criteria: [
        { name: 'Technical Capability', weight: 35, description: 'Technical solution quality' },
        { name: 'Security & Compliance', weight: 20, description: 'Security features and compliance' },
        { name: 'Innovation', weight: 15, description: 'Innovative approaches' },
        { name: 'Price', weight: 20, description: 'Value for money' },
        { name: 'Support', weight: 10, description: 'Support and SLA' },
      ],
    },
  ],
  categoryMappings: [],
};

export const defaultObligationsConfig: ObligationsConfig = {
  alertThresholds: {
    critical: 3,
    warning: 7,
    notice: 14,
  },
  reminderSchedule: {
    enabled: true,
    frequency: 'weekly',
    recipients: [],
  },
  defaultOwners: [],
};
