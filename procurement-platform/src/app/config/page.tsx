'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Shield,
  Database,
  FileText,
  Layout,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  FileInput,
  FileEdit,
  ClipboardCheck,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Globe,
  Bot,
  Building,
  DollarSign,
  Tag,
  Users,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import {
  Card,
  CardContent,
  Button,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Input,
  Textarea,
  Select,
  Checkbox,
  Slider,
  Badge,
  Modal,
  ModalFooter,
} from '@/components/ui';
import {
  useGlobalStore,
  useIntakeStore,
  useRedlinerStore,
  useRfpStore,
  useObligationsStore,
} from '@/store';
import { staggerContainer, staggerItem, generateId } from '@/lib/design-system';
import { useToast } from '@/components/ui/Toast';
import {
  ComplianceRule,
  Policy,
  Template,
  RoutingRule,
  CatalogItem,
  ApprovalStage,
  RfpSectionTemplate,
  EvaluationPreset,
} from '@/types';

// ==========================================
// Main Config Page
// ==========================================
export default function ConfigPage() {
  const [topLevelTab, setTopLevelTab] = useState('global');

  return (
    <Shell>
      <PageHeader
        title="Configuration"
        description="Manage global settings and agent configurations"
        icon={<Settings className="w-6 h-6" />}
      />

      <Tabs value={topLevelTab} onChange={setTopLevelTab} defaultValue="global">
        <TabsList className="mb-6 bg-white border border-gray-200 p-1">
          <TabsTrigger value="global" className="px-6 py-2.5">
            <Globe className="w-4 h-4 mr-2" />
            Global Settings
          </TabsTrigger>
          <TabsTrigger value="agents" className="px-6 py-2.5">
            <Bot className="w-4 h-4 mr-2" />
            Agent Configuration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="global">
          <GlobalConfigSection />
        </TabsContent>

        <TabsContent value="agents">
          <AgentConfigSection />
        </TabsContent>
      </Tabs>
    </Shell>
  );
}

