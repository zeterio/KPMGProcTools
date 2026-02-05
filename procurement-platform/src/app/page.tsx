'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  FileInput,
  FileEdit,
  FileText,
  ClipboardCheck,
  ArrowRight,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import { Card, CardContent, Table, StatusBadge, Badge } from '@/components/ui';
import { useIntakeStore, useRedlinerStore, useRfpStore, useObligationsStore } from '@/store';
import { staggerContainer, staggerItem } from '@/lib/design-system';
import { formatCurrency } from '@/lib/design-system';

// Agent cards with KPMG brand accent colors
const agents = [
  {
    id: 'intake',
    name: 'Intake Agent',
    description: 'Submit and track procurement requests with smart routing',
    icon: FileInput,
    href: '/intake',
    iconColor: '#00A3A1',
    iconContainerClass: 'icon-container teal',
  },
  {
    id: 'redliner',
    name: 'Contract Redliner',
    description: 'AI-powered contract analysis with inline redlines',
    icon: FileEdit,
    href: '/contract-redliner',
    iconColor: '#7D2248',
    iconContainerClass: 'icon-container magenta',
  },
  {
    id: 'rfp',
    name: 'RFP Generator',
    description: 'Create professional RFPs with AI assistance',
    icon: FileText,
    href: '/rfp-generator',
    iconColor: '#483698',
    iconContainerClass: 'icon-container violet',
  },
  {
    id: 'obligations',
    name: 'Obligations Tracker',
    description: 'Monitor contract obligations and compliance',
    icon: ClipboardCheck,
    href: '/obligations',
    iconColor: '#00338D',
    iconContainerClass: 'icon-container blue',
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

      {/* Stats Cards - Premium metric cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
      >
        <motion.div variants={staggerItem}>
          <Card variant="metric" accentColor="blue" padding="md">
            <div className="flex items-center gap-4">
              <div className="icon-container blue">
                <Clock className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[13px] text-[#6B7280] font-medium">Pending Requests</p>
                <p className="text-[32px] font-bold text-[#111827] tracking-[-0.03em] tabular-nums leading-none mt-1">{pendingRequests}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card variant="metric" accentColor="magenta" padding="md">
            <div className="flex items-center gap-4">
              <div className="icon-container magenta">
                <AlertTriangle className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[13px] text-[#6B7280] font-medium">Overdue Obligations</p>
                <p className="text-[32px] font-bold text-[#111827] tracking-[-0.03em] tabular-nums leading-none mt-1">{overdueObligations}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card variant="metric" accentColor="violet" padding="md">
            <div className="flex items-center gap-4">
              <div className="icon-container violet">
                <FileEdit className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[13px] text-[#6B7280] font-medium">Draft Contracts</p>
                <p className="text-[32px] font-bold text-[#111827] tracking-[-0.03em] tabular-nums leading-none mt-1">{draftContracts}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card variant="metric" accentColor="teal" padding="md">
            <div className="flex items-center gap-4">
              <div className="icon-container teal">
                <CheckCircle className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[13px] text-[#6B7280] font-medium">Active RFPs</p>
                <p className="text-[32px] font-bold text-[#111827] tracking-[-0.03em] tabular-nums leading-none mt-1">{draftRfps}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      {/* Agent Cards */}
      <div className="mb-8">
        <h2 className="text-[15px] font-semibold text-[#111827] mb-4 tracking-[-0.015em]">AI Agents</h2>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {agents.map((agent) => {
            const Icon = agent.icon;
            return (
              <motion.div key={agent.id} variants={staggerItem}>
                <Link href={agent.href}>
                  <Card variant="interactive" padding="lg" className="h-full group">
                    <CardContent>
                      <div className={`${agent.iconContainerClass} mb-4 group-hover:scale-105 transition-transform duration-200`}>
                        <Icon className="w-6 h-6" strokeWidth={1.75} />
                      </div>
                      <h3 className="font-semibold text-[#111827] mb-1.5 tracking-[-0.015em]">
                        {agent.name}
                      </h3>
                      <p className="text-[13px] text-[#6B7280] mb-4 leading-relaxed">
                        {agent.description}
                      </p>
                      <div className="flex items-center text-[#00338D] text-[13px] font-medium group-hover:translate-x-0.5 transition-transform duration-150">
                        Launch agent
                        <ArrowRight className="w-4 h-4 ml-1" strokeWidth={1.75} />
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
            <h2 className="text-[15px] font-semibold text-[#111827] tracking-[-0.015em]">
              Recent Intake Requests
            </h2>
            <Link
              href="/intake"
              className="text-[13px] text-[#00338D] hover:text-[#002b70] font-medium transition-colors duration-150"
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
                  render: (value) => <span className="tabular-nums">{formatCurrency(value as number)}</span>,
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
              <p className="text-[#6B7280] mb-4">No intake requests yet</p>
              <Link
                href="/intake"
                className="text-[#00338D] hover:underline text-sm font-medium"
              >
                Create your first request
              </Link>
            </Card>
          )}
        </div>

        {/* Drafts */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-[#111827] tracking-[-0.015em]">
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
                    <span className="font-medium text-[#111827]">
                      {String((value as string) || (row as Record<string, unknown>).title || '')}
                    </span>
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
              <p className="text-[#6B7280] mb-4">No drafts in progress</p>
              <div className="flex justify-center gap-4">
                <Link
                  href="/contract-redliner"
                  className="text-[#00338D] hover:underline text-sm font-medium"
                >
                  Upload a contract
                </Link>
                <Link
                  href="/rfp-generator"
                  className="text-[#00338D] hover:underline text-sm font-medium"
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
