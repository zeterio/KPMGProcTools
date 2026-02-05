import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  RfpConfig,
  DraftRfp,
  RfpSectionTemplate,
  EvaluationPreset,
  CategoryMapping,
} from '@/types';
import { defaultRfpConfig } from '@/data/seed-data';
import { generateId } from '@/lib/design-system';

interface RfpStore {
  // Configuration
  config: RfpConfig;
  
  // Transactional data
  rfps: DraftRfp[];
  
  // Config actions
  updateConfig: (updates: Partial<RfpConfig>) => void;
  addSectionTemplate: (template: Omit<RfpSectionTemplate, 'id'>) => void;
  updateSectionTemplate: (id: string, updates: Partial<RfpSectionTemplate>) => void;
  deleteSectionTemplate: (id: string) => void;
  reorderSectionTemplates: (templates: RfpSectionTemplate[]) => void;
  addEvaluationPreset: (preset: Omit<EvaluationPreset, 'id'>) => void;
  updateEvaluationPreset: (id: string, updates: Partial<EvaluationPreset>) => void;
  deleteEvaluationPreset: (id: string) => void;
  updateCategoryMappings: (mappings: CategoryMapping[]) => void;
  
  // RFP actions
  createRfp: (rfp: Omit<DraftRfp, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => DraftRfp;
  updateRfp: (id: string, updates: Partial<DraftRfp>) => void;
  deleteRfp: (id: string) => void;
  publishRfp: (id: string) => void;
  
  // Reset
  resetConfig: () => void;
  clearRfps: () => void;
}

export const useRfpStore = create<RfpStore>()(
  persist(
    (set, get) => ({
      // Initial state
      config: defaultRfpConfig,
      rfps: [],

      // Config actions
      updateConfig: (updates) =>
        set((state) => ({
          config: { ...state.config, ...updates },
        })),

      addSectionTemplate: (template) =>
        set((state) => ({
          config: {
            ...state.config,
            sectionTemplates: [
              ...state.config.sectionTemplates,
              { ...template, id: generateId() },
            ],
          },
        })),

      updateSectionTemplate: (id, updates) =>
        set((state) => ({
          config: {
            ...state.config,
            sectionTemplates: state.config.sectionTemplates.map((template) =>
              template.id === id ? { ...template, ...updates } : template
            ),
          },
        })),

      deleteSectionTemplate: (id) =>
        set((state) => ({
          config: {
            ...state.config,
            sectionTemplates: state.config.sectionTemplates.filter(
              (template) => template.id !== id
            ),
          },
        })),

      reorderSectionTemplates: (templates) =>
        set((state) => ({
          config: {
            ...state.config,
            sectionTemplates: templates,
          },
        })),

      addEvaluationPreset: (preset) =>
        set((state) => ({
          config: {
            ...state.config,
            evaluationPresets: [
              ...state.config.evaluationPresets,
              { ...preset, id: generateId() },
            ],
          },
        })),

      updateEvaluationPreset: (id, updates) =>
        set((state) => ({
          config: {
            ...state.config,
            evaluationPresets: state.config.evaluationPresets.map((preset) =>
              preset.id === id ? { ...preset, ...updates } : preset
            ),
          },
        })),

      deleteEvaluationPreset: (id) =>
        set((state) => ({
          config: {
            ...state.config,
            evaluationPresets: state.config.evaluationPresets.filter(
              (preset) => preset.id !== id
            ),
          },
        })),

      updateCategoryMappings: (mappings) =>
        set((state) => ({
          config: {
            ...state.config,
            categoryMappings: mappings,
          },
        })),

      // RFP actions
      createRfp: (rfpData) => {
        const now = new Date().toISOString();
        const newRfp: DraftRfp = {
          id: generateId(),
          ...rfpData,
          status: 'draft',
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          rfps: [newRfp, ...state.rfps],
        }));

        return newRfp;
      },

      updateRfp: (id, updates) =>
        set((state) => ({
          rfps: state.rfps.map((rfp) =>
            rfp.id === id
              ? { ...rfp, ...updates, updatedAt: new Date().toISOString() }
              : rfp
          ),
        })),

      deleteRfp: (id) =>
        set((state) => ({
          rfps: state.rfps.filter((rfp) => rfp.id !== id),
        })),

      publishRfp: (id) =>
        set((state) => ({
          rfps: state.rfps.map((rfp) =>
            rfp.id === id
              ? { ...rfp, status: 'published', updatedAt: new Date().toISOString() }
              : rfp
          ),
        })),

      // Reset
      resetConfig: () =>
        set({
          config: defaultRfpConfig,
        }),

      clearRfps: () =>
        set({
          rfps: [],
        }),
    }),
    {
      name: 'kpmg-procurement-rfp',
    }
  )
);
