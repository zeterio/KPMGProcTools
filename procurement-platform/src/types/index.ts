// ==========================================
// Core Types for KPMG Procurement Platform
// ==========================================

// Agent Types
export type AgentType = 'intake' | 'redliner' | 'rfp' | 'obligations';

// ==========================================
// Message System Types (for chat-first UI)
// ==========================================

export interface FormField {
  id: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'date' | 'file' | 'checkbox' | 'radio';
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
  value?: string | number | boolean;
}

export interface TableColumn {
  key: string;
  label: string;
  width?: string;
}

export interface ApprovalStage {
  id: string;
  name: string;
  approver: string;
  status: 'pending' | 'current' | 'approved' | 'rejected';
  timestamp?: string;
}

export interface Redline {
  id: string;
  type: 'deletion' | 'addition' | 'modification';
  originalText: string;
  newText: string;
  justification: string;
  riskLevel: 'low' | 'medium' | 'high';
  category: string;
  ruleViolated?: string;
  startIndex: number;
  endIndex: number;
}

export interface ActionButton {
  id: string;
  label: string;
  variant: 'primary' | 'secondary' | 'ghost';
  action: string;
}

export type MessageContent =
  | { type: 'text'; content: string }
  | { type: 'form'; fields: FormField[]; submitLabel?: string; formId: string }
  | { type: 'approval-flow'; stages: ApprovalStage[]; currentStage: number; requestId: string }
  | { type: 'table'; columns: TableColumn[]; data: Record<string, unknown>[] }
  | { type: 'document'; content: string; redlines: Redline[] }
  | { type: 'visual'; component: 'timeline' | 'chart' | 'cards' | 'stats'; data: unknown }
  | { type: 'action-buttons'; actions: ActionButton[] }
  | { type: 'loading'; content?: string };

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: MessageContent;
  timestamp: string;
  agent?: AgentType;
}

// ==========================================
// Global Config Types
// ==========================================

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
}

export interface Policy {
  id: string;
  name: string;
  description: string;
  content: string;
  effectiveDate: string;
  category: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  category: string;
  type: 'contract' | 'rfp' | 'email' | 'report';
}

export interface ReferenceData {
  categories: { id: string; name: string; description: string }[];
  departments: { id: string; name: string }[];
  vendors: { id: string; name: string; category: string; rating: number }[];
  currencies: { code: string; name: string; symbol: string }[];
}

// ==========================================
// Intake Agent Types
// ==========================================

export interface RoutingRule {
  id: string;
  name: string;
  condition: string;
  action: 'auto-approve' | 'standard-approval' | 'extended-approval';
  priority: number;
}

export interface CatalogItem {
  id: string;
  name: string;
  description: string;
  category: string;
  estimatedPrice: number;
  currency: string;
  autoApprove: boolean;
  vendor?: string;
}

export interface IntakeConfig {
  routingRules: RoutingRule[];
  approvalStages: ApprovalStage[];
  catalogItems: CatalogItem[];
}

export interface IntakeRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  requestor: string;
  department: string;
  budget: number;
  currency: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  status: 'draft' | 'submitted' | 'in-review' | 'approved' | 'rejected' | 'completed';
  currentApprovalStage: number;
  approvalStages: ApprovalStage[];
  createdAt: string;
  updatedAt: string;
  catalogItemId?: string;
}

// ==========================================
// Redliner Agent Types
// ==========================================

export interface RedlinerConfig {
  aggressiveness: 'conservative' | 'moderate' | 'aggressive';
  focusAreas: {
    liability: boolean;
    ip: boolean;
    paymentTerms: boolean;
    termination: boolean;
    confidentiality: boolean;
    indemnification: boolean;
  };
  riskTolerance: 'low' | 'medium' | 'high';
  clauseLibrary: {
    id: string;
    name: string;
    category: string;
    content: string;
  }[];
}

export interface DraftContract {
  id: string;
  name: string;
  originalContent: string;
  redlinedContent: string;
  redlines: Redline[];
  status: 'uploaded' | 'analyzing' | 'reviewed' | 'approved' | 'rejected';
  uploadedAt: string;
  reviewedAt?: string;
  riskScore: number;
}

// ==========================================
// RFP Generator Types
// ==========================================

export interface RfpSectionTemplate {
  id: string;
  name: string;
  content: string;
  order: number;
  required: boolean;
}

export interface EvaluationPreset {
  id: string;
  name: string;
  criteria: {
    name: string;
    weight: number;
    description: string;
  }[];
}

export interface CategoryMapping {
  categoryId: string;
  templateIds: string[];
  evaluationPresetId: string;
  defaultTimeline: number; // days
}

export interface RfpConfig {
  sectionTemplates: RfpSectionTemplate[];
  evaluationPresets: EvaluationPreset[];
  categoryMappings: CategoryMapping[];
}

export interface DraftRfp {
  id: string;
  title: string;
  category: string;
  scope: string;
  timeline: number;
  budget: number;
  requirements: string[];
  sections: {
    id: string;
    name: string;
    content: string;
  }[];
  evaluationCriteria: {
    name: string;
    weight: number;
    description: string;
  }[];
  status: 'draft' | 'in-progress' | 'review' | 'published';
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// Obligations Agent Types
// ==========================================

export type ObligationType = 'payment' | 'delivery' | 'compliance' | 'reporting' | 'renewal' | 'sla';

export interface ObligationsConfig {
  alertThresholds: {
    critical: number; // days before due
    warning: number;
    notice: number;
  };
  reminderSchedule: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'biweekly';
    recipients: string[];
  };
  defaultOwners: {
    categoryId: string;
    ownerEmail: string;
    ownerName: string;
  }[];
}

export interface Obligation {
  id: string;
  contractId: string;
  contractName: string;
  title: string;
  description: string;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed' | 'overdue' | 'at-risk';
  type: ObligationType;
  owner: string;
  ownerEmail: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  amount?: number;
  currency?: string;
  completedAt?: string;
  notes: string[];
  reminders: {
    sentAt: string;
    type: 'email' | 'notification';
  }[];
}

// ==========================================
// Analytics Types
// ==========================================

export interface AnalyticsData {
  overview: {
    totalRequests: number;
    approvedRequests: number;
    pendingRequests: number;
    rejectedRequests: number;
    totalSpend: number;
    contractsReviewed: number;
    rfpsGenerated: number;
  };
  trends: {
    date: string;
    requests: number;
    spend: number;
    approvals: number;
  }[];
  categoryBreakdown: {
    category: string;
    count: number;
    spend: number;
  }[];
  obligationMetrics: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    complianceRate: number;
  };
  obligationTrends: {
    date: string;
    completed: number;
    added: number;
    overdue: number;
  }[];
}
