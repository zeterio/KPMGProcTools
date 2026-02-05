// ==========================================
// KPMG Design System - Animation Presets & Utilities
// Premium Production-Grade Motion
// ==========================================

import { Variants, Transition } from 'framer-motion';

// ==========================================
// Timing Constants - Fast & Snappy
// ==========================================

// Premium easing functions
export const easing = {
  // Smooth deceleration - for elements entering
  outExpo: [0.16, 1, 0.3, 1] as const,
  // Smooth acceleration/deceleration - for transforms
  inOutQuart: [0.76, 0, 0.24, 1] as const,
  // Quick start, slow end - for UI feedback
  outQuart: [0.25, 1, 0.5, 1] as const,
  // Subtle spring - for interactive elements
  spring: [0.34, 1.56, 0.64, 1] as const,
  // Standard smooth - default for most interactions
  smooth: [0.4, 0, 0.2, 1] as const,
} as const;

// Duration presets (in seconds) - Faster, snappier
export const duration = {
  instant: 0.1,
  fast: 0.15,
  normal: 0.2,
  slow: 0.3,
  slower: 0.4,
} as const;

// ==========================================
// Base Transitions
// ==========================================

export const smoothTransition: Transition = {
  duration: duration.normal,
  ease: easing.outExpo,
};

export const springTransition: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 30,
};

// ==========================================
// Animation Variants - Refined & Professional
// ==========================================

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: duration.normal, ease: easing.outQuart }
  },
  exit: { 
    opacity: 0,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

export const slideUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: duration.slow, ease: easing.outExpo }
  },
  exit: { 
    opacity: 0, 
    y: 4,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

export const slideIn: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: duration.normal, ease: easing.outExpo }
  },
  exit: { 
    opacity: 0, 
    x: -6,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: 12 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: duration.normal, ease: easing.outExpo }
  },
  exit: { 
    opacity: 0, 
    x: 6,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: duration.normal, ease: easing.outExpo }
  },
  exit: { 
    opacity: 0, 
    scale: 0.98,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

// Stagger container - Fast timing
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02
    }
  }
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 4 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

// Card hover animation - Premium multi-layered shadows
export const cardHover: Variants = {
  initial: { 
    boxShadow: '0 0 0 1px rgba(0,51,141,0.02), 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,51,141,0.04), 0 12px 24px rgba(0,51,141,0.06)'
  },
  hover: { 
    boxShadow: '0 0 0 1px rgba(0,51,141,0.04), 0 2px 4px rgba(0,0,0,0.02), 0 8px 16px rgba(0,51,141,0.06), 0 24px 48px rgba(0,51,141,0.08)',
    transition: { duration: duration.normal, ease: easing.smooth }
  },
  tap: { 
    boxShadow: '0 0 0 1px rgba(0,51,141,0.02), 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,51,141,0.04), 0 12px 24px rgba(0,51,141,0.06)',
    transition: { duration: duration.instant }
  }
};

// Interactive card with subtle lift - Premium
export const cardInteractive: Variants = {
  initial: { 
    y: 0,
    boxShadow: '0 0 0 1px rgba(0,51,141,0.02), 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,51,141,0.04), 0 12px 24px rgba(0,51,141,0.06)'
  },
  hover: { 
    y: -1,
    boxShadow: '0 0 0 1px rgba(0,51,141,0.04), 0 2px 4px rgba(0,0,0,0.02), 0 8px 16px rgba(0,51,141,0.06), 0 24px 48px rgba(0,51,141,0.08)',
    transition: { duration: duration.normal, ease: easing.smooth }
  },
  tap: { 
    y: 0,
    boxShadow: '0 0 0 1px rgba(0,51,141,0.02), 0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,51,141,0.04), 0 12px 24px rgba(0,51,141,0.06)',
    transition: { duration: duration.instant }
  }
};

// Button press animation
export const buttonPress: Variants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1,
    transition: { duration: duration.fast }
  },
  tap: { 
    scale: 0.98,
    transition: { duration: duration.fast }
  }
};

// Progress/flow animation for approval stages - Refined
export const flowStage: Variants = {
  inactive: { 
    scale: 1, 
    backgroundColor: '#E8EAED',
    transition: { duration: duration.normal, ease: easing.smooth }
  },
  active: { 
    scale: 1.05, 
    backgroundColor: '#00338D',
    transition: { duration: duration.slow, ease: easing.outExpo }
  },
  complete: { 
    scale: 1, 
    backgroundColor: '#059669',
    transition: { duration: duration.normal, ease: easing.smooth }
  }
};

// Chat message animation - Refined
export const chatMessage: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: duration.normal, ease: easing.outExpo }
  }
};

