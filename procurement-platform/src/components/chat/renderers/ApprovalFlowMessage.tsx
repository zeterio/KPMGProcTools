'use client';

import { motion } from 'framer-motion';
import { Check, Clock, X, ChevronRight } from 'lucide-react';
import { ApprovalStage } from '@/types';
import { cn } from '@/lib/utils';

interface ApprovalFlowMessageProps {
  stages: ApprovalStage[];
  currentStage: number;
  requestId: string;
}

const stageVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  }),
};

const connectorVariants = {
  hidden: { scaleX: 0 },
  visible: (i: number) => ({
    scaleX: 1,
    transition: {
      delay: i * 0.15 + 0.2,
      duration: 0.3,
    },
  }),
};

export function ApprovalFlowMessage({
  stages,
  currentStage,
  requestId,
}: ApprovalFlowMessageProps) {
  const getStageIcon = (status: ApprovalStage['status']) => {
    switch (status) {
      case 'approved':
        return <Check className="w-4 h-4" />;
      case 'rejected':
        return <X className="w-4 h-4" />;
      case 'current':
        return <Clock className="w-4 h-4 animate-pulse" />;
      default:
        return <div className="w-2 h-2 rounded-full bg-current" />;
    }
  };

  const getStageColors = (status: ApprovalStage['status']) => {
    switch (status) {
      case 'approved':
        return 'bg-green-500 text-white border-green-500';
      case 'rejected':
        return 'bg-red-500 text-white border-red-500';
      case 'current':
        return 'bg-kpmg-blue text-white border-kpmg-blue';
      default:
        return 'bg-white text-gray-400 border-gray-300';
    }
  };

  const getConnectorColor = (index: number) => {
    if (index < currentStage) return 'bg-green-500';
    if (index === currentStage) return 'bg-kpmg-blue';
    return 'bg-gray-200';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-4">
        <span>Request #{requestId.slice(-6).toUpperCase()}</span>
        <span className="text-gray-400">•</span>
        <span className="text-kpmg-blue">Approval Workflow</span>
      </div>

      {/* Vertical flow for mobile-friendly display */}
      <div className="space-y-1">
        {stages.map((stage, index) => (
          <div key={stage.id}>
            <motion.div
              custom={index}
              initial="hidden"
              animate="visible"
              variants={stageVariants}
              className="flex items-center gap-4"
            >
              {/* Stage indicator */}
              <motion.div
                className={cn(
                  'w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300',
                  getStageColors(stage.status)
                )}
                whileHover={{ scale: 1.1 }}
              >
                {getStageIcon(stage.status)}
              </motion.div>

              {/* Stage info */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900">{stage.name}</span>
                  {stage.status === 'current' && (
                    <span className="px-2 py-0.5 bg-kpmg-blue/10 text-kpmg-blue text-xs font-medium rounded-full">
                      In Progress
                    </span>
                  )}
                  {stage.status === 'approved' && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      Approved
                    </span>
                  )}
                  {stage.status === 'rejected' && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                      Rejected
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">{stage.approver}</p>
                {stage.timestamp && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(stage.timestamp).toLocaleString()}
                  </p>
                )}
              </div>

              {/* Arrow */}
              {index < stages.length - 1 && (
                <ChevronRight className="w-5 h-5 text-gray-300" />
              )}
            </motion.div>

            {/* Connector line */}
            {index < stages.length - 1 && (
              <motion.div
                custom={index}
                initial="hidden"
                animate="visible"
                variants={connectorVariants}
                className={cn(
                  'w-0.5 h-6 ml-5 origin-top',
                  getConnectorColor(index)
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Progress</span>
          <span className="font-medium text-gray-900">
            {stages.filter((s) => s.status === 'approved').length} of{' '}
            {stages.length} completed
          </span>
        </div>
        <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${(stages.filter((s) => s.status === 'approved').length / stages.length) * 100}%`,
            }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="h-full bg-green-500 rounded-full"
          />
        </div>
      </div>
    </div>
  );
}
