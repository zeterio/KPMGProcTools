'use client';

import { motion } from 'framer-motion';
import { ActionButton } from '@/types';
import { Button } from '@/components/ui';
import { staggerContainer, staggerItem } from '@/lib/design-system';

interface ActionButtonsMessageProps {
  actions: ActionButton[];
  onActionClick?: (actionId: string) => void;
}

export function ActionButtonsMessage({
  actions,
  onActionClick,
}: ActionButtonsMessageProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="flex flex-wrap gap-2"
    >
      {actions.map((action) => (
        <motion.div key={action.id} variants={staggerItem}>
          <Button
            variant={action.variant}
            size="sm"
            onClick={() => onActionClick?.(action.action)}
          >
            {action.label}
          </Button>
        </motion.div>
      ))}
    </motion.div>
  );
}
