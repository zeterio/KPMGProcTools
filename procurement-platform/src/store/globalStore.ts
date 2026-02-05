import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ComplianceRule,
  Policy,
  Template,
  ReferenceData,
} from '@/types';
import {
  defaultComplianceRules,
  defaultPolicies,
  defaultTemplates,
  referenceData as defaultReferenceData,
} from '@/data/seed-data';

interface GlobalStore {
  // Data
  compliance: ComplianceRule[];
  policies: Policy[];
  templates: Template[];
  referenceData: ReferenceData;

  // Compliance Actions
  addComplianceRule: (rule: ComplianceRule) => void;
  updateComplianceRule: (id: string, updates: Partial<ComplianceRule>) => void;
  deleteComplianceRule: (id: string) => void;
  toggleComplianceRule: (id: string) => void;

  // Policy Actions
  addPolicy: (policy: Policy) => void;
  updatePolicy: (id: string, updates: Partial<Policy>) => void;
  deletePolicy: (id: string) => void;

  // Template Actions
  addTemplate: (template: Template) => void;
  updateTemplate: (id: string, updates: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;

  // Reference Data Actions
  updateReferenceData: (updates: Partial<ReferenceData>) => void;

  // Reset to defaults
  resetToDefaults: () => void;
}

export const useGlobalStore = create<GlobalStore>()(
  persist(
    (set) => ({
      // Initial state from seed data
      compliance: defaultComplianceRules,
      policies: defaultPolicies,
      templates: defaultTemplates,
      referenceData: defaultReferenceData,

      // Compliance Actions
      addComplianceRule: (rule) =>
        set((state) => ({
          compliance: [...state.compliance, rule],
        })),

      updateComplianceRule: (id, updates) =>
        set((state) => ({
          compliance: state.compliance.map((rule) =>
            rule.id === id ? { ...rule, ...updates } : rule
          ),
        })),

      deleteComplianceRule: (id) =>
        set((state) => ({
          compliance: state.compliance.filter((rule) => rule.id !== id),
        })),

      toggleComplianceRule: (id) =>
        set((state) => ({
          compliance: state.compliance.map((rule) =>
            rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
          ),
        })),

      // Policy Actions
      addPolicy: (policy) =>
        set((state) => ({
          policies: [...state.policies, policy],
        })),

      updatePolicy: (id, updates) =>
        set((state) => ({
          policies: state.policies.map((policy) =>
            policy.id === id ? { ...policy, ...updates } : policy
          ),
        })),

      deletePolicy: (id) =>
        set((state) => ({
          policies: state.policies.filter((policy) => policy.id !== id),
        })),

      // Template Actions
      addTemplate: (template) =>
        set((state) => ({
          templates: [...state.templates, template],
        })),

      updateTemplate: (id, updates) =>
        set((state) => ({
          templates: state.templates.map((template) =>
            template.id === id ? { ...template, ...updates } : template
          ),
        })),

      deleteTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((template) => template.id !== id),
        })),

      // Reference Data Actions
      updateReferenceData: (updates) =>
        set((state) => ({
          referenceData: { ...state.referenceData, ...updates },
        })),

      // Reset
      resetToDefaults: () =>
        set({
          compliance: defaultComplianceRules,
          policies: defaultPolicies,
          templates: defaultTemplates,
          referenceData: defaultReferenceData,
        }),
    }),
    {
      name: 'kpmg-procurement-global',
    }
  )
);
