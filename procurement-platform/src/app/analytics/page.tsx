'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  ClipboardCheck,
  PieChart,
  Activity,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import { Card, Tabs, TabsList, TabsTrigger, TabsContent, Badge } from '@/components/ui';
import { useIntakeStore, useRedlinerStore, useRfpStore, useObligationsStore } from '@/store';
import { staggerContainer, staggerItem } from '@/lib/design-system';
import { formatCurrency } from '@/lib/design-system';

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('overview');

  const { requests } = useIntakeStore();
  const { contracts } = useRedlinerStore();
  const { rfps } = useRfpStore();
  const { obligations } = useObligationsStore();

  // Calculate overview metrics
  const overviewMetrics = useMemo(() => {
    const approvedRequests = requests.filter((r) => r.status === 'approved').length;
    const pendingRequests = requests.filter(
      (r) => r.status === 'submitted' || r.status === 'in-review'
    ).length;
    const rejectedRequests = requests.filter((r) => r.status === 'rejected').length;
    const totalSpend = requests
      .filter((r) => r.status === 'approved')
      .reduce((sum, r) => sum + r.budget, 0);

    return {
      totalRequests: requests.length,
      approvedRequests,
      pendingRequests,
      rejectedRequests,
      approvalRate: requests.length > 0 ? (approvedRequests / requests.length) * 100 : 0,
      totalSpend,
      contractsReviewed: contracts.filter((c) => c.status === 'reviewed' || c.status === 'approved')
        .length,
      rfpsGenerated: rfps.length,
    };
  }, [requests, contracts, rfps]);

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const breakdown: Record<string, { count: number; spend: number }> = {};
    requests.forEach((r) => {
      if (!breakdown[r.category]) {
        breakdown[r.category] = { count: 0, spend: 0 };
      }
      breakdown[r.category].count++;
      if (r.status === 'approved') {
        breakdown[r.category].spend += r.budget;
      }
    });
    return Object.entries(breakdown)
      .map(([category, data]) => ({ category, ...data }))
      .sort((a, b) => b.spend - a.spend);
  }, [requests]);

  // Obligation metrics
  const obligationMetrics = useMemo(() => {
    const completed = obligations.filter((o) => o.status === 'completed').length;
    const pending = obligations.filter(
      (o) => o.status === 'pending' || o.status === 'in-progress'
    ).length;
    const overdue = obligations.filter((o) => o.status === 'overdue').length;
    const atRisk = obligations.filter((o) => o.status === 'at-risk').length;

    return {
      total: obligations.length,
      completed,
      pending,
      overdue,
      atRisk,
      complianceRate: obligations.length > 0 ? (completed / obligations.length) * 100 : 100,
    };
  }, [obligations]);

  return (
    <Shell>
      <PageHeader
        title="Analytics"
        description="Insights and metrics across your procurement activities"
        icon={<BarChart3 className="w-6 h-6" />}
      />

      <Tabs value={activeTab} onChange={setActiveTab} defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">
            <Activity className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="obligations">
            <ClipboardCheck className="w-4 h-4 mr-2" />
            Obligations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {/* Key Metrics */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Requests</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {overviewMetrics.totalRequests}
                    </p>
                    <p className="text-sm text-green-600 mt-1 flex items-center">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {overviewMetrics.approvedRequests} approved
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-kpmg-blue/10 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-kpmg-blue" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Spend</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {formatCurrency(overviewMetrics.totalSpend)}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">Approved requests</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Approval Rate</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {overviewMetrics.approvalRate.toFixed(0)}%
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {overviewMetrics.pendingRequests} pending
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Documents Processed</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {overviewMetrics.contractsReviewed + overviewMetrics.rfpsGenerated}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {overviewMetrics.contractsReviewed} contracts,{' '}
                      {overviewMetrics.rfpsGenerated} RFPs
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Category Breakdown */}
            <Card variant="elevated" padding="md">
              <h3 className="font-semibold text-gray-900 mb-6">Spend by Category</h3>
              {categoryBreakdown.length > 0 ? (
                <div className="space-y-4">
                  {categoryBreakdown.map((cat, i) => {
                    const maxSpend = Math.max(...categoryBreakdown.map((c) => c.spend));
                    const percentage = maxSpend > 0 ? (cat.spend / maxSpend) * 100 : 0;

                    return (
                      <div key={cat.category}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">
                            {cat.category}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatCurrency(cat.spend)}
                          </span>
                        </div>
                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="h-full bg-kpmg-blue rounded-full"
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          {cat.count} request{cat.count !== 1 && 's'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <PieChart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No data available yet</p>
                </div>
              )}
            </Card>

            {/* Request Status */}
            <Card variant="elevated" padding="md">
              <h3 className="font-semibold text-gray-900 mb-6">Request Status</h3>
              {requests.length > 0 ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-center">
                    <div className="relative w-48 h-48">
                      {/* Simple donut chart visualization */}
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        {(() => {
                          const total = requests.length;
                          const approved = overviewMetrics.approvedRequests;
                          const pending = overviewMetrics.pendingRequests;
                          const rejected = overviewMetrics.rejectedRequests;
                          const other = total - approved - pending - rejected;

                          let offset = 0;
                          const segments = [
                            { value: approved, color: '#059669', label: 'Approved' },
                            { value: pending, color: '#D97706', label: 'Pending' },
                            { value: rejected, color: '#DC2626', label: 'Rejected' },
                            { value: other, color: '#9CA3AF', label: 'Other' },
                          ].filter((s) => s.value > 0);

                          return segments.map((segment, i) => {
                            const percentage = (segment.value / total) * 100;
                            const strokeDasharray = `${percentage} ${100 - percentage}`;
                            const strokeDashoffset = -offset;
                            offset += percentage;

                            return (
                              <circle
                                key={i}
                                cx="50"
                                cy="50"
                                r="40"
                                fill="none"
                                stroke={segment.color}
                                strokeWidth="12"
                                strokeDasharray={strokeDasharray}
                                strokeDashoffset={strokeDashoffset}
                                pathLength="100"
                              />
                            );
                          });
                        })()}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-gray-900">
                          {requests.length}
                        </span>
                        <span className="text-sm text-gray-500">Total</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-600 rounded-full" />
                      <span className="text-sm text-gray-600">
                        Approved ({overviewMetrics.approvedRequests})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-amber-600 rounded-full" />
                      <span className="text-sm text-gray-600">
                        Pending ({overviewMetrics.pendingRequests})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-600 rounded-full" />
                      <span className="text-sm text-gray-600">
                        Rejected ({overviewMetrics.rejectedRequests})
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <PieChart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No requests yet</p>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="obligations">
          {/* Obligation Metrics */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Obligations</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {obligationMetrics.total}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <ClipboardCheck className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Compliance Rate</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {obligationMetrics.complianceRate.toFixed(0)}%
                    </p>
                    <p className="text-sm text-green-600 mt-1 flex items-center">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {obligationMetrics.completed} completed
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">At Risk</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {obligationMetrics.atRisk}
                    </p>
                    <p className="text-sm text-amber-600 mt-1">Due soon</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Activity className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={staggerItem}>
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Overdue</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {obligationMetrics.overdue}
                    </p>
                    <p className="text-sm text-red-600 mt-1 flex items-center">
                      <TrendingDown className="w-4 h-4 mr-1" />
                      Needs attention
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>

          {/* Obligation Status Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card variant="elevated" padding="md">
              <h3 className="font-semibold text-gray-900 mb-6">Obligation Status</h3>
              {obligations.length > 0 ? (
                <div className="space-y-4">
                  {[
                    {
                      label: 'Completed',
                      value: obligationMetrics.completed,
                      color: 'bg-green-500',
                    },
                    {
                      label: 'Pending',
                      value: obligationMetrics.pending,
                      color: 'bg-blue-500',
                    },
                    {
                      label: 'At Risk',
                      value: obligationMetrics.atRisk,
                      color: 'bg-amber-500',
                    },
                    {
                      label: 'Overdue',
                      value: obligationMetrics.overdue,
                      color: 'bg-red-500',
                    },
                  ].map((item, i) => {
                    const percentage =
                      obligationMetrics.total > 0
                        ? (item.value / obligationMetrics.total) * 100
                        : 0;

                    return (
                      <div key={item.label}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">
                            {item.label}
                          </span>
                          <span className="text-sm text-gray-500">
                            {item.value} ({percentage.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className={`h-full ${item.color} rounded-full`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No obligations tracked yet</p>
                </div>
              )}
            </Card>

            <Card variant="elevated" padding="md">
              <h3 className="font-semibold text-gray-900 mb-6">Obligations by Category</h3>
              {obligations.length > 0 ? (
                <div className="space-y-4">
                  {(() => {
                    const categories: Record<string, number> = {};
                    obligations.forEach((o) => {
                      categories[o.category] = (categories[o.category] || 0) + 1;
                    });
                    return Object.entries(categories)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 5)
                      .map(([category, count], i) => {
                        const percentage = (count / obligations.length) * 100;
                        return (
                          <div key={category}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">
                                {category}
                              </span>
                              <span className="text-sm text-gray-500">{count}</span>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                className="h-full bg-kpmg-purple rounded-full"
                              />
                            </div>
                          </div>
                        );
                      });
                  })()}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <PieChart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No data available</p>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </Shell>
  );
}
