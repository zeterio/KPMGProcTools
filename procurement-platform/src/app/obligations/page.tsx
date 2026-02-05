'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardCheck,
  Upload,
  Calendar,
  List,
  AlertTriangle,
  Clock,
  CheckCircle,
  Bell,
  Search,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  DollarSign,
  Package,
  Shield,
  FileText,
  CalendarClock,
  Gauge,
  Eye,
  Plus,
  LayoutGrid,
  Layers,
  Table2,
  TrendingUp,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Users,
  Building2,
  ExternalLink,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import {
  Card,
  Button,
  Input,
  Select,
  Badge,
  StatusBadge,
  Textarea,
  useToast,
  Modal,
} from '@/components/ui';
import { LoadingOverlay } from '@/components/ui/Spinner';
import { useObligationsStore } from '@/store';
import { callAI, AIError } from '@/lib/ai/useChat';
import { Obligation, ObligationType } from '@/types';
import { registerAction, ActionResult } from '@/lib/actions';
import {
  formatDate,
  getDaysUntilDue,
  getDueDateStatus,
  formatRelativeDate,
  getTimeframeBucket,
  isValidDate,
  formatCurrency,
  staggerContainer,
  staggerItem,
} from '@/lib/design-system';
import { cn, readFileAsText } from '@/lib/utils';

// ==========================================
// Obligation Type Configuration
// ==========================================

