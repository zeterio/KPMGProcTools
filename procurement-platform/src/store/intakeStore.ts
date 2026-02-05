import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  IntakeConfig,
  IntakeRequest,
  RoutingRule,
  CatalogItem,
  ApprovalStage,
} from '@/types';
import { defaultIntakeConfig } from '@/data/seed-data';
import { generateId } from '@/lib/design-system';

interface IntakeStore {
  // Configuration
  config: IntakeConfig;
  
  // Transactional data
  requests: IntakeRequest[];
  
  // Config actions
  updateConfig: (updates: Partial<IntakeConfig>) => void;
  addRoutingRule: (rule: RoutingRule) => void;
  updateRoutingRule: (id: string, updates: Partial<RoutingRule>) => void;
  deleteRoutingRule: (id: string) => void;
  addCatalogItem: (item: CatalogItem) => void;
  updateCatalogItem: (id: string, updates: Partial<CatalogItem>) => void;
  deleteCatalogItem: (id: string) => void;
  updateApprovalStages: (stages: ApprovalStage[]) => void;
  
  // Request actions
  createRequest: (request: Omit<IntakeRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'currentApprovalStage' | 'approvalStages'>) => IntakeRequest;
  updateRequest: (id: string, updates: Partial<IntakeRequest>) => void;
  deleteRequest: (id: string) => void;
  advanceApproval: (requestId: string) => void;
  rejectRequest: (requestId: string, reason?: string) => void;
  
  // Reset
  resetConfig: () => void;
  clearRequests: () => void;
}

export const useIntakeStore = create<IntakeStore>()(
  persist(
    (set, get) => ({
      // Initial state
      config: defaultIntakeConfig,
      requests: [],

      // Config actions
      updateConfig: (updates) =>
        set((state) => ({
          config: { ...state.config, ...updates },
        })),

      addRoutingRule: (rule) =>
        set((state) => ({
          config: {
            ...state.config,
            routingRules: [...state.config.routingRules, rule],
          },
        })),

      updateRoutingRule: (id, updates) =>
        set((state) => ({
          config: {
            ...state.config,
            routingRules: state.config.routingRules.map((rule) =>
              rule.id === id ? { ...rule, ...updates } : rule
            ),
          },
        })),

      deleteRoutingRule: (id) =>
        set((state) => ({
          config: {
            ...state.config,
            routingRules: state.config.routingRules.filter((rule) => rule.id !== id),
          },
        })),

      addCatalogItem: (item) =>
        set((state) => ({
          config: {
            ...state.config,
            catalogItems: [...state.config.catalogItems, item],
          },
        })),

      updateCatalogItem: (id, updates) =>
        set((state) => ({
          config: {
            ...state.config,
            catalogItems: state.config.catalogItems.map((item) =>
              item.id === id ? { ...item, ...updates } : item
            ),
          },
        })),

      deleteCatalogItem: (id) =>
        set((state) => ({
          config: {
            ...state.config,
            catalogItems: state.config.catalogItems.filter((item) => item.id !== id),
          },
        })),

      updateApprovalStages: (stages) =>
        set((state) => ({
          config: {
            ...state.config,
            approvalStages: stages,
          },
        })),

      // Request actions
      createRequest: (requestData) => {
        const state = get();
        const now = new Date().toISOString();
        
        // Generate approval stages based on budget
        const stages: ApprovalStage[] = state.config.approvalStages.map((stage, index) => ({
          ...stage,
          id: generateId(),
          status: index === 0 ? 'current' : 'pending',
        }));

        const newRequest: IntakeRequest = {
          id: generateId(),
          ...requestData,
          status: 'submitted',
          currentApprovalStage: 0,
          approvalStages: stages,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          requests: [newRequest, ...state.requests],
        }));

        return newRequest;
      },

      updateRequest: (id, updates) =>
        set((state) => ({
          requests: state.requests.map((request) =>
            request.id === id
              ? { ...request, ...updates, updatedAt: new Date().toISOString() }
              : request
          ),
        })),

      deleteRequest: (id) =>
        set((state) => ({
          requests: state.requests.filter((request) => request.id !== id),
        })),

      advanceApproval: (requestId) =>
        set((state) => {
          const request = state.requests.find((r) => r.id === requestId);
          if (!request) return state;

          const updatedStages = request.approvalStages.map((stage, index) => {
            if (index === request.currentApprovalStage) {
              return { ...stage, status: 'approved' as const, timestamp: new Date().toISOString() };
            }
            if (index === request.currentApprovalStage + 1) {
              return { ...stage, status: 'current' as const };
            }
            return stage;
          });

          const nextStage = request.currentApprovalStage + 1;
          const isFullyApproved = nextStage >= request.approvalStages.length;

          return {
            requests: state.requests.map((r) =>
              r.id === requestId
                ? {
                    ...r,
                    approvalStages: updatedStages,
                    currentApprovalStage: nextStage,
                    status: isFullyApproved ? 'approved' : 'in-review',
                    updatedAt: new Date().toISOString(),
                  }
                : r
            ),
          };
        }),

      rejectRequest: (requestId, reason) =>
        set((state) => {
          const request = state.requests.find((r) => r.id === requestId);
          if (!request) return state;

          const updatedStages = request.approvalStages.map((stage, index) => {
            if (index === request.currentApprovalStage) {
              return { ...stage, status: 'rejected' as const, timestamp: new Date().toISOString() };
            }
            return stage;
          });

          return {
            requests: state.requests.map((r) =>
              r.id === requestId
                ? {
                    ...r,
                    approvalStages: updatedStages,
                    status: 'rejected',
                    updatedAt: new Date().toISOString(),
                  }
                : r
            ),
          };
        }),

      // Reset
      resetConfig: () =>
        set({
          config: defaultIntakeConfig,
        }),

      clearRequests: () =>
        set({
          requests: [],
        }),
    }),
    {
      name: 'kpmg-procurement-intake',
    }
  )
);
