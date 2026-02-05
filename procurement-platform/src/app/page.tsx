'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  FileInput,
  FileEdit,
  FileText,
  ClipboardCheck,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import { Card, CardContent, Table, StatusBadge, Badge } from '@/components/ui';
import { useIntakeStore, useRedlinerStore, useRfpStore, useObligationsStore } from '@/store';
import { staggerContainer, staggerItem, cardHover } from '@/lib/design-system';
import { formatCurrency, formatDate } from '@/lib/design-system';

// Agent cards with KPMG brand accent colors for icons only
const agents = [
  {
    id: 'intake',
    name: 'Intake Agent',
    description: 'Submit and track procurement requests with smart routing',
    icon: FileInput,
    href: '/intake',
    textColor: 'text-kpmg-teal',
    iconBg: 'bg-gradient-to-br from-kpmg-teal/15 to-kpmg-teal/5',
  },
  {
    id: 'redliner',
    name: 'Contract Redliner',
    description: 'AI-powered contract analysis with inline redlines',
    icon: FileEdit,
    href: '/contract-redliner',
    textColor: 'text-kpmg-magenta',
    iconBg: 'bg-gradient-to-br from-kpmg-magenta/15 to-kpmg-magenta/5',
  },
  {
    id: 'rfp',
    name: 'RFP Generator',
    description: 'Create professional RFPs with AI assistance',
    icon: FileText,
    href: '/rfp-generator',
    textColor: 'text-kpmg-violet',
    iconBg: 'bg-gradient-to-br from-kpmg-violet/15 to-kpmg-violet/5',
  },
  {
    id: 'obligations',
    name: 'Obligations Tracker',
    description: 'Monitor contract obligations and compliance',
    icon: ClipboardCheck,
    href: '/obligations',
    textColor: 'text-kpmg-blue',
    iconBg: 'bg-gradient-to-br from-kpmg-blue/15 to-kpmg-blue/5',
  },
];