const OBLIGATION_TYPES: Record<ObligationType, { label: string; icon: typeof DollarSign; color: string; bgColor: string; borderColor: string }> = {
  payment: { label: 'Payment', icon: DollarSign, color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200' },
  delivery: { label: 'Delivery', icon: Package, color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  compliance: { label: 'Compliance', icon: Shield, color: 'text-purple-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-200' },
  reporting: { label: 'Reporting', icon: FileText, color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200' },
  renewal: { label: 'Renewal', icon: CalendarClock, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
  sla: { label: 'SLA', icon: Gauge, color: 'text-cyan-600', bgColor: 'bg-cyan-50', borderColor: 'border-cyan-200' },
};

const STATUS_COLORS = {
  overdue: { border: 'border-l-red-500', bg: 'bg-red-50', dot: 'bg-red-500', text: 'text-red-600' },
  'at-risk': { border: 'border-l-amber-500', bg: 'bg-amber-50', dot: 'bg-amber-500', text: 'text-amber-600' },
  pending: { border: 'border-l-slate-400', bg: 'bg-white', dot: 'bg-slate-400', text: 'text-slate-600' },
  'in-progress': { border: 'border-l-blue-500', bg: 'bg-blue-50', dot: 'bg-blue-500', text: 'text-blue-600' },
  completed: { border: 'border-l-green-500', bg: 'bg-green-50', dot: 'bg-green-500', text: 'text-green-600' },
};

const TIMEFRAME_CONFIG = {
  overdue: { label: 'Overdue', color: 'bg-red-500', textColor: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
  today: { label: 'Today', color: 'bg-amber-500', textColor: 'text-amber-700', bgColor: 'bg-amber-50', borderColor: 'border-amber-200' },
  thisWeek: { label: 'This Week', color: 'bg-blue-500', textColor: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  thisMonth: { label: 'This Month', color: 'bg-slate-400', textColor: 'text-slate-700', bgColor: 'bg-slate-50', borderColor: 'border-slate-200' },
  later: { label: 'Later', color: 'bg-gray-300', textColor: 'text-gray-600', bgColor: 'bg-gray-50', borderColor: 'border-gray-200' },
  noDueDate: { label: 'No Due Date', color: 'bg-gray-200', textColor: 'text-gray-500', bgColor: 'bg-gray-50', borderColor: 'border-gray-200' },
};

type ViewMode = 'supplier' | 'board' | 'category' | 'table' | 'calendar';

// ==========================================
// Main Page Component
// ==========================================

export default function ObligationsPage() {
  const [view, setView] = useState<ViewMode>('supplier');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedObligation, setSelectedObligation] = useState<Obligation | null>(null);
  const [showExtractModal, setShowExtractModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const toast = useToast();

  const {
    obligations,
    addObligations,
    markComplete,
    markInProgress,
    sendReminder,
    updateObligationStatuses,
  } = useObligationsStore();

  useEffect(() => {
    updateObligationStatuses();
  }, [updateObligationStatuses]);

  // Register actions for Commander
  useEffect(() => {
    const cleanups = [
      // Mark obligation complete
      registerAction('markObligationComplete', async (payload): Promise<ActionResult> => {
        try {
          const { id } = payload as { id: string };
          if (!id) {
            return { success: false, message: 'No obligation ID provided' };
          }
          
          const obligation = obligations.find(o => o.id === id);
          if (!obligation) {
            return { success: false, message: `Obligation ${id} not found` };
          }
          
          markComplete(id);
          toast.success(`Marked "${obligation.title}" as complete`);
          
          return {
            success: true,
            message: `Marked obligation "${obligation.title}" as complete`,
          };
        } catch (error) {
          return {
            success: false,
            message: error instanceof Error ? error.message : 'Failed to mark complete',
          };
        }
      }),

      // Mark obligation in progress
      registerAction('markObligationInProgress', async (payload): Promise<ActionResult> => {
        try {
          const { id } = payload as { id: string };
          if (!id) {
            return { success: false, message: 'No obligation ID provided' };
          }
          
          const obligation = obligations.find(o => o.id === id);
          if (!obligation) {
            return { success: false, message: `Obligation ${id} not found` };
          }
          
          markInProgress(id);
          toast.success(`Marked "${obligation.title}" as in progress`);
          
          return {
            success: true,
            message: `Marked obligation "${obligation.title}" as in progress`,
          };
        } catch (error) {
          return {
            success: false,
            message: error instanceof Error ? error.message : 'Failed to update status',
          };
        }
      }),

      // Send reminder
      registerAction('sendObligationReminder', async (payload): Promise<ActionResult> => {
        try {
          const { id } = payload as { id: string };
          if (!id) {
            return { success: false, message: 'No obligation ID provided' };
          }
          
          const obligation = obligations.find(o => o.id === id);
          if (!obligation) {
            return { success: false, message: `Obligation ${id} not found` };
          }
          
          sendReminder(id);
          toast.success(`Reminder sent for "${obligation.title}"`);
          
          return {
            success: true,
            message: `Sent reminder for obligation "${obligation.title}"`,
          };
        } catch (error) {
          return {
            success: false,
            message: error instanceof Error ? error.message : 'Failed to send reminder',
          };
        }
      }),

      // Open obligation detail
      registerAction('openObligationDetail', async (payload): Promise<ActionResult> => {
        try {
          const { id } = payload as { id: string };
          if (!id) {
            return { success: false, message: 'No obligation ID provided' };
          }
          
          const obligation = obligations.find(o => o.id === id);
          if (!obligation) {
            return { success: false, message: `Obligation ${id} not found` };
          }
          
          setSelectedObligation(obligation);
          
          return {
            success: true,
            message: `Opened details for "${obligation.title}"`,
          };
        } catch (error) {
          return {
            success: false,
            message: error instanceof Error ? error.message : 'Failed to open details',
          };
        }
      }),

      // Trigger extraction (open modal)
      registerAction('triggerExtraction', async (): Promise<ActionResult> => {
        setShowExtractModal(true);
        return {
          success: true,
          message: 'Opened obligation extraction modal',
        };
      }),
    ];

    // Cleanup on unmount
    return () => cleanups.forEach(cleanup => cleanup());
  }, [obligations, markComplete, markInProgress, sendReminder, toast]);

  // Filter obligations
  const filteredObligations = useMemo(() => {
    return obligations.filter((ob) => {
      const matchesSearch =
        searchQuery === '' ||
        ob.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ob.contractName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || ob.status === statusFilter;
      const matchesType = typeFilter === 'all' || ob.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [obligations, searchQuery, statusFilter, typeFilter]);

  // Enhanced Stats
  const stats = useMemo(() => {
    const total = obligations.length;
    const completed = obligations.filter((o) => o.status === 'completed').length;
    const overdue = obligations.filter((o) => o.status === 'overdue').length;
    const atRisk = obligations.filter((o) => o.status === 'at-risk').length;
    const pending = obligations.filter((o) => o.status === 'pending' || o.status === 'in-progress').length;
    
    // Due this week
    const dueSoon = obligations.filter((o) => {
      if (o.status === 'completed') return false;
      const days = getDaysUntilDue(o.dueDate);
      return days !== null && days >= 0 && days <= 7;
    }).length;
    
    // Value at risk (overdue + at-risk with amounts)
    const valueAtRisk = obligations
      .filter((o) => o.status === 'overdue' || o.status === 'at-risk')
      .reduce((sum, o) => sum + (o.amount || 0), 0);
    
    // Compliance rate
    const complianceRate = total > 0 ? Math.round((completed / total) * 100) : 100;
    
    // Category breakdown
    const byCategory = Object.keys(OBLIGATION_TYPES).reduce((acc, type) => {
      const typeObligations = obligations.filter((o) => o.type === type);
      const typeCompleted = typeObligations.filter((o) => o.status === 'completed').length;
      acc[type as ObligationType] = {
        total: typeObligations.length,
        completed: typeCompleted,
        pending: typeObligations.length - typeCompleted,
        value: typeObligations.reduce((sum, o) => sum + (o.amount || 0), 0),
      };
      return acc;
    }, {} as Record<ObligationType, { total: number; completed: number; pending: number; value: number }>);
    
    return { total, completed, overdue, atRisk, pending, dueSoon, valueAtRisk, complianceRate, byCategory };
  }, [obligations]);

  const handleStatClick = (status: string) => {
    if (status === 'dueSoon') {
      setStatusFilter('all');
    } else if (status === 'atRisk') {
      setStatusFilter('at-risk');
    } else {
      setStatusFilter(status);
    }
  };

  return (
    <Shell>
      <PageHeader
        title="Obligations"
        description="Track and manage contract obligations"
        icon={<ClipboardCheck className="w-6 h-6" />}
        actions={
          <Button onClick={() => setShowExtractModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Extract New
          </Button>
        }
      />

      {/* Enhanced Stats Dashboard */}
      <EnhancedStatsDashboard
        stats={stats}
        statusFilter={statusFilter}
        onStatClick={handleStatClick}
      />

      {/* View Toggle & Filters */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4 mb-6">
        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
          <ViewToggleButton
            active={view === 'supplier'}
            onClick={() => setView('supplier')}
            icon={Building2}
            label="Supplier"
          />
          <ViewToggleButton
            active={view === 'board'}
            onClick={() => setView('board')}
            icon={LayoutGrid}
            label="Timeline"
          />
          <ViewToggleButton
            active={view === 'category'}
            onClick={() => setView('category')}
            icon={Layers}
            label="Category"
          />
          <ViewToggleButton
            active={view === 'table'}
            onClick={() => setView('table')}
            icon={Table2}
            label="Table"
          />
          <ViewToggleButton
            active={view === 'calendar'}
            onClick={() => setView('calendar')}
            icon={Calendar}
            label="Calendar"
          />
        </div>

        {/* Filters */}
        <div className="flex-1 flex items-center gap-3 w-full lg:w-auto">
          <div className="flex-1 max-w-xs">
            <Input
              placeholder="Search obligations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Types' },
              ...Object.entries(OBLIGATION_TYPES).map(([value, { label }]) => ({ value, label })),
            ]}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'overdue', label: 'Overdue' },
              { value: 'at-risk', label: 'At Risk' },
              { value: 'pending', label: 'Pending' },
              { value: 'in-progress', label: 'In Progress' },
              { value: 'completed', label: 'Completed' },
            ]}
          />
        </div>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {view === 'supplier' && (
          <motion.div
            key="supplier"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <SupplierView
              obligations={filteredObligations}
              onSelect={setSelectedObligation}
              onComplete={markComplete}
              onRemind={sendReminder}
            />
          </motion.div>
        )}
        {view === 'board' && (
          <motion.div
            key="board"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <BoardView
              obligations={filteredObligations}
              onSelect={setSelectedObligation}
              onComplete={markComplete}
              onRemind={sendReminder}
            />
          </motion.div>
        )}
        {view === 'category' && (
          <motion.div
            key="category"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <CategoryView
              obligations={filteredObligations}
              stats={stats}
              onSelect={setSelectedObligation}
              onComplete={markComplete}
              onRemind={sendReminder}
            />
          </motion.div>
        )}
        {view === 'table' && (
          <motion.div
            key="table"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <TableView
              obligations={filteredObligations}
              onSelect={setSelectedObligation}
              onComplete={markComplete}
              onRemind={sendReminder}
            />
          </motion.div>
        )}
        {view === 'calendar' && (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <CalendarView
              obligations={filteredObligations}
              currentMonth={currentMonth}
              onMonthChange={setCurrentMonth}
              onSelectObligation={setSelectedObligation}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Slide-Over */}
      <ObligationDetail
        obligation={selectedObligation}
        onClose={() => setSelectedObligation(null)}
        onComplete={markComplete}
        onMarkInProgress={markInProgress}
        onRemind={sendReminder}
      />

      {/* Extract Modal */}
      <ExtractModal
        isOpen={showExtractModal}
        onClose={() => setShowExtractModal(false)}
        onExtracted={(extracted) => {
          addObligations(extracted);
          toast.success(`Added ${extracted.length} obligations`);
          setShowExtractModal(false);
        }}
      />
    </Shell>
  );
}

// ==========================================
// View Toggle Button
// ==========================================

function ViewToggleButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof LayoutGrid;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
        active
          ? 'bg-white shadow-sm text-gray-900'
          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

// ==========================================
// Enhanced Stats Dashboard
// ==========================================

function EnhancedStatsDashboard({
  stats,
  statusFilter,
  onStatClick,
}: {
  stats: {
    total: number;
    completed: number;
    overdue: number;
    atRisk: number;
    pending: number;
    dueSoon: number;
    valueAtRisk: number;
    complianceRate: number;
    byCategory: Record<ObligationType, { total: number; completed: number; pending: number; value: number }>;
  };
  statusFilter: string;
  onStatClick: (status: string) => void;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="mb-6"
    >
      {/* Primary Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
        {/* Compliance Rate - Large */}
        <motion.div variants={staggerItem} className="col-span-2 lg:col-span-1">
          <Card variant="elevated" padding="md" className="h-full">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="none"
                    className="text-gray-100"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={`${stats.complianceRate * 1.76} 176`}
                    className={stats.complianceRate >= 80 ? 'text-green-500' : stats.complianceRate >= 50 ? 'text-amber-500' : 'text-red-500'}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900">{stats.complianceRate}%</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Compliance Rate</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-green-600">{stats.completed} completed</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Overdue */}
        <motion.div variants={staggerItem}>
          <button
            onClick={() => onStatClick('overdue')}
            className={cn(
              'w-full p-4 rounded-xl bg-white border transition-all text-left',
              statusFilter === 'overdue' ? 'ring-2 ring-red-200 border-red-200' : 'border-gray-200 hover:border-red-200'
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.overdue}</p>
                <p className="text-sm text-gray-500">Overdue</p>
              </div>
            </div>
          </button>
        </motion.div>

        {/* At Risk */}
        <motion.div variants={staggerItem}>
          <button
            onClick={() => onStatClick('atRisk')}
            className={cn(
              'w-full p-4 rounded-xl bg-white border transition-all text-left',
              statusFilter === 'at-risk' ? 'ring-2 ring-amber-200 border-amber-200' : 'border-gray-200 hover:border-amber-200'
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.atRisk}</p>
                <p className="text-sm text-gray-500">At Risk</p>
              </div>
            </div>
          </button>
        </motion.div>

        {/* Due This Week */}
        <motion.div variants={staggerItem}>
          <button
            onClick={() => onStatClick('dueSoon')}
            className={cn(
              'w-full p-4 rounded-xl bg-white border transition-all text-left',
              'border-gray-200 hover:border-blue-200'
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.dueSoon}</p>
                <p className="text-sm text-gray-500">Due This Week</p>
              </div>
            </div>
          </button>
        </motion.div>

        {/* Value at Risk */}
        <motion.div variants={staggerItem}>
          <Card variant="elevated" padding="md" className="h-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900">
                  {stats.valueAtRisk > 0 ? formatCurrency(stats.valueAtRisk) : '$0'}
                </p>
                <p className="text-sm text-gray-500">Value at Risk</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Category Progress Bars */}
      <Card variant="outlined" padding="md">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-700">Progress by Category</h3>
          <span className="text-xs text-gray-500">{stats.total} total obligations</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {(Object.keys(OBLIGATION_TYPES) as ObligationType[]).map((type) => {
            const typeConfig = OBLIGATION_TYPES[type];
            const categoryStats = stats.byCategory[type];
            const progress = categoryStats.total > 0 ? (categoryStats.completed / categoryStats.total) * 100 : 0;
            
            return (
              <div key={type} className="space-y-1">
                <div className="flex items-center gap-2">
                  <typeConfig.icon className={cn('w-3.5 h-3.5', typeConfig.color)} />
                  <span className="text-xs font-medium text-gray-700">{typeConfig.label}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', typeConfig.bgColor.replace('bg-', 'bg-').replace('-50', '-400'))}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{categoryStats.completed}/{categoryStats.total}</span>
                  {categoryStats.pending > 0 && categoryStats.value > 0 && (
                    <span className="text-gray-400">{formatCurrency(categoryStats.value)}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </motion.div>
  );
}

// ==========================================
// Board View (Kanban by Time Period)
// ==========================================

function BoardView({
  obligations,
  onSelect,
  onComplete,
  onRemind,
}: {
  obligations: Obligation[];
  onSelect: (o: Obligation) => void;
  onComplete: (id: string) => void;
  onRemind: (id: string) => void;
}) {
  // Group obligations by timeframe
  const groupedObligations = useMemo(() => {
    const groups: Record<string, Obligation[]> = {
      overdue: [],
      today: [],
      thisWeek: [],
      thisMonth: [],
      later: [],
      noDueDate: [],
    };
    
    obligations.forEach((ob) => {
      if (ob.status === 'completed') return; // Don't show completed in board view
      const bucket = getTimeframeBucket(ob.dueDate);
      groups[bucket].push(ob);
    });
    
    // Sort each group by due date
    Object.keys(groups).forEach((key) => {
      groups[key].sort((a, b) => {
        const daysA = getDaysUntilDue(a.dueDate) ?? Infinity;
        const daysB = getDaysUntilDue(b.dueDate) ?? Infinity;
        return daysA - daysB;
      });
    });
    
    return groups;
  }, [obligations]);

  const timeframes = ['overdue', 'today', 'thisWeek', 'thisMonth', 'later'] as const;

  if (obligations.filter(o => o.status !== 'completed').length === 0) {
    return (
      <Card variant="elevated" padding="lg" className="text-center">
        <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
        <p className="text-gray-600 font-medium">All caught up!</p>
        <p className="text-sm text-gray-500 mt-1">
          No pending obligations. Great job staying on track.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {timeframes.map((timeframe) => {
        const config = TIMEFRAME_CONFIG[timeframe];
        const items = groupedObligations[timeframe];
        const totalValue = items.reduce((sum, o) => sum + (o.amount || 0), 0);
        
        return (
          <div key={timeframe} className="flex flex-col">
            {/* Column Header */}
            <div className={cn('p-3 rounded-t-xl border border-b-0', config.borderColor, config.bgColor)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn('w-2 h-2 rounded-full', config.color)} />
                  <span className={cn('font-medium text-sm', config.textColor)}>{config.label}</span>
                </div>
                <Badge variant={timeframe === 'overdue' ? 'error' : timeframe === 'today' ? 'warning' : 'default'}>
                  {items.length}
                </Badge>
              </div>
              {totalValue > 0 && (
                <p className="text-xs text-gray-500 mt-1">{formatCurrency(totalValue)}</p>
              )}
            </div>
            
            {/* Column Content */}
            <div className={cn('flex-1 p-2 rounded-b-xl border border-t-0 min-h-[200px] space-y-2', config.borderColor, 'bg-white')}>
              {items.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                  No items
                </div>
              ) : (
                items.map((obligation) => (
                  <CompactObligationCard
                    key={obligation.id}
                    obligation={obligation}
                    onSelect={() => onSelect(obligation)}
                    onComplete={() => onComplete(obligation.id)}
                    onRemind={() => onRemind(obligation.id)}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// Category View (Grouped by Type)
// ==========================================

function CategoryView({
  obligations,
  stats,
  onSelect,
  onComplete,
  onRemind,
}: {
  obligations: Obligation[];
  stats: { byCategory: Record<ObligationType, { total: number; completed: number; pending: number; value: number }> };
  onSelect: (o: Obligation) => void;
  onComplete: (id: string) => void;
  onRemind: (id: string) => void;
}) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(Object.keys(OBLIGATION_TYPES))
  );

  const toggleCategory = (type: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  // Group obligations by type
  const groupedByType = useMemo(() => {
    const groups: Record<ObligationType, Obligation[]> = {
      payment: [],
      delivery: [],
      compliance: [],
      reporting: [],
      renewal: [],
      sla: [],
    };
    
    obligations.forEach((ob) => {
      if (groups[ob.type]) {
        groups[ob.type].push(ob);
      }
    });
    
    // Sort each group: incomplete first (by due date), then completed
    Object.keys(groups).forEach((key) => {
      groups[key as ObligationType].sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        const daysA = getDaysUntilDue(a.dueDate) ?? Infinity;
        const daysB = getDaysUntilDue(b.dueDate) ?? Infinity;
        return daysA - daysB;
      });
    });
    
    return groups;
  }, [obligations]);

  const types = Object.keys(OBLIGATION_TYPES) as ObligationType[];

  return (
    <div className="space-y-4">
      {types.map((type) => {
        const typeConfig = OBLIGATION_TYPES[type];
        const items = groupedByType[type];
        const categoryStats = stats.byCategory[type];
        const isExpanded = expandedCategories.has(type);
        const progress = categoryStats.total > 0 ? (categoryStats.completed / categoryStats.total) * 100 : 0;
        
        if (categoryStats.total === 0) return null;
        
        return (
          <Card key={type} variant="outlined" padding="none" className="overflow-hidden">
            {/* Category Header */}
            <button
              onClick={() => toggleCategory(type)}
              className={cn(
                'w-full p-4 flex items-center justify-between transition-colors',
                typeConfig.bgColor,
                'hover:bg-opacity-80'
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center bg-white/80')}>
                  <typeConfig.icon className={cn('w-5 h-5', typeConfig.color)} />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">{typeConfig.label}</h3>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-600">{categoryStats.total} obligations</span>
                    {categoryStats.value > 0 && (
                      <span className="text-gray-500">{formatCurrency(categoryStats.value)}</span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Progress Indicator */}
                <div className="hidden sm:flex items-center gap-3">
                  <div className="w-32 h-2 bg-white/60 rounded-full overflow-hidden">
                    <div
                      className={cn('h-full rounded-full', typeConfig.color.replace('text-', 'bg-'))}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{Math.round(progress)}%</span>
                </div>
                
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>
            </button>
            
            {/* Category Content */}
            <AnimatePresence>
              {isExpanded && items.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 space-y-2 bg-white">
                    {items.map((obligation) => (
                      <ObligationCard
                        key={obligation.id}
                        obligation={obligation}
                        onSelect={() => onSelect(obligation)}
                        onComplete={() => onComplete(obligation.id)}
                        onRemind={() => onRemind(obligation.id)}
                        showType={false}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        );
      })}
    </div>
  );
}

// ==========================================
// Supplier View (Grouped by Contract/Supplier)
// ==========================================

interface SupplierStats {
  name: string;
  contractId: string;
  total: number;
  completed: number;
  overdue: number;
  atRisk: number;
  pending: number;
  totalValue: number;
  valueAtRisk: number;
  nextDueDate: string | null;
  obligations: Obligation[];
}

function SupplierView({
  obligations,
  onSelect,
  onComplete,
  onRemind,
}: {
  obligations: Obligation[];
  onSelect: (o: Obligation) => void;
  onComplete: (id: string) => void;
  onRemind: (id: string) => void;
}) {
  const [expandedSuppliers, setExpandedSuppliers] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<'name' | 'risk' | 'value' | 'due'>('risk');

  const toggleSupplier = (name: string) => {
    setExpandedSuppliers((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  // Group obligations by supplier/contract
  const supplierStats = useMemo(() => {
    const bySupplier: Record<string, SupplierStats> = {};
    
    obligations.forEach((ob) => {
      const key = ob.contractName;
      if (!bySupplier[key]) {
        bySupplier[key] = {
          name: ob.contractName,
          contractId: ob.contractId,
          total: 0,
          completed: 0,
          overdue: 0,
          atRisk: 0,
          pending: 0,
          totalValue: 0,
          valueAtRisk: 0,
          nextDueDate: null,
          obligations: [],
        };
      }
      
      const stats = bySupplier[key];
      stats.total++;
      stats.obligations.push(ob);
      stats.totalValue += ob.amount || 0;
      
      if (ob.status === 'completed') {
        stats.completed++;
      } else if (ob.status === 'overdue') {
        stats.overdue++;
        stats.valueAtRisk += ob.amount || 0;
      } else if (ob.status === 'at-risk') {
        stats.atRisk++;
        stats.valueAtRisk += ob.amount || 0;
      } else {
        stats.pending++;
      }
      
      // Track next due date (earliest non-completed)
      if (ob.status !== 'completed' && isValidDate(ob.dueDate)) {
        const daysUntil = getDaysUntilDue(ob.dueDate);
        if (daysUntil !== null) {
          if (!stats.nextDueDate) {
            stats.nextDueDate = ob.dueDate;
          } else {
            const currentNext = getDaysUntilDue(stats.nextDueDate);
            if (currentNext !== null && daysUntil < currentNext) {
              stats.nextDueDate = ob.dueDate;
            }
          }
        }
      }
    });
    
    // Sort obligations within each supplier by due date
    Object.values(bySupplier).forEach((supplier) => {
      supplier.obligations.sort((a, b) => {
        // Completed last
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        // Then by due date
        const daysA = getDaysUntilDue(a.dueDate) ?? Infinity;
        const daysB = getDaysUntilDue(b.dueDate) ?? Infinity;
        return daysA - daysB;
      });
    });
    
    // Sort suppliers based on selected criteria
    let sortedSuppliers = Object.values(bySupplier);
    switch (sortBy) {
      case 'name':
        sortedSuppliers.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'risk':
        // Overdue first, then at-risk, then by pending count
        sortedSuppliers.sort((a, b) => {
          if (a.overdue !== b.overdue) return b.overdue - a.overdue;
          if (a.atRisk !== b.atRisk) return b.atRisk - a.atRisk;
          return b.pending - a.pending;
        });
        break;
      case 'value':
        sortedSuppliers.sort((a, b) => b.totalValue - a.totalValue);
        break;
      case 'due':
        sortedSuppliers.sort((a, b) => {
          const daysA = a.nextDueDate ? getDaysUntilDue(a.nextDueDate) ?? Infinity : Infinity;
          const daysB = b.nextDueDate ? getDaysUntilDue(b.nextDueDate) ?? Infinity : Infinity;
          return daysA - daysB;
        });
        break;
    }
    
    return sortedSuppliers;
  }, [obligations, sortBy]);

  if (obligations.length === 0) {
    return (
      <Card variant="elevated" padding="lg" className="text-center">
        <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="text-gray-600 font-medium">No obligations found</p>
        <p className="text-sm text-gray-500 mt-1">
          Upload a contract to extract obligations or adjust your filters
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sort Controls */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          <span className="font-medium">{supplierStats.length}</span> suppliers with <span className="font-medium">{obligations.length}</span> obligations
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Sort by:</span>
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            options={[
              { value: 'risk', label: 'Risk Level' },
              { value: 'due', label: 'Next Due Date' },
              { value: 'value', label: 'Contract Value' },
              { value: 'name', label: 'Supplier Name' },
            ]}
          />
        </div>
      </div>

      {/* Supplier Cards */}
      {supplierStats.map((supplier) => {
        const isExpanded = expandedSuppliers.has(supplier.name);
        const progress = supplier.total > 0 ? (supplier.completed / supplier.total) * 100 : 0;
        const hasIssues = supplier.overdue > 0 || supplier.atRisk > 0;
        const nextDueDays = supplier.nextDueDate ? getDaysUntilDue(supplier.nextDueDate) : null;
        
        return (
          <Card 
            key={supplier.name} 
            variant="elevated" 
            padding="none" 
            className={cn(
              'overflow-hidden transition-all',
              hasIssues && 'ring-1 ring-red-200'
            )}
          >
            {/* Supplier Header */}
            <button
              onClick={() => toggleSupplier(supplier.name)}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {/* Supplier Icon */}
                <div className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                  hasIssues ? 'bg-red-100' : 'bg-kpmg-blue/10'
                )}>
                  <Building2 className={cn(
                    'w-6 h-6',
                    hasIssues ? 'text-red-600' : 'text-kpmg-blue'
                  )} />
                </div>
                
                {/* Supplier Info */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 truncate">{supplier.name}</h3>
                    {supplier.overdue > 0 && (
                      <Badge variant="error">{supplier.overdue} overdue</Badge>
                    )}
                    {supplier.atRisk > 0 && supplier.overdue === 0 && (
                      <Badge variant="warning">{supplier.atRisk} at risk</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm">
                    <span className="text-gray-500">
                      {supplier.total} obligation{supplier.total !== 1 ? 's' : ''}
                    </span>
                    {supplier.totalValue > 0 && (
                      <span className="text-gray-600 font-medium">
                        {formatCurrency(supplier.totalValue)}
                      </span>
                    )}
                    {nextDueDays !== null && supplier.completed < supplier.total && (
                      <span className={cn(
                        'text-sm',
                        nextDueDays < 0 ? 'text-red-600 font-medium' :
                        nextDueDays <= 7 ? 'text-amber-600' : 'text-gray-500'
                      )}>
                        Next: {formatRelativeDate(supplier.nextDueDate!)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Right Side Stats */}
              <div className="flex items-center gap-6 flex-shrink-0">
                {/* Progress Ring */}
                <div className="hidden md:flex items-center gap-3">
                  <div className="relative w-10 h-10">
                    <svg className="w-10 h-10 transform -rotate-90">
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        className="text-gray-100"
                      />
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={`${progress * 1.005} 100.5`}
                        className={progress === 100 ? 'text-green-500' : 'text-kpmg-blue'}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-gray-700">{Math.round(progress)}%</span>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-gray-500">Completed</p>
                    <p className="text-sm font-medium text-gray-700">{supplier.completed}/{supplier.total}</p>
                  </div>
                </div>
                
                {/* Value at Risk */}
                {supplier.valueAtRisk > 0 && (
                  <div className="hidden lg:block text-right">
                    <p className="text-xs text-gray-500">At Risk</p>
                    <p className="text-sm font-medium text-red-600">{formatCurrency(supplier.valueAtRisk)}</p>
                  </div>
                )}
                
                {/* Expand Icon */}
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>
            </button>
            
            {/* Expanded Obligations List */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-gray-100">
                    {/* Quick Stats Row */}
                    <div className="px-4 py-3 bg-gray-50 flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="text-gray-600">Overdue: <span className="font-medium">{supplier.overdue}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                        <span className="text-gray-600">At Risk: <span className="font-medium">{supplier.atRisk}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-slate-400" />
                        <span className="text-gray-600">Pending: <span className="font-medium">{supplier.pending}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-gray-600">Completed: <span className="font-medium">{supplier.completed}</span></span>
                      </div>
                    </div>
                    
                    {/* Obligations */}
                    <div className="p-4 space-y-2">
                      {supplier.obligations.map((obligation) => (
                        <ObligationCard
                          key={obligation.id}
                          obligation={obligation}
                          onSelect={() => onSelect(obligation)}
                          onComplete={() => onComplete(obligation.id)}
                          onRemind={() => onRemind(obligation.id)}
                          showType={true}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        );
      })}
    </div>
  );
}

// ==========================================
// Table View
// ==========================================

type SortField = 'title' | 'type' | 'dueDate' | 'status' | 'owner' | 'amount';
type SortDirection = 'asc' | 'desc';

function TableView({
  obligations,
  onSelect,
  onComplete,
  onRemind,
}: {
  obligations: Obligation[];
  onSelect: (o: Obligation) => void;
  onComplete: (id: string) => void;
  onRemind: (id: string) => void;
}) {
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedObligations = useMemo(() => {
    return [...obligations].sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'dueDate':
          const daysA = getDaysUntilDue(a.dueDate) ?? Infinity;
          const daysB = getDaysUntilDue(b.dueDate) ?? Infinity;
          comparison = daysA - daysB;
          break;
        case 'status':
          const statusOrder = { overdue: 0, 'at-risk': 1, pending: 2, 'in-progress': 3, completed: 4 };
          comparison = (statusOrder[a.status] ?? 5) - (statusOrder[b.status] ?? 5);
          break;
        case 'owner':
          comparison = a.owner.localeCompare(b.owner);
          break;
        case 'amount':
          comparison = (a.amount || 0) - (b.amount || 0);
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [obligations, sortField, sortDirection]);

  const toggleSelectAll = () => {
    if (selectedIds.size === obligations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(obligations.map((o) => o.id)));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const SortHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 text-left font-medium text-gray-700 hover:text-gray-900 transition-colors"
    >
      {children}
      {sortField === field ? (
        sortDirection === 'asc' ? (
          <ArrowUp className="w-3.5 h-3.5" />
        ) : (
          <ArrowDown className="w-3.5 h-3.5" />
        )
      ) : (
        <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
      )}
    </button>
  );

  if (obligations.length === 0) {
    return (
      <Card variant="elevated" padding="lg" className="text-center">
        <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="text-gray-600 font-medium">No obligations found</p>
        <p className="text-sm text-gray-500 mt-1">
          Upload a contract to extract obligations or adjust your filters
        </p>
      </Card>
    );
  }

  return (
    <Card variant="elevated" padding="none" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedIds.size === obligations.length && obligations.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 text-kpmg-blue focus:ring-kpmg-blue"
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortHeader field="title">Title</SortHeader>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortHeader field="type">Type</SortHeader>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contract
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortHeader field="dueDate">Due Date</SortHeader>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortHeader field="owner">Owner</SortHeader>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortHeader field="amount">Amount</SortHeader>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <SortHeader field="status">Status</SortHeader>
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedObligations.map((obligation) => {
              const typeConfig = OBLIGATION_TYPES[obligation.type] || OBLIGATION_TYPES.compliance;
              const TypeIcon = typeConfig.icon;
              const daysUntil = getDaysUntilDue(obligation.dueDate);
              const isSelected = selectedIds.has(obligation.id);
              
              return (
                <tr
                  key={obligation.id}
                  className={cn(
                    'hover:bg-gray-50 transition-colors cursor-pointer',
                    isSelected && 'bg-blue-50'
                  )}
                  onClick={() => onSelect(obligation)}
                >
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(obligation.id)}
                      className="rounded border-gray-300 text-kpmg-blue focus:ring-kpmg-blue"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 truncate max-w-xs">{obligation.title}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className={cn('inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium', typeConfig.bgColor, typeConfig.color)}>
                      <TypeIcon className="w-3 h-3" />
                      {typeConfig.label}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-600 truncate max-w-xs">{obligation.contractName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className={cn(
                        'text-sm font-medium',
                        obligation.status === 'overdue' && 'text-red-600',
                        obligation.status === 'at-risk' && 'text-amber-600',
                        !['overdue', 'at-risk'].includes(obligation.status) && 'text-gray-900'
                      )}>
                        {isValidDate(obligation.dueDate) ? formatDate(obligation.dueDate) : 'No date'}
                      </p>
                      {daysUntil !== null && obligation.status !== 'completed' && (
                        <p className="text-xs text-gray-500">{formatRelativeDate(obligation.dueDate)}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                        <Users className="w-3 h-3 text-gray-500" />
                      </div>
                      <span className="text-sm text-gray-600">{obligation.owner}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {obligation.amount ? (
                      <p className="text-sm font-medium text-gray-900">
                        {obligation.currency || '$'}{obligation.amount.toLocaleString()}
                      </p>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={obligation.status} />
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      {obligation.status !== 'completed' && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => onRemind(obligation.id)} title="Send reminder">
                            <Bell className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => onComplete(obligation.id)} title="Mark complete">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => onSelect(obligation)} title="View details">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {/* Table Footer */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {selectedIds.size > 0 ? `${selectedIds.size} selected` : `${obligations.length} obligations`}
        </p>
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedIds(new Set())}>
              Clear Selection
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

// ==========================================
// Compact Obligation Card (for Board View)
// ==========================================

function CompactObligationCard({
  obligation,
  onSelect,
  onComplete,
  onRemind,
}: {
  obligation: Obligation;
  onSelect: () => void;
  onComplete: () => void;
  onRemind: () => void;
}) {
  const typeConfig = OBLIGATION_TYPES[obligation.type] || OBLIGATION_TYPES.compliance;
  const TypeIcon = typeConfig.icon;
  const statusColors = STATUS_COLORS[obligation.status] || STATUS_COLORS.pending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'px-2.5 py-2 rounded-lg border-l-2 bg-white hover:bg-gray-50 transition-all cursor-pointer group',
        statusColors.border
      )}
      onClick={onSelect}
    >
      <div className="flex items-center gap-2">
        <div className={cn('w-6 h-6 rounded flex items-center justify-center flex-shrink-0', typeConfig.bgColor)}>
          <TypeIcon className={cn('w-3 h-3', typeConfig.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-900 truncate">{obligation.title}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={cn('text-[10px]', statusColors.text)}>
              {formatRelativeDate(obligation.dueDate)}
            </span>
            {obligation.amount && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-[10px] text-gray-500">{formatCurrency(obligation.amount, obligation.currency)}</span>
              </>
            )}
          </div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onComplete(); }}
          className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-green-100 transition-all"
        >
          <CheckCircle className="w-3 h-3 text-green-500" />
        </button>
      </div>
    </motion.div>
  );
}

// ==========================================
// Obligation Card Component (Enhanced)
// ==========================================

function ObligationCard({
  obligation,
  onSelect,
  onComplete,
  onRemind,
  showType = true,
}: {
  obligation: Obligation;
  onSelect: () => void;
  onComplete: () => void;
  onRemind: () => void;
  showType?: boolean;
}) {
  const typeConfig = OBLIGATION_TYPES[obligation.type] || OBLIGATION_TYPES.compliance;
  const TypeIcon = typeConfig.icon;
  const statusColors = STATUS_COLORS[obligation.status] || STATUS_COLORS.pending;

  return (
    <motion.div
      initial={{ opacity: 0, x: -5 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        'px-3 py-2.5 rounded-lg border-l-2 bg-white hover:bg-gray-50 transition-all cursor-pointer group',
        statusColors.border
      )}
      onClick={onSelect}
    >
      <div className="flex items-center gap-3">
        {/* Type Icon */}
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', typeConfig.bgColor)}>
          <TypeIcon className={cn('w-4 h-4', typeConfig.color)} />
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-gray-900 truncate">{obligation.title}</p>
            {obligation.status !== 'pending' && obligation.status !== 'in-progress' && (
              <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', statusColors.dot)} />
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={cn(
              'text-xs',
              obligation.status === 'overdue' ? 'text-red-600 font-medium' :
              obligation.status === 'at-risk' ? 'text-amber-600' :
              obligation.status === 'completed' ? 'text-green-600' : 'text-gray-500'
            )}>
              {obligation.status === 'completed' 
                ? `Completed ${obligation.completedAt ? formatDate(obligation.completedAt) : ''}`
                : formatRelativeDate(obligation.dueDate)
              }
            </span>
            {obligation.amount && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-xs font-medium text-gray-600">
                  {formatCurrency(obligation.amount, obligation.currency)}
                </span>
              </>
            )}
            {showType && (
              <>
                <span className="text-gray-300">·</span>
                <span className={cn('text-xs', typeConfig.color)}>{typeConfig.label}</span>
              </>
            )}
          </div>
        </div>
        
        {/* Actions - Show on hover */}
        {obligation.status !== 'completed' && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={onComplete} 
              className="p-1.5 rounded hover:bg-green-100 transition-colors"
              title="Mark complete"
            >
              <CheckCircle className="w-3.5 h-3.5 text-green-500" />
            </button>
            <button 
              onClick={onRemind} 
              className="p-1.5 rounded hover:bg-gray-100 transition-colors"
              title="Send reminder"
            >
              <Bell className="w-3.5 h-3.5 text-gray-400" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ==========================================
// Calendar View Component
// ==========================================

function CalendarView({
  obligations,
  currentMonth,
  onMonthChange,
  onSelectObligation,
}: {
  obligations: Obligation[];
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  onSelectObligation: (o: Obligation) => void;
}) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  const prevMonth = () => onMonthChange(new Date(year, month - 1, 1));
  const nextMonth = () => onMonthChange(new Date(year, month + 1, 1));

  const getObligationsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return obligations.filter((o) => {
      if (!isValidDate(o.dueDate)) return false;
      return o.dueDate.split('T')[0] === dateStr;
    });
  };

  const days = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const selectedDateObligations = selectedDate ? getObligationsForDate(selectedDate) : [];

  return (
    <Card variant="elevated" padding="none">
      {/* Month Navigation */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <Button variant="ghost" size="sm" onClick={prevMonth}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h3 className="text-lg font-semibold text-gray-900">
          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
        <Button variant="ghost" size="sm" onClick={nextMonth}>
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Day Headers */}
        <div className="grid grid-cols-7 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((date, i) => {
            if (!date) {
              return <div key={`empty-${i}`} className="h-24" />;
            }

            const dayObligations = getObligationsForDate(date);
            const hasOverdue = dayObligations.some((o) => o.status === 'overdue');
            const hasAtRisk = dayObligations.some((o) => o.status === 'at-risk');
            const isSelected = selectedDate?.toDateString() === date.toDateString();

            return (
              <motion.button
                key={date.toISOString()}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  'h-24 p-2 rounded-lg border text-left transition-all relative',
                  isToday(date) && 'border-blue-500 border-2',
                  isSelected && 'ring-2 ring-blue-500 ring-offset-2',
                  !isToday(date) && !isSelected && 'border-gray-100 hover:border-gray-200',
                  hasOverdue && 'bg-red-50',
                  hasAtRisk && !hasOverdue && 'bg-amber-50'
                )}
              >
                <span className={cn(
                  'text-sm font-medium',
                  isToday(date) ? 'text-blue-600' : 'text-gray-700'
                )}>
                  {date.getDate()}
                </span>

                {/* Obligation Dots */}
                {dayObligations.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {dayObligations.slice(0, 3).map((ob) => {
                      const typeConfig = OBLIGATION_TYPES[ob.type] || OBLIGATION_TYPES.compliance;
                      const TypeIcon = typeConfig.icon;
                      return (
                        <div
                          key={ob.id}
                          className={cn('w-5 h-5 rounded flex items-center justify-center', typeConfig.bgColor)}
                          title={ob.title}
                        >
                          <TypeIcon className={cn('w-3 h-3', typeConfig.color)} />
                        </div>
                      );
                    })}
                    {dayObligations.length > 3 && (
                      <span className="text-xs text-gray-500">+{dayObligations.length - 3}</span>
                    )}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Panel */}
      <AnimatePresence>
        {selectedDate && selectedDateObligations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-gray-100"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">
                  {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h4>
                <Button variant="ghost" size="sm" onClick={() => setSelectedDate(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {selectedDateObligations.map((ob) => {
                  const typeConfig = OBLIGATION_TYPES[ob.type] || OBLIGATION_TYPES.compliance;
                  const TypeIcon = typeConfig.icon;
                  return (
                    <button
                      key={ob.id}
                      onClick={() => onSelectObligation(ob)}
                      className="w-full p-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <div className={cn('w-2 h-2 rounded-full', STATUS_COLORS[ob.status]?.dot || 'bg-gray-400')} />
                        <span className="font-medium text-gray-900 flex-1">{ob.title}</span>
                        <div className={cn('flex items-center gap-1 px-2 py-0.5 rounded text-xs', typeConfig.bgColor, typeConfig.color)}>
                          <TypeIcon className="w-3 h-3" />
                          {typeConfig.label}
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mt-1 ml-4">{ob.contractName}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

// ==========================================
// Obligation Detail Slide-Over
// ==========================================

function ObligationDetail({
  obligation,
  onClose,
  onComplete,
  onMarkInProgress,
  onRemind,
}: {
  obligation: Obligation | null;
  onClose: () => void;
  onComplete: (id: string) => void;
  onMarkInProgress: (id: string) => void;
  onRemind: (id: string) => void;
}) {
  if (!obligation) return null;

  const typeConfig = OBLIGATION_TYPES[obligation.type] || OBLIGATION_TYPES.compliance;
  const TypeIcon = typeConfig.icon;
  const daysUntil = getDaysUntilDue(obligation.dueDate);

  return (
    <AnimatePresence>
      {obligation && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-40"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Obligation Details</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Status & Type */}
              <div className="flex items-center gap-2 mb-4">
                <StatusBadge status={obligation.status} />
                <div className={cn('flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium', typeConfig.bgColor, typeConfig.color)}>
                  <TypeIcon className="w-3 h-3" />
                  {typeConfig.label}
                </div>
              </div>

              {/* Title */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{obligation.title}</h3>
              <p className="text-gray-600 mb-6">{obligation.description}</p>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Contract</p>
                  <p className="text-sm font-medium text-gray-900">{obligation.contractName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Owner</p>
                  <p className="text-sm font-medium text-gray-900">{obligation.owner}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Due Date</p>
                  <p className={cn(
                    'text-sm font-medium',
                    obligation.status === 'overdue' && 'text-red-600',
                    obligation.status === 'at-risk' && 'text-amber-600',
                    !['overdue', 'at-risk'].includes(obligation.status) && 'text-gray-900'
                  )}>
                    {isValidDate(obligation.dueDate) ? formatDate(obligation.dueDate) : 'No due date'}
                    {daysUntil !== null && obligation.status !== 'completed' && (
                      <span className="text-gray-500 font-normal ml-1">
                        ({formatRelativeDate(obligation.dueDate)})
                      </span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Priority</p>
                  <Badge variant={obligation.priority === 'critical' ? 'error' : obligation.priority === 'high' ? 'warning' : 'default'}>
                    {obligation.priority}
                  </Badge>
                </div>
                {obligation.amount && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Amount</p>
                    <p className="text-sm font-medium text-gray-900">
                      {obligation.currency || '$'}{obligation.amount.toLocaleString()}
                    </p>
                  </div>
                )}
              </div>

              {/* Notes */}
              {obligation.notes.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Notes</p>
                  <div className="space-y-2">
                    {obligation.notes.map((note, i) => (
                      <p key={i} className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {note}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              {obligation.status !== 'completed' && (
                <div className="space-y-2">
                  <Button
                    className="w-full"
                    onClick={() => {
                      onComplete(obligation.id);
                      onClose();
                    }}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark Complete
                  </Button>
                  {obligation.status === 'pending' && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        onMarkInProgress(obligation.id);
                        onClose();
                      }}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Mark In Progress
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => onRemind(obligation.id)}
                  >
                    <Bell className="w-4 h-4 mr-2" />
                    Send Reminder
                  </Button>
                </div>
              )}

              {obligation.status === 'completed' && obligation.completedAt && (
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-sm text-green-700">
                    Completed on {formatDate(obligation.completedAt)}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// Extract Modal Component
// ==========================================

function ExtractModal({
  isOpen,
  onClose,
  onExtracted,
}: {
  isOpen: boolean;
  onClose: () => void;
  onExtracted: (obligations: Omit<Obligation, 'id' | 'reminders'>[]) => void;
}) {
  const [contractText, setContractText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [extractedObligations, setExtractedObligations] = useState<Partial<Obligation>[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const content = await readFileAsText(file);
      setContractText(content);
      await extractObligations(content, file.name);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to read file.';
      toast.error(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const extractObligations = async (content: string, contractName: string) => {
    if (isExtracting) return;

    setIsExtracting(true);
    setExtractedObligations([]);

    try {
      const response = await callAI(
        `Extract all obligations from this contract. You MUST respond with valid JSON in this exact format:
{
  "type": "obligations-extracted",
  "obligations": [
    {
      "title": "<short title>",
      "description": "<detailed description>",
      "dueDate": "<YYYY-MM-DD or 'recurring: frequency' or 'upon: trigger'>",
      "obligationType": "<payment|delivery|compliance|reporting|renewal|sla>",
      "category": "<Payment|Reporting|Compliance|Renewal|Review|Delivery|Other>",
      "priority": "<low|medium|high|critical>",
      "suggestedOwner": "<suggested role/department>",
      "amount": <number or null if not a payment>,
      "currency": "<USD|EUR|etc or null>"
    }
  ]
}

CONTRACT TEXT:
${content}`,
        'obligations'
      );

      let extracted: Partial<Obligation>[] = [];

      if (response) {
        const rawObligations = response.obligations || response.items || response.data || [];

        if (Array.isArray(rawObligations) && rawObligations.length > 0) {
          extracted = rawObligations.map((ob: Record<string, unknown>) => ({
            contractId: `contract-${Date.now()}`,
            contractName,
            title: String(ob.title || ob.name || 'Untitled'),
            description: String(ob.description || ob.details || ''),
            dueDate: String(ob.dueDate || ob.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()),
            type: (['payment', 'delivery', 'compliance', 'reporting', 'renewal', 'sla'].includes(String(ob.obligationType || '').toLowerCase())
              ? String(ob.obligationType).toLowerCase() as ObligationType
              : 'compliance'),
            category: String(ob.category || ob.type || 'Other'),
            priority: (['low', 'medium', 'high', 'critical'].includes(String(ob.priority || '').toLowerCase())
              ? String(ob.priority).toLowerCase() as Obligation['priority']
              : 'medium'),
            status: 'pending' as const,
            owner: String(ob.suggestedOwner || ob.owner || 'Unassigned'),
            ownerEmail: '',
            amount: typeof ob.amount === 'number' ? ob.amount : undefined,
            currency: typeof ob.currency === 'string' ? ob.currency : undefined,
            notes: [],
          })).filter(ob => ob.title !== 'Untitled' || ob.description);
        }
      }

      if (extracted.length > 0) {
        setExtractedObligations(extracted);
        toast.success(`Found ${extracted.length} obligations in the contract.`);
      } else {
        toast.info('No obligations could be extracted from this document.');
      }
    } catch (error) {
      console.error('Extraction error:', error);
      const message = error instanceof AIError ? error.message : 'Failed to extract obligations. Please try again.';
      toast.error(message);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleConfirm = () => {
    if (extractedObligations.length > 0) {
      onExtracted(extractedObligations as Omit<Obligation, 'id' | 'reminders'>[]);
      setExtractedObligations([]);
      setContractText('');
    }
  };

  const handleClose = () => {
    setExtractedObligations([]);
    setContractText('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Extract Obligations" size="lg">
      <div className="relative">
        {(isExtracting || isUploading) && <LoadingOverlay message={isExtracting ? 'Extracting obligations...' : 'Reading file...'} />}

        {extractedObligations.length === 0 ? (
          <div className="space-y-6">
            {/* File Upload */}
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-gray-300 transition-colors">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium mb-1">Upload a contract</p>
              <p className="text-sm text-gray-500 mb-4">PDF, Word (.docx), or text files</p>
              <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading || isExtracting}>
                {isUploading ? 'Reading...' : 'Choose File'}
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">or paste text</span>
              </div>
            </div>

            {/* Text Input */}
            <div>
              <Textarea
                placeholder="Paste contract text here..."
                value={contractText}
                onChange={(e) => setContractText(e.target.value)}
                rows={6}
              />
              <Button
                className="mt-3 w-full"
                disabled={!contractText.trim() || isExtracting}
                onClick={() => extractObligations(contractText, 'Pasted Contract')}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Extract Obligations
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="font-medium text-gray-900">
                {extractedObligations.length} obligations found
              </p>
              <Button variant="ghost" size="sm" onClick={() => setExtractedObligations([])}>
                Start Over
              </Button>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto mb-4">
              {extractedObligations.map((ob, i) => {
                const typeConfig = OBLIGATION_TYPES[ob.type as ObligationType] || OBLIGATION_TYPES.compliance;
                const TypeIcon = typeConfig.icon;
                return (
                  <div
                    key={i}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-gray-900">{ob.title}</h4>
                          <div className={cn('flex items-center gap-1 px-1.5 py-0.5 rounded text-xs', typeConfig.bgColor, typeConfig.color)}>
                            <TypeIcon className="w-3 h-3" />
                            {typeConfig.label}
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2">{ob.description}</p>
                        {ob.amount && (
                          <p className="text-sm font-medium text-gray-700 mt-1">
                            {ob.currency || '$'}{ob.amount.toLocaleString()}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExtractedObligations((prev) => prev.filter((_, idx) => idx !== i))}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleClose}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleConfirm}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Add {extractedObligations.length} Obligations
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