// Modal/overlay animation - Apple-grade
export const modalOverlay: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: duration.normal, ease: easing.smooth }
  },
  exit: { 
    opacity: 0,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

export const modalContent: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: duration.slow, ease: easing.outExpo }
  },
  exit: { 
    opacity: 0, 
    y: 8, 
    scale: 0.98,
    transition: { duration: duration.fast, ease: easing.smooth }
  }
};

// Drawer/Panel animation
export const drawerSlide: Variants = {
  hidden: { x: '100%', opacity: 0.8 },
  visible: { 
    x: 0, 
    opacity: 1,
    transition: { duration: duration.slow, ease: easing.outExpo }
  },
  exit: { 
    x: '100%', 
    opacity: 0.8,
    transition: { duration: duration.normal, ease: easing.inOutQuart }
  }
};

// Nav item indicator
export const navIndicator: Variants = {
  inactive: {
    width: 0,
    opacity: 0,
    transition: { duration: duration.fast }
  },
  active: {
    width: '100%',
    opacity: 1,
    transition: { duration: duration.normal, ease: easing.outExpo }
  }
};

// Tooltip animation
export const tooltip: Variants = {
  hidden: { opacity: 0, y: 4, scale: 0.96 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: duration.fast, ease: easing.outQuart }
  },
  exit: { 
    opacity: 0, 
    y: 2, 
    scale: 0.98,
    transition: { duration: 0.1 }
  }
};

// ==========================================
// Utility Functions
// ==========================================

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // General statuses
    pending: 'bg-amber-100 text-amber-800',
    'in-progress': 'bg-blue-100 text-blue-800',
    'in-review': 'bg-purple-100 text-purple-800',
    completed: 'bg-green-100 text-green-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    overdue: 'bg-red-100 text-red-800',
    'at-risk': 'bg-orange-100 text-orange-800',
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    uploaded: 'bg-gray-100 text-gray-800',
    analyzing: 'bg-purple-100 text-purple-800',
    reviewed: 'bg-green-100 text-green-800',
    published: 'bg-green-100 text-green-800',
    review: 'bg-amber-100 text-amber-800',
    current: 'bg-kpmg-blue text-white',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-amber-100 text-amber-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800',
  };
  return colors[priority] || 'bg-gray-100 text-gray-800';
}

export function getRiskColor(risk: string): string {
  const colors: Record<string, string> = {
    low: 'text-green-600',
    medium: 'text-amber-600',
    high: 'text-red-600',
  };
  return colors[risk] || 'text-gray-600';
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getDaysUntilDue(dueDate: string): number | null {
  const due = new Date(dueDate);
  // Validate date - return null if invalid to prevent NaN display
  if (isNaN(due.getTime())) return null;
  const now = new Date();
  const diffTime = due.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getDueDateStatus(dueDate: string): 'overdue' | 'critical' | 'warning' | 'ok' | 'unknown' {
  const daysUntil = getDaysUntilDue(dueDate);
  if (daysUntil === null) return 'unknown';
  if (daysUntil < 0) return 'overdue';
  if (daysUntil <= 3) return 'critical';
  if (daysUntil <= 7) return 'warning';
  return 'ok';
}

export function isValidDate(dateString: string): boolean {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

export function formatRelativeDate(dueDate: string): string {
  const daysUntil = getDaysUntilDue(dueDate);
  if (daysUntil === null) return 'No due date';
  if (daysUntil < 0) return `${Math.abs(daysUntil)} day${Math.abs(daysUntil) !== 1 ? 's' : ''} overdue`;
  if (daysUntil === 0) return 'Due today';
  if (daysUntil === 1) return 'Due tomorrow';
  if (daysUntil <= 7) return `Due in ${daysUntil} days`;
  if (daysUntil <= 30) return `Due in ${Math.ceil(daysUntil / 7)} week${Math.ceil(daysUntil / 7) !== 1 ? 's' : ''}`;
  return `Due in ${Math.ceil(daysUntil / 30)} month${Math.ceil(daysUntil / 30) !== 1 ? 's' : ''}`;
}

export function getTimeframeBucket(dueDate: string): 'overdue' | 'today' | 'thisWeek' | 'thisMonth' | 'later' | 'noDueDate' {
  const daysUntil = getDaysUntilDue(dueDate);
  if (daysUntil === null) return 'noDueDate';
  if (daysUntil < 0) return 'overdue';
  if (daysUntil === 0) return 'today';
  if (daysUntil <= 7) return 'thisWeek';
  if (daysUntil <= 30) return 'thisMonth';
  return 'later';
}