export default function DashboardPage() {
  const { requests } = useIntakeStore();
  const { contracts } = useRedlinerStore();
  const { rfps } = useRfpStore();
  const { obligations } = useObligationsStore();

  // Calculate stats
  const pendingRequests = requests.filter(
    (r) => r.status === 'submitted' || r.status === 'in-review'
  ).length;
  const overdueObligations = obligations.filter((o) => o.status === 'overdue').length;
  const draftContracts = contracts.filter((c) => c.status === 'uploaded' || c.status === 'reviewed').length;
  const draftRfps = rfps.filter((r) => r.status === 'draft' || r.status === 'in-progress').length;

  const recentRequests = requests.slice(0, 5);
  const recentDrafts = [
    ...contracts.slice(0, 3).map((c) => ({ ...c, type: 'contract' as const })),
    ...rfps.slice(0, 3).map((r) => ({ ...r, type: 'rfp' as const })),
  ].slice(0, 5);

  return (
    <Shell>
      <PageHeader
        title="Dashboard"
        description="Overview of your procurement activities"
      />

      {/* Stats Cards - Glass style with icon color only */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
      >
        <motion.div variants={staggerItem}>
          <Card variant="glass" padding="md">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-gradient-to-br from-kpmg-blue/15 to-kpmg-blue/5 rounded-xl flex items-center justify-center">
                <Clock className="w-5 h-5 text-kpmg-blue" />
              </div>
              <div>
                <p className="text-[13px] text-gray-500">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">{pendingRequests}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card variant="glass" padding="md">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-gradient-to-br from-kpmg-magenta/15 to-kpmg-magenta/5 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-kpmg-magenta" />
              </div>
              <div>
                <p className="text-[13px] text-gray-500">Overdue Obligations</p>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">{overdueObligations}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card variant="glass" padding="md">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-gradient-to-br from-kpmg-violet/15 to-kpmg-violet/5 rounded-xl flex items-center justify-center">
                <FileEdit className="w-5 h-5 text-kpmg-violet" />
              </div>
              <div>
                <p className="text-[13px] text-gray-500">Draft Contracts</p>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">{draftContracts}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card variant="glass" padding="md">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-gradient-to-br from-kpmg-teal/15 to-kpmg-teal/5 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-kpmg-teal" />
              </div>
              <div>
                <p className="text-[13px] text-gray-500">Active RFPs</p>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">{draftRfps}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      {/* Agent Cards */}
      <div className="mb-8">
        <h2 className="text-[15px] font-semibold text-gray-900 mb-4 tracking-[-0.01em]">AI Agents</h2>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {agents.map((agent) => {
            const Icon = agent.icon;
            return (
              <motion.div key={agent.id} variants={staggerItem}>
                <Link href={agent.href}>
                  <Card variant="glass" padding="lg" className="h-full group cursor-pointer hover:bg-white/80 hover:shadow-[0_8px_32px_rgba(0,51,141,0.1),0_2px_4px_rgba(0,0,0,0.04)] transition-all duration-300">
                    <CardContent>
                      <div
                        className={`w-12 h-12 ${agent.iconBg} rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-105`}
                      >
                        <Icon className={`w-6 h-6 ${agent.textColor}`} />
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1.5 tracking-[-0.01em]">
                        {agent.name}
                      </h3>
                      <p className="text-[13px] text-gray-500 mb-4 leading-relaxed">
                        {agent.description}
                      </p>
                      <div className="flex items-center text-kpmg-blue text-[13px] font-medium group-hover:translate-x-0.5 transition-transform">
                        Launch agent
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Requests */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-gray-900 tracking-[-0.01em]">
              Recent Intake Requests
            </h2>
            <Link
              href="/intake"
              className="text-[13px] text-kpmg-blue hover:text-kpmg-blue-600 font-medium transition-colors"
            >
              View all
            </Link>
          </div>
          {recentRequests.length > 0 ? (
            <Table
              columns={[
                { key: 'title', label: 'Title', sortable: true },
                {
                  key: 'budget',
                  label: 'Budget',
                  render: (value) => formatCurrency(value as number),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (value) => <StatusBadge status={value as string} />,
                },
              ]}
              data={recentRequests}
              compact
              emptyMessage="No requests yet"
            />
          ) : (
            <Card padding="lg" className="text-center">
              <p className="text-gray-500 mb-4">No intake requests yet</p>
              <Link
                href="/intake"
                className="text-kpmg-blue hover:underline text-sm font-medium"
              >
                Create your first request
              </Link>
            </Card>
          )}
        </div>

        {/* Drafts */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-gray-900 tracking-[-0.01em]">
              Drafts in Progress
            </h2>
          </div>
          {recentDrafts.length > 0 ? (
            <Table
              columns={[
                {
                  key: 'name',
                  label: 'Name',
                  render: (value, row) => (
                    <div>
                      <p className="font-medium text-gray-900">
                        {String((value as string) || (row as Record<string, unknown>).title || '')}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'type',
                  label: 'Type',
                  render: (value) => (
                    <Badge variant={value === 'contract' ? 'info' : 'secondary'}>
                      {value === 'contract' ? 'Contract' : 'RFP'}
                    </Badge>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (value) => <StatusBadge status={value as string} />,
                },
              ]}
              data={recentDrafts}
              compact
              emptyMessage="No drafts in progress"
            />
          ) : (
            <Card padding="lg" className="text-center">
              <p className="text-gray-500 mb-4">No drafts in progress</p>
              <div className="flex justify-center gap-4">
                <Link
                  href="/contract-redliner"
                  className="text-kpmg-blue hover:underline text-sm font-medium"
                >
                  Upload a contract
                </Link>
                <Link
                  href="/rfp-generator"
                  className="text-kpmg-blue hover:underline text-sm font-medium"
                >
                  Generate an RFP
                </Link>
              </div>
            </Card>
          )}
        </div>
      </div>
    </Shell>
  );
}
