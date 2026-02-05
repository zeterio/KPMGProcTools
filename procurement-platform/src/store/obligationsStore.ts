import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ObligationsConfig, Obligation } from '@/types';
import { defaultObligationsConfig } from '@/data/seed-data';
import { generateId, getDaysUntilDue } from '@/lib/design-system';

interface ObligationsStore {
  // Configuration
  config: ObligationsConfig;
  
  // Transactional data
  obligations: Obligation[];
  
  // Config actions
  updateConfig: (updates: Partial<ObligationsConfig>) => void;
  setAlertThresholds: (thresholds: ObligationsConfig['alertThresholds']) => void;
  setReminderSchedule: (schedule: ObligationsConfig['reminderSchedule']) => void;
  addDefaultOwner: (owner: { categoryId: string; ownerEmail: string; ownerName: string }) => void;
  removeDefaultOwner: (categoryId: string) => void;
  
  // Obligation actions
  addObligation: (obligation: Omit<Obligation, 'id' | 'reminders'>) => Obligation;
  addObligations: (obligations: Omit<Obligation, 'id' | 'reminders'>[]) => Obligation[];
  updateObligation: (id: string, updates: Partial<Obligation>) => void;
  deleteObligation: (id: string) => void;
  markComplete: (id: string) => void;
  markInProgress: (id: string) => void;
  addNote: (id: string, note: string) => void;
  sendReminder: (id: string) => void;
  
  // Bulk actions
  updateObligationStatuses: () => void; // Updates statuses based on due dates
  
  // Reset
  resetConfig: () => void;
  clearObligations: () => void;
}

export const useObligationsStore = create<ObligationsStore>()(
  persist(
    (set, get) => ({
      // Initial state
      config: defaultObligationsConfig,
      obligations: [],

      // Config actions
      updateConfig: (updates) =>
        set((state) => ({
          config: { ...state.config, ...updates },
        })),

      setAlertThresholds: (thresholds) =>
        set((state) => ({
          config: { ...state.config, alertThresholds: thresholds },
        })),

      setReminderSchedule: (schedule) =>
        set((state) => ({
          config: { ...state.config, reminderSchedule: schedule },
        })),

      addDefaultOwner: (owner) =>
        set((state) => ({
          config: {
            ...state.config,
            defaultOwners: [...state.config.defaultOwners, owner],
          },
        })),

      removeDefaultOwner: (categoryId) =>
        set((state) => ({
          config: {
            ...state.config,
            defaultOwners: state.config.defaultOwners.filter(
              (o) => o.categoryId !== categoryId
            ),
          },
        })),

      // Obligation actions
      addObligation: (obligationData) => {
        const newObligation: Obligation = {
          id: generateId(),
          ...obligationData,
          reminders: [],
        };

        set((state) => ({
          obligations: [newObligation, ...state.obligations],
        }));

        return newObligation;
      },

      addObligations: (obligationsData) => {
        const newObligations: Obligation[] = obligationsData.map((data) => ({
          id: generateId(),
          ...data,
          reminders: [],
        }));

        set((state) => ({
          obligations: [...newObligations, ...state.obligations],
        }));

        return newObligations;
      },

      updateObligation: (id, updates) =>
        set((state) => ({
          obligations: state.obligations.map((obligation) =>
            obligation.id === id ? { ...obligation, ...updates } : obligation
          ),
        })),

      deleteObligation: (id) =>
        set((state) => ({
          obligations: state.obligations.filter((o) => o.id !== id),
        })),

      markComplete: (id) =>
        set((state) => ({
          obligations: state.obligations.map((obligation) =>
            obligation.id === id
              ? {
                  ...obligation,
                  status: 'completed',
                  completedAt: new Date().toISOString(),
                }
              : obligation
          ),
        })),

      markInProgress: (id) =>
        set((state) => ({
          obligations: state.obligations.map((obligation) =>
            obligation.id === id
              ? { ...obligation, status: 'in-progress' }
              : obligation
          ),
        })),

      addNote: (id, note) =>
        set((state) => ({
          obligations: state.obligations.map((obligation) =>
            obligation.id === id
              ? { ...obligation, notes: [...obligation.notes, note] }
              : obligation
          ),
        })),

      sendReminder: (id) =>
        set((state) => ({
          obligations: state.obligations.map((obligation) =>
            obligation.id === id
              ? {
                  ...obligation,
                  reminders: [
                    ...obligation.reminders,
                    { sentAt: new Date().toISOString(), type: 'notification' as const },
                  ],
                }
              : obligation
          ),
        })),

      // Bulk actions
      updateObligationStatuses: () =>
        set((state) => {
          const { alertThresholds } = state.config;
          
          return {
            obligations: state.obligations.map((obligation) => {
              if (obligation.status === 'completed') return obligation;
              
              const daysUntil = getDaysUntilDue(obligation.dueDate);
              
              // Handle invalid dates - keep current status
              if (daysUntil === null) return obligation;
              
              let newStatus: Obligation['status'] = obligation.status;
              
              if (daysUntil < 0) {
                newStatus = 'overdue';
              } else if (daysUntil <= alertThresholds.critical) {
                newStatus = 'at-risk';
              } else if (obligation.status === 'overdue' || obligation.status === 'at-risk') {
                // Reset to pending if no longer overdue/at-risk
                newStatus = 'pending';
              }
              
              return newStatus !== obligation.status
                ? { ...obligation, status: newStatus }
                : obligation;
            }),
          };
        }),

      // Reset
      resetConfig: () =>
        set({
          config: defaultObligationsConfig,
        }),

      clearObligations: () =>
        set({
          obligations: [],
        }),
    }),
    {
      name: 'kpmg-procurement-obligations',
    }
  )
);

// Selector hooks
export function useObligationsByStatus(status: Obligation['status']) {
  const obligations = useObligationsStore((state) => state.obligations);
  return obligations.filter((o) => o.status === status);
}

export function useObligationsByContract(contractId: string) {
  const obligations = useObligationsStore((state) => state.obligations);
  return obligations.filter((o) => o.contractId === contractId);
}

export function useUpcomingObligations(days: number = 7) {
  const obligations = useObligationsStore((state) => state.obligations);
  return obligations.filter((o) => {
    if (o.status === 'completed') return false;
    const daysUntil = getDaysUntilDue(o.dueDate);
    // Handle null (invalid date) - exclude from upcoming
    if (daysUntil === null) return false;
    return daysUntil >= 0 && daysUntil <= days;
  });
}

export function useOverdueObligations() {
  const obligations = useObligationsStore((state) => state.obligations);
  return obligations.filter((o) => o.status === 'overdue');
}
