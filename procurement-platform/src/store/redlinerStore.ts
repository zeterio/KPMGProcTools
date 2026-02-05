import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RedlinerConfig, DraftContract, Redline } from '@/types';
import { defaultRedlinerConfig } from '@/data/seed-data';
import { generateId } from '@/lib/design-system';

interface RedlinerStore {
  // Configuration
  config: RedlinerConfig;
  
  // Transactional data
  contracts: DraftContract[];
  
  // Config actions
  updateConfig: (updates: Partial<RedlinerConfig>) => void;
  setAggressiveness: (level: 'conservative' | 'moderate' | 'aggressive') => void;
  toggleFocusArea: (area: keyof RedlinerConfig['focusAreas']) => void;
  setRiskTolerance: (level: 'low' | 'medium' | 'high') => void;
  addClause: (clause: { name: string; category: string; content: string }) => void;
  updateClause: (id: string, updates: Partial<{ name: string; category: string; content: string }>) => void;
  deleteClause: (id: string) => void;
  
  // Contract actions
  uploadContract: (name: string, content: string) => DraftContract;
  updateContract: (id: string, updates: Partial<DraftContract>) => void;
  setContractRedlines: (id: string, redlines: Redline[], riskScore: number) => void;
  deleteContract: (id: string) => void;
  approveContract: (id: string) => void;
  rejectContract: (id: string) => void;
  
  // Reset
  resetConfig: () => void;
  clearContracts: () => void;
}

export const useRedlinerStore = create<RedlinerStore>()(
  persist(
    (set, get) => ({
      // Initial state
      config: defaultRedlinerConfig,
      contracts: [],

      // Config actions
      updateConfig: (updates) =>
        set((state) => ({
          config: { ...state.config, ...updates },
        })),

      setAggressiveness: (level) =>
        set((state) => ({
          config: { ...state.config, aggressiveness: level },
        })),

      toggleFocusArea: (area) =>
        set((state) => ({
          config: {
            ...state.config,
            focusAreas: {
              ...state.config.focusAreas,
              [area]: !state.config.focusAreas[area],
            },
          },
        })),

      setRiskTolerance: (level) =>
        set((state) => ({
          config: { ...state.config, riskTolerance: level },
        })),

      addClause: (clause) =>
        set((state) => ({
          config: {
            ...state.config,
            clauseLibrary: [
              ...state.config.clauseLibrary,
              { ...clause, id: generateId() },
            ],
          },
        })),

      updateClause: (id, updates) =>
        set((state) => ({
          config: {
            ...state.config,
            clauseLibrary: state.config.clauseLibrary.map((clause) =>
              clause.id === id ? { ...clause, ...updates } : clause
            ),
          },
        })),

      deleteClause: (id) =>
        set((state) => ({
          config: {
            ...state.config,
            clauseLibrary: state.config.clauseLibrary.filter((clause) => clause.id !== id),
          },
        })),

      // Contract actions
      uploadContract: (name, content) => {
        const newContract: DraftContract = {
          id: generateId(),
          name,
          originalContent: content,
          redlinedContent: '',
          redlines: [],
          status: 'uploaded',
          uploadedAt: new Date().toISOString(),
          riskScore: 0,
        };

        set((state) => ({
          contracts: [newContract, ...state.contracts],
        }));

        return newContract;
      },

      updateContract: (id, updates) =>
        set((state) => ({
          contracts: state.contracts.map((contract) =>
            contract.id === id ? { ...contract, ...updates } : contract
          ),
        })),

      setContractRedlines: (id, redlines, riskScore) =>
        set((state) => ({
          contracts: state.contracts.map((contract) =>
            contract.id === id
              ? {
                  ...contract,
                  redlines,
                  riskScore,
                  status: 'reviewed',
                  reviewedAt: new Date().toISOString(),
                }
              : contract
          ),
        })),

      deleteContract: (id) =>
        set((state) => ({
          contracts: state.contracts.filter((contract) => contract.id !== id),
        })),

      approveContract: (id) =>
        set((state) => ({
          contracts: state.contracts.map((contract) =>
            contract.id === id ? { ...contract, status: 'approved' } : contract
          ),
        })),

      rejectContract: (id) =>
        set((state) => ({
          contracts: state.contracts.map((contract) =>
            contract.id === id ? { ...contract, status: 'rejected' } : contract
          ),
        })),

      // Reset
      resetConfig: () =>
        set({
          config: defaultRedlinerConfig,
        }),

      clearContracts: () =>
        set({
          contracts: [],
        }),
    }),
    {
      name: 'kpmg-procurement-redliner',
    }
  )
);
