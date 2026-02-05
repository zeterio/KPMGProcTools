import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Message, MessageContent } from '@/types';
import { generateId } from '@/lib/design-system';

interface CommanderState {
  // UI State
  isOpen: boolean;
  isExpanded: boolean;
  
  // Context
  currentPath: string;
  
  // Messages (Commander has its own message history)
  messages: Message[];
  
  // Pending action results to show
  lastActionResult: {
    success: boolean;
    message: string;
    timestamp: string;
  } | null;
}

interface CommanderActions {
  // UI actions
  toggle: () => void;
  open: () => void;
  close: () => void;
  expand: () => void;
  collapse: () => void;
  
  // Context actions
  setCurrentPath: (path: string) => void;
  
  // Message actions
  addMessage: (content: MessageContent, role: 'user' | 'assistant' | 'system') => void;
  clearMessages: () => void;
  
  // Action result
  setActionResult: (result: { success: boolean; message: string } | null) => void;
}

type CommanderStore = CommanderState & CommanderActions;

export const useCommanderStore = create<CommanderStore>()(
  persist(
    (set) => ({
      // Initial state - Commander is always visible
      isOpen: true,
      isExpanded: false,
      currentPath: '/',
      messages: [],
      lastActionResult: null,

      // UI actions
      toggle: () =>
        set((state) => ({
          isOpen: !state.isOpen,
          isExpanded: false,
        })),

      open: () =>
        set({
          isOpen: true,
        }),

      close: () =>
        set({
          isOpen: false,
          isExpanded: false,
        }),

      expand: () =>
        set({
          isExpanded: true,
        }),

      collapse: () =>
        set({
          isExpanded: false,
        }),

      // Context actions
      setCurrentPath: (path) =>
        set({
          currentPath: path,
        }),

      // Message actions
      addMessage: (content, role) =>
        set((state) => {
          const message: Message = {
            id: generateId(),
            role,
            content,
            timestamp: new Date().toISOString(),
            agent: undefined, // Commander is its own agent
          };
          return {
            messages: [...state.messages, message],
          };
        }),

      clearMessages: () =>
        set({
          messages: [],
          lastActionResult: null,
        }),

      // Action result
      setActionResult: (result) =>
        set({
          lastActionResult: result
            ? { ...result, timestamp: new Date().toISOString() }
            : null,
        }),
    }),
    {
      name: 'kpmg-procurement-commander',
      partialize: (state) => ({
        messages: state.messages,
        // Don't persist UI state - always start closed
      }),
    }
  )
);

// Helper hook to get Commander messages
export function useCommanderMessages() {
  return useCommanderStore((state) => state.messages);
}