// ==========================================
// Global Configuration Section
// ==========================================
function GlobalConfigSection() {
  const [activeTab, setActiveTab] = useState('compliance');

  return (
    <Card variant="elevated" padding="none">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900">Global Configuration</h2>
        <p className="text-sm text-gray-500 mt-1">
          Settings that apply across all agents and workflows
        </p>
      </div>
      <div className="p-6">
        <Tabs value={activeTab} onChange={setActiveTab} defaultValue="compliance">
          <TabsList>
            <TabsTrigger value="compliance">
              <Shield className="w-4 h-4 mr-2" />
              Compliance
            </TabsTrigger>
            <TabsTrigger value="policies">
              <FileText className="w-4 h-4 mr-2" />
              Policies
            </TabsTrigger>
            <TabsTrigger value="templates">
              <Layout className="w-4 h-4 mr-2" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="data">
              <Database className="w-4 h-4 mr-2" />
              Reference Data
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compliance">
            <ComplianceTab />
          </TabsContent>
          <TabsContent value="policies">
            <PoliciesTab />
          </TabsContent>
          <TabsContent value="templates">
            <TemplatesTab />
          </TabsContent>
          <TabsContent value="data">
            <DataTab />
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
}

// ==========================================
// Agent Configuration Section
// ==========================================
function AgentConfigSection() {
  const [selectedAgent, setSelectedAgent] = useState('intake');
  const intakeConfig = useIntakeStore((s) => s.config);
  const redlinerConfig = useRedlinerStore((s) => s.config);
  const rfpConfig = useRfpStore((s) => s.config);
  const obligationsConfig = useObligationsStore((s) => s.config);

  const agents = [
    {
      id: 'intake',
      name: 'Intake Agent',
      description: 'Request routing & approval',
      icon: <FileInput className="w-5 h-5" />,
      configCount:
        intakeConfig.routingRules.length +
        intakeConfig.approvalStages.length +
        intakeConfig.catalogItems.length,
    },
    {
      id: 'redliner',
      name: 'Redliner Agent',
      description: 'Contract review & redlining',
      icon: <FileEdit className="w-5 h-5" />,
      configCount:
        Object.values(redlinerConfig.focusAreas).filter(Boolean).length +
        redlinerConfig.clauseLibrary.length,
    },
    {
      id: 'rfp',
      name: 'RFP Agent',
      description: 'RFP generation & evaluation',
      icon: <FileText className="w-5 h-5" />,
      configCount:
        rfpConfig.sectionTemplates.length + rfpConfig.evaluationPresets.length,
    },
    {
      id: 'obligations',
      name: 'Obligations Agent',
      description: 'Contract obligation tracking',
      icon: <ClipboardCheck className="w-5 h-5" />,
      configCount: obligationsConfig.defaultOwners.length + 3,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Agent Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {agents.map((agent) => (
          <motion.div
            key={agent.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Card
              variant={selectedAgent === agent.id ? 'elevated' : 'outlined'}
              padding="md"
              className={`cursor-pointer transition-all ${
                selectedAgent === agent.id
                  ? 'ring-2 ring-kpmg-blue border-kpmg-blue'
                  : 'hover:border-gray-300'
              }`}
              onClick={() => setSelectedAgent(agent.id)}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    selectedAgent === agent.id
                      ? 'bg-kpmg-blue text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {agent.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">
                    {agent.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {agent.description}
                  </p>
                  <p className="text-xs text-kpmg-blue mt-1 font-medium">
                    {agent.configCount} settings
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Agent Config Panel */}
      <Card variant="elevated" padding="none">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-kpmg-blue text-white rounded-lg">
              {agents.find((a) => a.id === selectedAgent)?.icon}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {agents.find((a) => a.id === selectedAgent)?.name} Configuration
              </h2>
              <p className="text-sm text-gray-500">
                {agents.find((a) => a.id === selectedAgent)?.description}
              </p>
            </div>
          </div>
        </div>
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedAgent}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {selectedAgent === 'intake' && <IntakeConfigPanel />}
              {selectedAgent === 'redliner' && <RedlinerConfigPanel />}
              {selectedAgent === 'rfp' && <RfpConfigPanel />}
              {selectedAgent === 'obligations' && <ObligationsConfigPanel />}
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    </div>
  );
}

// ==========================================
// Delete Confirmation Modal
// ==========================================
function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="flex items-start gap-3">
        <div className="p-2 bg-red-100 rounded-full">
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
        <p className="text-gray-600">{message}</p>
      </div>
      <ModalFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={onConfirm}
          className="bg-red-600 hover:bg-red-700"
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Delete
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// ==========================================
// Empty State Component
// ==========================================
function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-12 px-4">
      <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-4">
        {icon}
      </div>
      <h3 className="text-sm font-medium text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ==========================================
// Compliance Tab (Full CRUD)
// ==========================================
function ComplianceTab() {
  const {
    compliance,
    addComplianceRule,
    updateComplianceRule,
    deleteComplianceRule,
    toggleComplianceRule,
  } = useGlobalStore();
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ComplianceRule | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ComplianceRule | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    severity: 'medium' as ComplianceRule['severity'],
  });

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (editingRule) {
      updateComplianceRule(editingRule.id, formData);
      toast.success('Compliance rule updated');
    } else {
      addComplianceRule({
        id: generateId(),
        ...formData,
        enabled: true,
      });
      toast.success('Compliance rule added');
    }
    closeModal();
  };

  const handleEdit = (rule: ComplianceRule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      description: rule.description,
      category: rule.category,
      severity: rule.severity,
    });
    setIsModalOpen(true);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      deleteComplianceRule(deleteTarget.id);
      toast.success('Compliance rule deleted');
      setDeleteTarget(null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRule(null);
    setFormData({ name: '', description: '', category: '', severity: 'medium' });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{compliance.length} rules configured</p>
        <Button
          size="sm"
          onClick={() => {
            setEditingRule(null);
            setFormData({ name: '', description: '', category: '', severity: 'medium' });
            setIsModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Rule
        </Button>
      </div>

      {compliance.length === 0 ? (
        <EmptyState
          icon={<Shield className="w-6 h-6 text-gray-400" />}
          title="No compliance rules"
          description="Add compliance rules to enforce policies across your procurement workflow."
          action={
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Add First Rule
            </Button>
          }
        />
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-3"
        >
          {compliance.map((rule) => (
            <motion.div
              key={rule.id}
              variants={staggerItem}
              className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={rule.enabled}
                    onChange={() => toggleComplianceRule(rule.id)}
                  />
                  <div className={!rule.enabled ? 'opacity-50' : ''}>
                    <h4 className="font-medium text-gray-900">{rule.name}</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{rule.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="default">{rule.category}</Badge>
                      <Badge
                        variant={
                          rule.severity === 'critical'
                            ? 'error'
                            : rule.severity === 'high'
                            ? 'warning'
                            : 'default'
                        }
                      >
                        {rule.severity}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(rule)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(rule)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingRule ? 'Edit Compliance Rule' : 'Add Compliance Rule'}
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Vendor Due Diligence"
            required
          />
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the compliance requirement..."
            rows={2}
          />
          <Input
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="e.g., Risk Management"
          />
          <Select
            label="Severity"
            value={formData.severity}
            onChange={(e) =>
              setFormData({
                ...formData,
                severity: e.target.value as ComplianceRule['severity'],
              })
            }
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'critical', label: 'Critical' },
            ]}
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={closeModal}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            {editingRule ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Compliance Rule"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}

// ==========================================
// Policies Tab (Full CRUD)
// ==========================================
function PoliciesTab() {
  const { policies, addPolicy, updatePolicy, deletePolicy } = useGlobalStore();
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Policy | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    content: '',
    category: '',
    effectiveDate: new Date().toISOString().split('T')[0],
  });

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (editingPolicy) {
      updatePolicy(editingPolicy.id, formData);
      toast.success('Policy updated');
    } else {
      addPolicy({
        id: generateId(),
        ...formData,
      });
      toast.success('Policy added');
    }
    closeModal();
  };

  const handleEdit = (policy: Policy) => {
    setEditingPolicy(policy);
    setFormData({
      name: policy.name,
      description: policy.description,
      content: policy.content,
      category: policy.category,
      effectiveDate: policy.effectiveDate,
    });
    setIsModalOpen(true);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      deletePolicy(deleteTarget.id);
      toast.success('Policy deleted');
      setDeleteTarget(null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPolicy(null);
    setFormData({
      name: '',
      description: '',
      content: '',
      category: '',
      effectiveDate: new Date().toISOString().split('T')[0],
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{policies.length} policies</p>
        <Button size="sm" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Add Policy
        </Button>
      </div>

      {policies.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6 text-gray-400" />}
          title="No policies configured"
          description="Add organizational policies that govern your procurement processes."
          action={
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Add First Policy
            </Button>
          }
        />
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-3"
        >
          {policies.map((policy) => (
            <motion.div
              key={policy.id}
              variants={staggerItem}
              className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{policy.name}</h4>
                  <p className="text-sm text-gray-500 mt-0.5">{policy.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="default">{policy.category}</Badge>
                    <span className="text-xs text-gray-400">
                      Effective: {policy.effectiveDate}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(policy)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(policy)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingPolicy ? 'Edit Policy' : 'Add Policy'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Procurement Policy"
            required
          />
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the policy"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g., Procurement"
            />
            <Input
              label="Effective Date"
              type="date"
              value={formData.effectiveDate}
              onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
            />
          </div>
          <Textarea
            label="Policy Content"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Enter the full policy content..."
            rows={8}
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={closeModal}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            {editingPolicy ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Policy"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}

// ==========================================
// Templates Tab (Full CRUD)
// ==========================================
function TemplatesTab() {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useGlobalStore();
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Template | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    content: '',
    category: '',
    type: 'contract' as Template['type'],
  });

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (editingTemplate) {
      updateTemplate(editingTemplate.id, formData);
      toast.success('Template updated');
    } else {
      addTemplate({
        id: generateId(),
        ...formData,
      });
      toast.success('Template added');
    }
    closeModal();
  };

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description,
      content: template.content,
      category: template.category,
      type: template.type,
    });
    setIsModalOpen(true);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      deleteTemplate(deleteTarget.id);
      toast.success('Template deleted');
      setDeleteTarget(null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTemplate(null);
    setFormData({
      name: '',
      description: '',
      content: '',
      category: '',
      type: 'contract',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{templates.length} templates</p>
        <Button size="sm" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Add Template
        </Button>
      </div>

      {templates.length === 0 ? (
        <EmptyState
          icon={<Layout className="w-6 h-6 text-gray-400" />}
          title="No templates configured"
          description="Add document templates for contracts, RFPs, and other procurement documents."
          action={
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Add First Template
            </Button>
          }
        />
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {templates.map((template) => (
            <motion.div
              key={template.id}
              variants={staggerItem}
              className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{template.name}</h4>
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
                    {template.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="default">{template.category}</Badge>
                    <Badge variant="secondary">{template.type}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(template)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingTemplate ? 'Edit Template' : 'Add Template'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Standard Service Agreement"
            required
          />
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the template"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g., Services"
            />
            <Select
              label="Type"
              value={formData.type}
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value as Template['type'] })
              }
              options={[
                { value: 'contract', label: 'Contract' },
                { value: 'rfp', label: 'RFP' },
                { value: 'email', label: 'Email' },
                { value: 'report', label: 'Report' },
              ]}
            />
          </div>
          <Textarea
            label="Template Content"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Enter the template content..."
            rows={10}
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={closeModal}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            {editingTemplate ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Template"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}

// ==========================================
// Reference Data Tab (Full CRUD)
// ==========================================
function DataTab() {
  const { referenceData, updateReferenceData } = useGlobalStore();
  const toast = useToast();
  const [activeSection, setActiveSection] = useState<
    'categories' | 'departments' | 'currencies'
  >('categories');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{ id: string; [key: string]: string } | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // Category form
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });

  // Department form
  const [deptForm, setDeptForm] = useState({ name: '' });

  // Currency form
  const [currencyForm, setCurrencyForm] = useState({ code: '', name: '', symbol: '' });

  const handleSaveCategory = () => {
    if (!categoryForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (editingItem) {
      updateReferenceData({
        categories: referenceData.categories.map((c) =>
          c.id === editingItem.id
            ? { ...c, name: categoryForm.name, description: categoryForm.description }
            : c
        ),
      });
      toast.success('Category updated');
    } else {
      updateReferenceData({
        categories: [
          ...referenceData.categories,
          { id: generateId(), name: categoryForm.name, description: categoryForm.description },
        ],
      });
      toast.success('Category added');
    }
    closeModal();
  };

  const handleSaveDepartment = () => {
    if (!deptForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (editingItem) {
      updateReferenceData({
        departments: referenceData.departments.map((d) =>
          d.id === editingItem.id ? { ...d, name: deptForm.name } : d
        ),
      });
      toast.success('Department updated');
    } else {
      updateReferenceData({
        departments: [...referenceData.departments, { id: generateId(), name: deptForm.name }],
      });
      toast.success('Department added');
    }
    closeModal();
  };

  const handleSaveCurrency = () => {
    if (!currencyForm.code.trim() || !currencyForm.name.trim()) {
      toast.error('Code and name are required');
      return;
    }
    if (editingItem) {
      updateReferenceData({
        currencies: referenceData.currencies.map((c) =>
          c.code === editingItem.id ? { ...currencyForm } : c
        ),
      });
      toast.success('Currency updated');
    } else {
      updateReferenceData({
        currencies: [...referenceData.currencies, currencyForm],
      });
      toast.success('Currency added');
    }
    closeModal();
  };

  const handleDelete = () => {
    if (!deleteTarget) return;

    if (activeSection === 'categories') {
      updateReferenceData({
        categories: referenceData.categories.filter((c) => c.id !== deleteTarget.id),
      });
    } else if (activeSection === 'departments') {
      updateReferenceData({
        departments: referenceData.departments.filter((d) => d.id !== deleteTarget.id),
      });
    } else if (activeSection === 'currencies') {
      updateReferenceData({
        currencies: referenceData.currencies.filter((c) => c.code !== deleteTarget.id),
      });
    }
    toast.success('Item deleted');
    setDeleteTarget(null);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setCategoryForm({ name: '', description: '' });
    setDeptForm({ name: '' });
    setCurrencyForm({ code: '', name: '', symbol: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (item: { id: string; [key: string]: string }) => {
    setEditingItem(item);
    if (activeSection === 'categories') {
      const cat = referenceData.categories.find((c) => c.id === item.id);
      if (cat) setCategoryForm({ name: cat.name, description: cat.description });
    } else if (activeSection === 'departments') {
      const dept = referenceData.departments.find((d) => d.id === item.id);
      if (dept) setDeptForm({ name: dept.name });
    } else if (activeSection === 'currencies') {
      const curr = referenceData.currencies.find((c) => c.code === item.id);
      if (curr) setCurrencyForm({ code: curr.code, name: curr.name, symbol: curr.symbol });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setCategoryForm({ name: '', description: '' });
    setDeptForm({ name: '' });
    setCurrencyForm({ code: '', name: '', symbol: '' });
  };

  return (
    <div className="space-y-6">
      {/* Section Selector */}
      <div className="flex gap-2">
        <Button
          variant={activeSection === 'categories' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveSection('categories')}
        >
          <Tag className="w-4 h-4 mr-1" />
          Categories ({referenceData.categories.length})
        </Button>
        <Button
          variant={activeSection === 'departments' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveSection('departments')}
        >
          <Building className="w-4 h-4 mr-1" />
          Departments ({referenceData.departments.length})
        </Button>
        <Button
          variant={activeSection === 'currencies' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveSection('currencies')}
        >
          <DollarSign className="w-4 h-4 mr-1" />
          Currencies ({referenceData.currencies.length})
        </Button>
      </div>

      {/* Categories Section */}
      {activeSection === 'categories' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">
              Categories for procurement items and contracts
            </p>
            <Button size="sm" onClick={openAddModal}>
              <Plus className="w-4 h-4 mr-1" />
              Add Category
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {referenceData.categories.map((cat) => (
              <div
                key={cat.id}
                className="p-3 bg-gray-50 rounded-lg flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-900">{cat.name}</p>
                  <p className="text-xs text-gray-500">{cat.description}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditModal({ id: cat.id, name: cat.name })}
                  >
                    <Edit2 className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget({ id: cat.id, name: cat.name })}
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Departments Section */}
      {activeSection === 'departments' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">Departments in your organization</p>
            <Button size="sm" onClick={openAddModal}>
              <Plus className="w-4 h-4 mr-1" />
              Add Department
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {referenceData.departments.map((dept) => (
              <div
                key={dept.id}
                className="px-3 py-2 bg-gray-50 rounded-lg flex items-center gap-2"
              >
                <span className="font-medium text-gray-900">{dept.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto"
                  onClick={() => openEditModal({ id: dept.id, name: dept.name })}
                >
                  <Edit2 className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto"
                  onClick={() => setDeleteTarget({ id: dept.id, name: dept.name })}
                >
                  <Trash2 className="w-3 h-3 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Currencies Section */}
      {activeSection === 'currencies' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">Supported currencies for transactions</p>
            <Button size="sm" onClick={openAddModal}>
              <Plus className="w-4 h-4 mr-1" />
              Add Currency
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {referenceData.currencies.map((curr) => (
              <div
                key={curr.code}
                className="px-3 py-2 bg-gray-50 rounded-lg flex items-center gap-2"
              >
                <span className="font-medium text-gray-900">
                  {curr.symbol} {curr.code}
                </span>
                <span className="text-xs text-gray-500">({curr.name})</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto"
                  onClick={() => openEditModal({ id: curr.code, name: curr.name })}
                >
                  <Edit2 className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto"
                  onClick={() => setDeleteTarget({ id: curr.code, name: curr.name })}
                >
                  <Trash2 className="w-3 h-3 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Modal - Dynamic based on section */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={
          editingItem
            ? `Edit ${activeSection === 'categories' ? 'Category' : activeSection === 'departments' ? 'Department' : 'Currency'}`
            : `Add ${activeSection === 'categories' ? 'Category' : activeSection === 'departments' ? 'Department' : 'Currency'}`
        }
      >
        {activeSection === 'categories' && (
          <div className="space-y-4">
            <Input
              label="Name"
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              placeholder="e.g., Technology"
              required
            />
            <Input
              label="Description"
              value={categoryForm.description}
              onChange={(e) =>
                setCategoryForm({ ...categoryForm, description: e.target.value })
              }
              placeholder="e.g., Software, hardware, and IT services"
            />
          </div>
        )}

        {activeSection === 'departments' && (
          <div className="space-y-4">
            <Input
              label="Name"
              value={deptForm.name}
              onChange={(e) => setDeptForm({ name: e.target.value })}
              placeholder="e.g., Engineering"
              required
            />
          </div>
        )}

        {activeSection === 'currencies' && (
          <div className="space-y-4">
            <Input
              label="Currency Code"
              value={currencyForm.code}
              onChange={(e) =>
                setCurrencyForm({ ...currencyForm, code: e.target.value.toUpperCase() })
              }
              placeholder="e.g., USD"
              maxLength={3}
              required
            />
            <Input
              label="Currency Name"
              value={currencyForm.name}
              onChange={(e) => setCurrencyForm({ ...currencyForm, name: e.target.value })}
              placeholder="e.g., US Dollar"
              required
            />
            <Input
              label="Symbol"
              value={currencyForm.symbol}
              onChange={(e) => setCurrencyForm({ ...currencyForm, symbol: e.target.value })}
              placeholder="e.g., $"
            />
          </div>
        )}

        <ModalFooter>
          <Button variant="ghost" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (activeSection === 'categories') handleSaveCategory();
              else if (activeSection === 'departments') handleSaveDepartment();
              else handleSaveCurrency();
            }}
          >
            <Save className="w-4 h-4 mr-1" />
            {editingItem ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete ${activeSection === 'categories' ? 'Category' : activeSection === 'departments' ? 'Department' : 'Currency'}`}
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}

// ==========================================
// Intake Config Panel (Full CRUD)
// ==========================================
function IntakeConfigPanel() {
  const {
    config,
    addRoutingRule,
    updateRoutingRule,
    deleteRoutingRule,
    addCatalogItem,
    updateCatalogItem,
    deleteCatalogItem,
    updateApprovalStages,
  } = useIntakeStore();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('routing');

  // Routing Rules
  const [isRoutingModalOpen, setIsRoutingModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RoutingRule | null>(null);
  const [routingForm, setRoutingForm] = useState({
    name: '',
    condition: '',
    action: 'standard-approval' as RoutingRule['action'],
    priority: 1,
  });
  const [deleteRoutingTarget, setDeleteRoutingTarget] = useState<RoutingRule | null>(null);

  // Approval Stages
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<ApprovalStage | null>(null);
  const [stageForm, setStageForm] = useState({ name: '', approver: '' });
  const [deleteStageTarget, setDeleteStageTarget] = useState<ApprovalStage | null>(null);

  // Catalog Items
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState<CatalogItem | null>(null);
  const [catalogForm, setCatalogForm] = useState({
    name: '',
    description: '',
    category: '',
    estimatedPrice: 0,
    currency: 'USD',
    autoApprove: false,
  });
  const [deleteCatalogTarget, setDeleteCatalogTarget] = useState<CatalogItem | null>(null);

  // Routing Rules handlers
  const handleSaveRoutingRule = () => {
    if (!routingForm.name.trim() || !routingForm.condition.trim()) {
      toast.error('Name and condition are required');
      return;
    }
    if (editingRule) {
      updateRoutingRule(editingRule.id, routingForm);
      toast.success('Routing rule updated');
    } else {
      addRoutingRule({ id: generateId(), ...routingForm });
      toast.success('Routing rule added');
    }
    setIsRoutingModalOpen(false);
    setEditingRule(null);
    setRoutingForm({ name: '', condition: '', action: 'standard-approval', priority: 1 });
  };

  const handleDeleteRoutingRule = () => {
    if (deleteRoutingTarget) {
      deleteRoutingRule(deleteRoutingTarget.id);
      toast.success('Routing rule deleted');
      setDeleteRoutingTarget(null);
    }
  };

  // Approval Stages handlers
  const handleSaveStage = () => {
    if (!stageForm.name.trim() || !stageForm.approver.trim()) {
      toast.error('Name and approver are required');
      return;
    }
    if (editingStage) {
      const updated = config.approvalStages.map((s) =>
        s.id === editingStage.id ? { ...s, ...stageForm } : s
      );
      updateApprovalStages(updated);
      toast.success('Approval stage updated');
    } else {
      const newStage: ApprovalStage = {
        id: generateId(),
        name: stageForm.name,
        approver: stageForm.approver,
        status: 'pending',
      };
      updateApprovalStages([...config.approvalStages, newStage]);
      toast.success('Approval stage added');
    }
    setIsStageModalOpen(false);
    setEditingStage(null);
    setStageForm({ name: '', approver: '' });
  };

  const handleDeleteStage = () => {
    if (deleteStageTarget) {
      updateApprovalStages(config.approvalStages.filter((s) => s.id !== deleteStageTarget.id));
      toast.success('Approval stage deleted');
      setDeleteStageTarget(null);
    }
  };

  const moveStage = (index: number, direction: 'up' | 'down') => {
    const stages = [...config.approvalStages];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= stages.length) return;
    [stages[index], stages[newIndex]] = [stages[newIndex], stages[index]];
    updateApprovalStages(stages);
  };

  // Catalog Items handlers
  const handleSaveCatalogItem = () => {
    if (!catalogForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (editingCatalog) {
      updateCatalogItem(editingCatalog.id, catalogForm);
      toast.success('Catalog item updated');
    } else {
      addCatalogItem({ id: generateId(), ...catalogForm });
      toast.success('Catalog item added');
    }
    setIsCatalogModalOpen(false);
    setEditingCatalog(null);
    setCatalogForm({
      name: '',
      description: '',
      category: '',
      estimatedPrice: 0,
      currency: 'USD',
      autoApprove: false,
    });
  };

  const handleDeleteCatalogItem = () => {
    if (deleteCatalogTarget) {
      deleteCatalogItem(deleteCatalogTarget.id);
      toast.success('Catalog item deleted');
      setDeleteCatalogTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onChange={setActiveTab} defaultValue="routing">
        <TabsList>
          <TabsTrigger value="routing">
            Routing Rules ({config.routingRules.length})
          </TabsTrigger>
          <TabsTrigger value="approval">
            Approval Stages ({config.approvalStages.length})
          </TabsTrigger>
          <TabsTrigger value="catalog">
            Catalog Items ({config.catalogItems.length})
          </TabsTrigger>
        </TabsList>

        {/* Routing Rules Tab */}
        <TabsContent value="routing">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Define how requests are routed based on conditions
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setEditingRule(null);
                  setRoutingForm({
                    name: '',
                    condition: '',
                    action: 'standard-approval',
                    priority: config.routingRules.length + 1,
                  });
                  setIsRoutingModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Rule
              </Button>
            </div>

            {config.routingRules.length === 0 ? (
              <EmptyState
                icon={<FileInput className="w-6 h-6 text-gray-400" />}
                title="No routing rules"
                description="Add routing rules to automatically route requests based on conditions."
              />
            ) : (
              <div className="space-y-3">
                {config.routingRules
                  .sort((a, b) => a.priority - b.priority)
                  .map((rule) => (
                    <div
                      key={rule.id}
                      className="p-4 bg-gray-50 rounded-lg flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-kpmg-blue text-white rounded-full flex items-center justify-center text-sm font-medium">
                          {rule.priority}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{rule.name}</p>
                          <p className="text-sm text-gray-500">{rule.condition}</p>
                          <Badge variant="outline" className="mt-1">
                            {rule.action.replace('-', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingRule(rule);
                            setRoutingForm({
                              name: rule.name,
                              condition: rule.condition,
                              action: rule.action,
                              priority: rule.priority,
                            });
                            setIsRoutingModalOpen(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteRoutingTarget(rule)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Approval Stages Tab */}
        <TabsContent value="approval">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Configure the approval workflow stages
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setEditingStage(null);
                  setStageForm({ name: '', approver: '' });
                  setIsStageModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Stage
              </Button>
            </div>

            {config.approvalStages.length === 0 ? (
              <EmptyState
                icon={<Users className="w-6 h-6 text-gray-400" />}
                title="No approval stages"
                description="Add approval stages to define the approval workflow."
              />
            ) : (
              <div className="space-y-2">
                {config.approvalStages.map((stage, index) => (
                  <div
                    key={stage.id}
                    className="p-4 bg-gray-50 rounded-lg flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 h-auto"
                          onClick={() => moveStage(index, 'up')}
                          disabled={index === 0}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 h-auto"
                          onClick={() => moveStage(index, 'down')}
                          disabled={index === config.approvalStages.length - 1}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{stage.name}</p>
                        <p className="text-sm text-gray-500">Approver: {stage.approver}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingStage(stage);
                          setStageForm({ name: stage.name, approver: stage.approver });
                          setIsStageModalOpen(true);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteStageTarget(stage)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Catalog Items Tab */}
        <TabsContent value="catalog">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">Pre-defined items for quick procurement</p>
              <Button
                size="sm"
                onClick={() => {
                  setEditingCatalog(null);
                  setCatalogForm({
                    name: '',
                    description: '',
                    category: '',
                    estimatedPrice: 0,
                    currency: 'USD',
                    autoApprove: false,
                  });
                  setIsCatalogModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Item
              </Button>
            </div>

            {config.catalogItems.length === 0 ? (
              <EmptyState
                icon={<Tag className="w-6 h-6 text-gray-400" />}
                title="No catalog items"
                description="Add catalog items for frequently procured goods and services."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.catalogItems.map((item) => (
                  <div key={item.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="default">{item.category}</Badge>
                          <span className="text-sm font-medium text-gray-900">
                            {item.currency === 'USD' ? '$' : item.currency}{' '}
                            {item.estimatedPrice.toLocaleString()}
                          </span>
                          {item.autoApprove && (
                            <Badge variant="success">Auto-Approve</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1 ml-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingCatalog(item);
                            setCatalogForm({
                              name: item.name,
                              description: item.description,
                              category: item.category,
                              estimatedPrice: item.estimatedPrice,
                              currency: item.currency,
                              autoApprove: item.autoApprove,
                            });
                            setIsCatalogModalOpen(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteCatalogTarget(item)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Routing Rule Modal */}
      <Modal
        isOpen={isRoutingModalOpen}
        onClose={() => setIsRoutingModalOpen(false)}
        title={editingRule ? 'Edit Routing Rule' : 'Add Routing Rule'}
      >
        <div className="space-y-4">
          <Input
            label="Rule Name"
            value={routingForm.name}
            onChange={(e) => setRoutingForm({ ...routingForm, name: e.target.value })}
            placeholder="e.g., High Value Approval"
            required
          />
          <Textarea
            label="Condition"
            value={routingForm.condition}
            onChange={(e) => setRoutingForm({ ...routingForm, condition: e.target.value })}
            placeholder="e.g., Budget over $50,000"
            rows={2}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Action"
              value={routingForm.action}
              onChange={(e) =>
                setRoutingForm({
                  ...routingForm,
                  action: e.target.value as RoutingRule['action'],
                })
              }
              options={[
                { value: 'auto-approve', label: 'Auto Approve' },
                { value: 'standard-approval', label: 'Standard Approval' },
                { value: 'extended-approval', label: 'Extended Approval' },
              ]}
            />
            <Input
              label="Priority"
              type="number"
              value={routingForm.priority}
              onChange={(e) =>
                setRoutingForm({ ...routingForm, priority: parseInt(e.target.value) || 1 })
              }
              min={1}
            />
          </div>
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsRoutingModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveRoutingRule}>
            <Save className="w-4 h-4 mr-1" />
            {editingRule ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Approval Stage Modal */}
      <Modal
        isOpen={isStageModalOpen}
        onClose={() => setIsStageModalOpen(false)}
        title={editingStage ? 'Edit Approval Stage' : 'Add Approval Stage'}
      >
        <div className="space-y-4">
          <Input
            label="Stage Name"
            value={stageForm.name}
            onChange={(e) => setStageForm({ ...stageForm, name: e.target.value })}
            placeholder="e.g., Manager Review"
            required
          />
          <Input
            label="Approver"
            value={stageForm.approver}
            onChange={(e) => setStageForm({ ...stageForm, approver: e.target.value })}
            placeholder="e.g., Direct Manager"
            required
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsStageModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveStage}>
            <Save className="w-4 h-4 mr-1" />
            {editingStage ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Catalog Item Modal */}
      <Modal
        isOpen={isCatalogModalOpen}
        onClose={() => setIsCatalogModalOpen(false)}
        title={editingCatalog ? 'Edit Catalog Item' : 'Add Catalog Item'}
      >
        <div className="space-y-4">
          <Input
            label="Item Name"
            value={catalogForm.name}
            onChange={(e) => setCatalogForm({ ...catalogForm, name: e.target.value })}
            placeholder="e.g., Standard Laptop"
            required
          />
          <Textarea
            label="Description"
            value={catalogForm.description}
            onChange={(e) => setCatalogForm({ ...catalogForm, description: e.target.value })}
            placeholder="Describe the item..."
            rows={2}
          />
          <Input
            label="Category"
            value={catalogForm.category}
            onChange={(e) => setCatalogForm({ ...catalogForm, category: e.target.value })}
            placeholder="e.g., Technology"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Estimated Price"
              type="number"
              value={catalogForm.estimatedPrice}
              onChange={(e) =>
                setCatalogForm({
                  ...catalogForm,
                  estimatedPrice: parseFloat(e.target.value) || 0,
                })
              }
              min={0}
            />
            <Select
              label="Currency"
              value={catalogForm.currency}
              onChange={(e) => setCatalogForm({ ...catalogForm, currency: e.target.value })}
              options={[
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'GBP', label: 'GBP (£)' },
                { value: 'CAD', label: 'CAD (C$)' },
              ]}
            />
          </div>
          <Checkbox
            label="Auto-Approve"
            description="Automatically approve requests for this item"
            checked={catalogForm.autoApprove}
            onChange={() =>
              setCatalogForm({ ...catalogForm, autoApprove: !catalogForm.autoApprove })
            }
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsCatalogModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveCatalogItem}>
            <Save className="w-4 h-4 mr-1" />
            {editingCatalog ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmations */}
      <DeleteConfirmModal
        isOpen={!!deleteRoutingTarget}
        onClose={() => setDeleteRoutingTarget(null)}
        onConfirm={handleDeleteRoutingRule}
        title="Delete Routing Rule"
        message={`Are you sure you want to delete "${deleteRoutingTarget?.name}"?`}
      />
      <DeleteConfirmModal
        isOpen={!!deleteStageTarget}
        onClose={() => setDeleteStageTarget(null)}
        onConfirm={handleDeleteStage}
        title="Delete Approval Stage"
        message={`Are you sure you want to delete "${deleteStageTarget?.name}"?`}
      />
      <DeleteConfirmModal
        isOpen={!!deleteCatalogTarget}
        onClose={() => setDeleteCatalogTarget(null)}
        onConfirm={handleDeleteCatalogItem}
        title="Delete Catalog Item"
        message={`Are you sure you want to delete "${deleteCatalogTarget?.name}"?`}
      />
    </div>
  );
}

// ==========================================
// Redliner Config Panel (Enhanced)
// ==========================================
function RedlinerConfigPanel() {
  const {
    config,
    setAggressiveness,
    toggleFocusArea,
    setRiskTolerance,
    addClause,
    updateClause,
    deleteClause,
  } = useRedlinerStore();
  const toast = useToast();
  const [isClauseModalOpen, setIsClauseModalOpen] = useState(false);
  const [editingClause, setEditingClause] = useState<{
    id: string;
    name: string;
    category: string;
    content: string;
  } | null>(null);
  const [clauseForm, setClauseForm] = useState({
    name: '',
    category: 'Payment',
    content: '',
  });
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const aggressivenessValue =
    config.aggressiveness === 'conservative'
      ? 0
      : config.aggressiveness === 'moderate'
      ? 50
      : 100;

  const handleSaveClause = () => {
    if (!clauseForm.name.trim() || !clauseForm.content.trim()) {
      toast.error('Name and content are required');
      return;
    }

    if (editingClause) {
      updateClause(editingClause.id, clauseForm);
      toast.success('Clause rule updated');
    } else {
      addClause(clauseForm);
      toast.success('Clause rule added');
    }
    setIsClauseModalOpen(false);
    setEditingClause(null);
    setClauseForm({ name: '', category: 'Payment', content: '' });
  };

  const handleDeleteClause = () => {
    if (deleteTarget) {
      deleteClause(deleteTarget.id);
      toast.success('Clause rule deleted');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Aggressiveness Slider */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <Slider
          label="Review Aggressiveness"
          value={aggressivenessValue}
          min={0}
          max={100}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            setAggressiveness(
              val < 33 ? 'conservative' : val < 66 ? 'moderate' : 'aggressive'
            );
          }}
          labels={{ min: 'Conservative', max: 'Aggressive' }}
          valueFormatter={(v) =>
            v < 33 ? 'Conservative' : v < 66 ? 'Moderate' : 'Aggressive'
          }
        />
        <p className="text-xs text-gray-500 mt-2">
          {config.aggressiveness === 'conservative' &&
            'Flag only high-risk issues, prefer minimal changes'}
          {config.aggressiveness === 'moderate' &&
            'Balanced approach - flag medium and high-risk issues'}
          {config.aggressiveness === 'aggressive' &&
            'Flag all potential issues, suggest protective language'}
        </p>
      </div>

      {/* Focus Areas */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3">Focus Areas</h4>
        <p className="text-sm text-gray-500 mb-4">
          Select which contract areas to prioritize during review
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(config.focusAreas).map(([key, enabled]) => (
            <div
              key={key}
              className={`p-3 rounded-lg border cursor-pointer transition-all ${
                enabled
                  ? 'border-kpmg-blue bg-kpmg-blue/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => toggleFocusArea(key as keyof typeof config.focusAreas)}
            >
              <Checkbox
                label={key
                  .replace(/([A-Z])/g, ' $1')
                  .replace(/^./, (s) => s.toUpperCase())}
                checked={enabled}
                onChange={() => {}}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Risk Tolerance */}
      <div>
        <Select
          label="Risk Tolerance"
          value={config.riskTolerance}
          onChange={(e) => setRiskTolerance(e.target.value as 'low' | 'medium' | 'high')}
          options={[
            { value: 'low', label: 'Low - Flag all potential risks' },
            { value: 'medium', label: 'Medium - Balanced risk flagging' },
            { value: 'high', label: 'High - Only critical risks' },
          ]}
        />
      </div>

      {/* Clause Library */}
      <div className="border-t border-gray-200 pt-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900">
              Clause Library ({config.clauseLibrary.length} rules)
            </h4>
            <p className="text-sm text-gray-500">
              Custom rules for flagging contract clauses
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setEditingClause(null);
              setClauseForm({ name: '', category: 'Payment', content: '' });
              setIsClauseModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Rule
          </Button>
        </div>

        {config.clauseLibrary.length === 0 ? (
          <EmptyState
            icon={<FileEdit className="w-6 h-6 text-gray-400" />}
            title="No clause rules"
            description="Add rules to flag specific contract clauses during review."
          />
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {config.clauseLibrary.map((clause) => (
              <div key={clause.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">{clause.name}</p>
                    <Badge variant="outline" size="sm" className="mt-1">
                      {clause.category}
                    </Badge>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {clause.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingClause(clause);
                        setClauseForm({
                          name: clause.name,
                          category: clause.category,
                          content: clause.content,
                        });
                        setIsClauseModalOpen(true);
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget({ id: clause.id, name: clause.name })}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clause Modal */}
      <Modal
        isOpen={isClauseModalOpen}
        onClose={() => setIsClauseModalOpen(false)}
        title={editingClause ? 'Edit Clause Rule' : 'Add Clause Rule'}
      >
        <div className="space-y-4">
          <Input
            label="Rule Name"
            value={clauseForm.name}
            onChange={(e) => setClauseForm({ ...clauseForm, name: e.target.value })}
            placeholder="e.g., Maximum Payment Terms"
            required
          />
          <Select
            label="Category"
            value={clauseForm.category}
            onChange={(e) => setClauseForm({ ...clauseForm, category: e.target.value })}
            options={[
              { value: 'Payment', label: 'Payment' },
              { value: 'Liability', label: 'Liability' },
              { value: 'Termination', label: 'Termination' },
              { value: 'IP', label: 'Intellectual Property' },
              { value: 'Confidentiality', label: 'Confidentiality' },
              { value: 'Indemnification', label: 'Indemnification' },
              { value: 'Insurance', label: 'Insurance' },
              { value: 'Other', label: 'Other' },
            ]}
          />
          <Textarea
            label="Rule Description"
            value={clauseForm.content}
            onChange={(e) => setClauseForm({ ...clauseForm, content: e.target.value })}
            placeholder="Describe what this rule checks for and what should be flagged..."
            rows={4}
            required
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsClauseModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveClause}>
            <Save className="w-4 h-4 mr-1" />
            {editingClause ? 'Update' : 'Add'} Rule
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteClause}
        title="Delete Clause Rule"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
      />
    </div>
  );
}

// ==========================================
// RFP Config Panel (Full CRUD)
// ==========================================
function RfpConfigPanel() {
  const {
    config,
    addSectionTemplate,
    updateSectionTemplate,
    deleteSectionTemplate,
    reorderSectionTemplates,
    addEvaluationPreset,
    updateEvaluationPreset,
    deleteEvaluationPreset,
  } = useRfpStore();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('sections');

  // Section Templates
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<RfpSectionTemplate | null>(null);
  const [sectionForm, setSectionForm] = useState({
    name: '',
    content: '',
    order: 1,
    required: true,
  });
  const [deleteSectionTarget, setDeleteSectionTarget] =
    useState<RfpSectionTemplate | null>(null);

  // Evaluation Presets
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<EvaluationPreset | null>(null);
  const [presetForm, setPresetForm] = useState<{
    name: string;
    criteria: { name: string; weight: number; description: string }[];
  }>({
    name: '',
    criteria: [{ name: '', weight: 20, description: '' }],
  });
  const [deletePresetTarget, setDeletePresetTarget] = useState<EvaluationPreset | null>(null);

  // Section Template handlers
  const handleSaveSection = () => {
    if (!sectionForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (editingSection) {
      updateSectionTemplate(editingSection.id, sectionForm);
      toast.success('Section template updated');
    } else {
      addSectionTemplate(sectionForm);
      toast.success('Section template added');
    }
    setIsSectionModalOpen(false);
    setEditingSection(null);
    setSectionForm({ name: '', content: '', order: config.sectionTemplates.length + 1, required: true });
  };

  const handleDeleteSection = () => {
    if (deleteSectionTarget) {
      deleteSectionTemplate(deleteSectionTarget.id);
      toast.success('Section template deleted');
      setDeleteSectionTarget(null);
    }
  };

  const moveSectionTemplate = (index: number, direction: 'up' | 'down') => {
    const templates = [...config.sectionTemplates].sort((a, b) => a.order - b.order);
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= templates.length) return;

    // Swap orders
    const temp = templates[index].order;
    templates[index] = { ...templates[index], order: templates[newIndex].order };
    templates[newIndex] = { ...templates[newIndex], order: temp };

    reorderSectionTemplates(templates);
  };

  // Evaluation Preset handlers
  const handleSavePreset = () => {
    if (!presetForm.name.trim()) {
      toast.error('Name is required');
      return;
    }
    const validCriteria = presetForm.criteria.filter((c) => c.name.trim());
    if (validCriteria.length === 0) {
      toast.error('At least one criterion is required');
      return;
    }
    const totalWeight = validCriteria.reduce((sum, c) => sum + c.weight, 0);
    if (totalWeight !== 100) {
      toast.warning(`Weights should total 100% (currently ${totalWeight}%)`);
    }

    if (editingPreset) {
      updateEvaluationPreset(editingPreset.id, {
        name: presetForm.name,
        criteria: validCriteria,
      });
      toast.success('Evaluation preset updated');
    } else {
      addEvaluationPreset({
        name: presetForm.name,
        criteria: validCriteria,
      });
      toast.success('Evaluation preset added');
    }
    setIsPresetModalOpen(false);
    setEditingPreset(null);
    setPresetForm({ name: '', criteria: [{ name: '', weight: 20, description: '' }] });
  };

  const handleDeletePreset = () => {
    if (deletePresetTarget) {
      deleteEvaluationPreset(deletePresetTarget.id);
      toast.success('Evaluation preset deleted');
      setDeletePresetTarget(null);
    }
  };

  const addCriterion = () => {
    setPresetForm({
      ...presetForm,
      criteria: [...presetForm.criteria, { name: '', weight: 10, description: '' }],
    });
  };

  const removeCriterion = (index: number) => {
    setPresetForm({
      ...presetForm,
      criteria: presetForm.criteria.filter((_, i) => i !== index),
    });
  };

  const updateCriterion = (
    index: number,
    field: 'name' | 'weight' | 'description',
    value: string | number
  ) => {
    const updated = [...presetForm.criteria];
    updated[index] = { ...updated[index], [field]: value };
    setPresetForm({ ...presetForm, criteria: updated });
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onChange={setActiveTab} defaultValue="sections">
        <TabsList>
          <TabsTrigger value="sections">
            Section Templates ({config.sectionTemplates.length})
          </TabsTrigger>
          <TabsTrigger value="presets">
            Evaluation Presets ({config.evaluationPresets.length})
          </TabsTrigger>
        </TabsList>

        {/* Section Templates Tab */}
        <TabsContent value="sections">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Template sections for RFP documents
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setEditingSection(null);
                  setSectionForm({
                    name: '',
                    content: '',
                    order: config.sectionTemplates.length + 1,
                    required: true,
                  });
                  setIsSectionModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Section
              </Button>
            </div>

            {config.sectionTemplates.length === 0 ? (
              <EmptyState
                icon={<FileText className="w-6 h-6 text-gray-400" />}
                title="No section templates"
                description="Add RFP section templates to standardize your RFP documents."
              />
            ) : (
              <div className="space-y-2">
                {config.sectionTemplates
                  .sort((a, b) => a.order - b.order)
                  .map((section, index) => (
                    <div
                      key={section.id}
                      className="p-4 bg-gray-50 rounded-lg flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-1 h-auto"
                            onClick={() => moveSectionTemplate(index, 'up')}
                            disabled={index === 0}
                          >
                            <ChevronUp className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-1 h-auto"
                            onClick={() => moveSectionTemplate(index, 'down')}
                            disabled={index === config.sectionTemplates.length - 1}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{section.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {section.required && (
                              <Badge variant="default" size="sm">
                                Required
                              </Badge>
                            )}
                            <span className="text-xs text-gray-500">
                              {section.content.length} characters
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingSection(section);
                            setSectionForm({
                              name: section.name,
                              content: section.content,
                              order: section.order,
                              required: section.required,
                            });
                            setIsSectionModalOpen(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteSectionTarget(section)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Evaluation Presets Tab */}
        <TabsContent value="presets">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Evaluation criteria presets for scoring RFP responses
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setEditingPreset(null);
                  setPresetForm({
                    name: '',
                    criteria: [{ name: '', weight: 20, description: '' }],
                  });
                  setIsPresetModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Preset
              </Button>
            </div>

            {config.evaluationPresets.length === 0 ? (
              <EmptyState
                icon={<ClipboardCheck className="w-6 h-6 text-gray-400" />}
                title="No evaluation presets"
                description="Add evaluation presets to standardize RFP scoring criteria."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.evaluationPresets.map((preset) => (
                  <div key={preset.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-medium text-gray-900">{preset.name}</h4>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingPreset(preset);
                            setPresetForm({
                              name: preset.name,
                              criteria: preset.criteria,
                            });
                            setIsPresetModalOpen(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletePresetTarget(preset)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {preset.criteria.map((criterion, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{criterion.name}</span>
                          <span className="font-medium text-gray-900">
                            {criterion.weight}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Section Template Modal */}
      <Modal
        isOpen={isSectionModalOpen}
        onClose={() => setIsSectionModalOpen(false)}
        title={editingSection ? 'Edit Section Template' : 'Add Section Template'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Section Name"
            value={sectionForm.name}
            onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
            placeholder="e.g., Introduction & Background"
            required
          />
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Input
                label="Order"
                type="number"
                value={sectionForm.order}
                onChange={(e) =>
                  setSectionForm({ ...sectionForm, order: parseInt(e.target.value) || 1 })
                }
                min={1}
              />
            </div>
            <Checkbox
              label="Required Section"
              checked={sectionForm.required}
              onChange={() =>
                setSectionForm({ ...sectionForm, required: !sectionForm.required })
              }
            />
          </div>
          <Textarea
            label="Template Content"
            value={sectionForm.content}
            onChange={(e) => setSectionForm({ ...sectionForm, content: e.target.value })}
            placeholder="Enter the section template content..."
            rows={10}
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsSectionModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveSection}>
            <Save className="w-4 h-4 mr-1" />
            {editingSection ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Evaluation Preset Modal */}
      <Modal
        isOpen={isPresetModalOpen}
        onClose={() => setIsPresetModalOpen(false)}
        title={editingPreset ? 'Edit Evaluation Preset' : 'Add Evaluation Preset'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Preset Name"
            value={presetForm.name}
            onChange={(e) => setPresetForm({ ...presetForm, name: e.target.value })}
            placeholder="e.g., Standard Evaluation"
            required
          />

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-gray-700">
                Evaluation Criteria
              </label>
              <span className="text-xs text-gray-500">
                Total: {presetForm.criteria.reduce((sum, c) => sum + c.weight, 0)}%
              </span>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {presetForm.criteria.map((criterion, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 rounded-lg space-y-3"
                >
                  <div className="flex gap-3">
                    <Input
                      label="Criterion Name"
                      value={criterion.name}
                      onChange={(e) => updateCriterion(index, 'name', e.target.value)}
                      placeholder="e.g., Technical Capability"
                      className="flex-1"
                    />
                    <div className="w-24">
                      <Input
                        label="Weight %"
                        type="number"
                        value={criterion.weight}
                        onChange={(e) =>
                          updateCriterion(index, 'weight', parseInt(e.target.value) || 0)
                        }
                        min={0}
                        max={100}
                      />
                    </div>
                    {presetForm.criteria.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-6"
                        onClick={() => removeCriterion(index)}
                      >
                        <X className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                  <Input
                    label="Description"
                    value={criterion.description}
                    onChange={(e) => updateCriterion(index, 'description', e.target.value)}
                    placeholder="Describe how this criterion is evaluated..."
                  />
                </div>
              ))}
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              onClick={addCriterion}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Criterion
            </Button>
          </div>
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsPresetModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSavePreset}>
            <Save className="w-4 h-4 mr-1" />
            {editingPreset ? 'Update' : 'Add'}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmations */}
      <DeleteConfirmModal
        isOpen={!!deleteSectionTarget}
        onClose={() => setDeleteSectionTarget(null)}
        onConfirm={handleDeleteSection}
        title="Delete Section Template"
        message={`Are you sure you want to delete "${deleteSectionTarget?.name}"?`}
      />
      <DeleteConfirmModal
        isOpen={!!deletePresetTarget}
        onClose={() => setDeletePresetTarget(null)}
        onConfirm={handleDeletePreset}
        title="Delete Evaluation Preset"
        message={`Are you sure you want to delete "${deletePresetTarget?.name}"?`}
      />
    </div>
  );
}

// ==========================================
// Obligations Config Panel (Enhanced)
// ==========================================
function ObligationsConfigPanel() {
  const {
    config,
    setAlertThresholds,
    setReminderSchedule,
    addDefaultOwner,
    removeDefaultOwner,
  } = useObligationsStore();
  const { referenceData } = useGlobalStore();
  const toast = useToast();
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);
  const [ownerForm, setOwnerForm] = useState({
    categoryId: '',
    ownerName: '',
    ownerEmail: '',
  });
  const [deleteOwnerTarget, setDeleteOwnerTarget] = useState<{
    categoryId: string;
    ownerName: string;
  } | null>(null);

  const handleSaveOwner = () => {
    if (!ownerForm.categoryId || !ownerForm.ownerName.trim() || !ownerForm.ownerEmail.trim()) {
      toast.error('All fields are required');
      return;
    }
    // Check for duplicate
    if (config.defaultOwners.some((o) => o.categoryId === ownerForm.categoryId)) {
      toast.error('An owner is already assigned to this category');
      return;
    }
    addDefaultOwner(ownerForm);
    toast.success('Default owner added');
    setIsOwnerModalOpen(false);
    setOwnerForm({ categoryId: '', ownerName: '', ownerEmail: '' });
  };

  const handleDeleteOwner = () => {
    if (deleteOwnerTarget) {
      removeDefaultOwner(deleteOwnerTarget.categoryId);
      toast.success('Default owner removed');
      setDeleteOwnerTarget(null);
    }
  };

  const getCategoryName = (categoryId: string) => {
    return referenceData.categories.find((c) => c.id === categoryId)?.name || categoryId;
  };

  return (
    <div className="space-y-8">
      {/* Alert Thresholds */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-1">Alert Thresholds</h4>
        <p className="text-sm text-gray-500 mb-4">
          Set when alerts are triggered based on days before due date
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <Input
              label="Critical (days)"
              type="number"
              value={config.alertThresholds.critical}
              onChange={(e) =>
                setAlertThresholds({
                  ...config.alertThresholds,
                  critical: parseInt(e.target.value) || 0,
                })
              }
              min={0}
            />
            <p className="text-xs text-red-600 mt-2">
              Urgent attention required
            </p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
            <Input
              label="Warning (days)"
              type="number"
              value={config.alertThresholds.warning}
              onChange={(e) =>
                setAlertThresholds({
                  ...config.alertThresholds,
                  warning: parseInt(e.target.value) || 0,
                })
              }
              min={0}
            />
            <p className="text-xs text-amber-600 mt-2">
              Action should be taken soon
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <Input
              label="Notice (days)"
              type="number"
              value={config.alertThresholds.notice}
              onChange={(e) =>
                setAlertThresholds({
                  ...config.alertThresholds,
                  notice: parseInt(e.target.value) || 0,
                })
              }
              min={0}
            />
            <p className="text-xs text-blue-600 mt-2">
              Awareness notification
            </p>
          </div>
        </div>
      </div>

      {/* Reminder Schedule */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-1">Reminder Schedule</h4>
        <p className="text-sm text-gray-500 mb-4">
          Configure automatic reminder notifications
        </p>
        <div className="p-4 bg-gray-50 rounded-lg space-y-4">
          <Checkbox
            label="Enable Automatic Reminders"
            description="Send periodic reminder notifications for upcoming obligations"
            checked={config.reminderSchedule.enabled}
            onChange={() =>
              setReminderSchedule({
                ...config.reminderSchedule,
                enabled: !config.reminderSchedule.enabled,
              })
            }
          />
          {config.reminderSchedule.enabled && (
            <Select
              label="Frequency"
              value={config.reminderSchedule.frequency}
              onChange={(e) =>
                setReminderSchedule({
                  ...config.reminderSchedule,
                  frequency: e.target.value as 'daily' | 'weekly' | 'biweekly',
                })
              }
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
                { value: 'biweekly', label: 'Bi-weekly' },
              ]}
            />
          )}
        </div>
      </div>

      {/* Default Owners */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-sm font-medium text-gray-900">Default Owners</h4>
            <p className="text-sm text-gray-500">
              Assign default owners by obligation category
            </p>
          </div>
          <Button size="sm" onClick={() => setIsOwnerModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Add Owner
          </Button>
        </div>

        {config.defaultOwners.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6 text-gray-400" />}
            title="No default owners"
            description="Assign default owners to automatically assign obligations by category."
          />
        ) : (
          <div className="space-y-2">
            {config.defaultOwners.map((owner) => (
              <div
                key={owner.categoryId}
                className="p-3 bg-gray-50 rounded-lg flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <Badge variant="default">{getCategoryName(owner.categoryId)}</Badge>
                  <div>
                    <p className="font-medium text-gray-900">{owner.ownerName}</p>
                    <p className="text-xs text-gray-500">{owner.ownerEmail}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setDeleteOwnerTarget({
                      categoryId: owner.categoryId,
                      ownerName: owner.ownerName,
                    })
                  }
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Owner Modal */}
      <Modal
        isOpen={isOwnerModalOpen}
        onClose={() => setIsOwnerModalOpen(false)}
        title="Add Default Owner"
      >
        <div className="space-y-4">
          <Select
            label="Category"
            value={ownerForm.categoryId}
            onChange={(e) => setOwnerForm({ ...ownerForm, categoryId: e.target.value })}
            options={[
              { value: '', label: 'Select a category...' },
              ...referenceData.categories
                .filter(
                  (c) => !config.defaultOwners.some((o) => o.categoryId === c.id)
                )
                .map((c) => ({ value: c.id, label: c.name })),
            ]}
            required
          />
          <Input
            label="Owner Name"
            value={ownerForm.ownerName}
            onChange={(e) => setOwnerForm({ ...ownerForm, ownerName: e.target.value })}
            placeholder="e.g., John Smith"
            required
          />
          <Input
            label="Owner Email"
            type="email"
            value={ownerForm.ownerEmail}
            onChange={(e) => setOwnerForm({ ...ownerForm, ownerEmail: e.target.value })}
            placeholder="e.g., john.smith@company.com"
            required
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsOwnerModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveOwner}>
            <Save className="w-4 h-4 mr-1" />
            Add Owner
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deleteOwnerTarget}
        onClose={() => setDeleteOwnerTarget(null)}
        onConfirm={handleDeleteOwner}
        title="Remove Default Owner"
        message={`Are you sure you want to remove "${deleteOwnerTarget?.ownerName}" as the default owner?`}
      />
    </div>
  );
}
