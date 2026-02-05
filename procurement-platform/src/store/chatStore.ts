import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Message, AgentType, MessageContent } from '@/types';
import { generateId } from '@/lib/design-system';

interface ChatState {
  // Per-agent message history
  messages: Record<AgentType, Message[]>;
  
  // Current active agent
  currentAgent: AgentType | null;
  
  // Chat UI state
  isOpen: boolean;
  isMinimized: boolean;
}

interface ChatActions {
  // Message actions
  addMessage: (agent: AgentType, content: MessageContent, role: 'user' | 'assistant' | 'system') => void;
  clearMessages: (agent: AgentType) => void;
  clearAllMessages: () => void;
  
  // Agent actions
  setCurrentAgent: (agent: AgentType | null) => void;
  
  // UI actions
  toggleChat: () => void;
  openChat: () => void;
  closeChat: () => void;
  minimizeChat: () => void;
  maximizeChat: () => void;
}

type ChatStore = ChatState & ChatActions;

const initialMessages: Record<AgentType, Message[]> = {
  intake: [],
  redliner: [],
  rfp: [],
  obligations: [],
};

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      // Initial state
      messages: initialMessages,
      currentAgent: null,
      isOpen: false,
      isMinimized: false,

      // Message actions
      addMessage: (agent, content, role) =>
        set((state) => {
          const message: Message = {
            id: generateId(),
            role,
            content,
            timestamp: new Date().toISOString(),
            agent,
          };
          return {
            messages: {
              ...state.messages,
              [agent]: [...state.messages[agent], message],
            },
          };
        }),

      clearMessages: (agent) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [agent]: [],
          },
        })),

      clearAllMessages: () =>
        set({
          messages: initialMessages,
        }),

      // Agent actions
      setCurrentAgent: (agent) =>
        set({
          currentAgent: agent,
          isOpen: agent !== null,
          isMinimized: false,
        }),

      // UI actions
      toggleChat: () =>
        set((state) => ({
          isOpen: !state.isOpen,
          isMinimized: false,
        })),

      openChat: () =>
        set({
          isOpen: true,
          isMinimized: false,
        }),

      closeChat: () =>
        set({
          isOpen: false,
        }),

      minimizeChat: () =>
        set({
          isMinimized: true,
        }),

      maximizeChat: () =>
        set({
          isMinimized: false,
        }),
    }),
    {
      name: 'kpmg-procurement-chat',
      partialize: (state) => ({
        messages: state.messages,
        currentAgent: state.currentAgent,
      }),
    }
  )
);

// Helper hook to get messages for current agent
export function useCurrentAgentMessages() {
  const { messages, currentAgent } = useChatStore();
  return currentAgent ? messages[currentAgent] : [];
}
