import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';
import { Message, MessageContent, DocumentContext } from '@/types';
import { generateId } from '@/lib/design-system';

// Extended agent type includes 'general' for the unified assistant
export type UnifiedAgentType = 'general' | 'intake' | 'rfp' | 'redliner' | 'obligations';

// Chat session for history sidebar
export interface ChatSession {
  id: string;
  title: string;
  agent: UnifiedAgentType;
  createdAt: string;
  updatedAt: string;
  preview: string; // First message preview
}

// Active UI state for embedded agent UIs
export interface ActiveUIState {
  agent: UnifiedAgentType;
  component: string;
  data: Record<string, unknown>;
  messageId: string;
}

// File attachment
export interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  content?: string; // Base64 or text content
}

// Per-agent messages type
type PerAgentMessages = Record<UnifiedAgentType, Message[]>;

const initialMessages: PerAgentMessages = {
  general: [],
  intake: [],
  rfp: [],
  redliner: [],
  obligations: [],
};

interface UnifiedChatState {
  // Per-agent message storage
  messages: PerAgentMessages;
  
  // Session management (per-agent)
  sessions: ChatSession[];
  currentSessionId: string | null;
  
  // Agent selection
  selectedAgent: UnifiedAgentType;
  
  // UI state
  isLoading: boolean;
  isChatExpanded: boolean;
  
  // Active embedded UI (for agent-specific components)
  activeUI: ActiveUIState | null;
  
  // File attachments for current message
  pendingAttachments: FileAttachment[];
  
  // Nav drawer state
  isNavDrawerOpen: boolean;
}

interface UnifiedChatActions {
  // Agent selection
  setSelectedAgent: (agent: UnifiedAgentType) => void;
  
  // Message actions - now per-agent
  addMessage: (content: MessageContent, role: 'user' | 'assistant' | 'system', documentContext?: DocumentContext) => void;
  addMessageWithContext: (content: MessageContent, role: 'user' | 'assistant' | 'system', documentContext: DocumentContext) => string;
  updateMessage: (messageId: string, content: MessageContent) => void;
  setMessageDocumentContext: (messageId: string, documentContext: DocumentContext) => void;
  clearMessages: () => void;
  clearAgentMessages: (agent: UnifiedAgentType) => void;
  
  // Session management
  createSession: (title?: string) => string;
  switchSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;
  updateSessionTitle: (sessionId: string, title: string) => void;
  
  // UI state
  setLoading: (loading: boolean) => void;
  setActiveUI: (ui: ActiveUIState | null) => void;
  setChatExpanded: (expanded: boolean) => void;
  toggleChatExpanded: () => void;
  
  // Nav drawer
  setNavDrawerOpen: (open: boolean) => void;
  toggleNavDrawer: () => void;
  
  // Attachments
  addAttachment: (attachment: FileAttachment) => void;
  removeAttachment: (attachmentId: string) => void;
  clearAttachments: () => void;
}

type UnifiedChatStore = UnifiedChatState & UnifiedChatActions;

export const useUnifiedChatStore = create<UnifiedChatStore>()(
  persist(
    (set, get) => ({
      // Initial state
      messages: initialMessages,
      sessions: [],
      currentSessionId: null,
      selectedAgent: 'general',
      isLoading: false,
      isChatExpanded: false,
      activeUI: null,
      pendingAttachments: [],
      isNavDrawerOpen: false,

      // Agent selection
      setSelectedAgent: (agent) =>
        set({ selectedAgent: agent }),

      // Message actions - now operates on per-agent messages
      addMessage: (content, role, documentContext) =>
        set((state) => {
          const agent = state.selectedAgent;
          const message: Message = {
            id: generateId(),
            role,
            content,
            timestamp: new Date().toISOString(),
            agent: agent === 'general' ? undefined : agent as 'intake' | 'rfp' | 'redliner' | 'obligations',
            documentContext,
          };
          
          // Update session preview if this is the first user message
          const sessions = [...state.sessions];
          if (state.currentSessionId && role === 'user') {
            const sessionIndex = sessions.findIndex(s => s.id === state.currentSessionId);
            if (sessionIndex >= 0) {
              const contentText = typeof content === 'string' 
                ? content 
                : content.type === 'text' 
                  ? content.content 
                  : 'New message';
              
              // Update title if it's the default
              if (sessions[sessionIndex].title === 'New Chat' && state.messages[agent].length === 0) {
                sessions[sessionIndex].title = contentText.slice(0, 50) + (contentText.length > 50 ? '...' : '');
              }
              sessions[sessionIndex].preview = contentText.slice(0, 100);
              sessions[sessionIndex].updatedAt = new Date().toISOString();
            }
          }
          
          return {
            messages: {
              ...state.messages,
              [agent]: [...state.messages[agent], message],
            },
            sessions,
          };
        }),

      // Add message and return the message ID (for linking document context to AI response)
      addMessageWithContext: (content, role, documentContext) => {
        const messageId = generateId();
        set((state) => {
          const agent = state.selectedAgent;
          const message: Message = {
            id: messageId,
            role,
            content,
            timestamp: new Date().toISOString(),
            agent: agent === 'general' ? undefined : agent as 'intake' | 'rfp' | 'redliner' | 'obligations',
            documentContext,
          };
          
          const sessions = [...state.sessions];
          if (state.currentSessionId && role === 'user') {
            const sessionIndex = sessions.findIndex(s => s.id === state.currentSessionId);
            if (sessionIndex >= 0) {
              const contentText = typeof content === 'string' 
                ? content 
                : content.type === 'text' 
                  ? content.content 
                  : 'New message';
              
              if (sessions[sessionIndex].title === 'New Chat' && state.messages[agent].length === 0) {
                sessions[sessionIndex].title = contentText.slice(0, 50) + (contentText.length > 50 ? '...' : '');
              }
              sessions[sessionIndex].preview = contentText.slice(0, 100);
              sessions[sessionIndex].updatedAt = new Date().toISOString();
            }
          }
          
          return {
            messages: {
              ...state.messages,
              [agent]: [...state.messages[agent], message],
            },
            sessions,
          };
        });
        return messageId;
      },

      updateMessage: (messageId, content) =>
        set((state) => {
          const agent = state.selectedAgent;
          return {
            messages: {
              ...state.messages,
              [agent]: state.messages[agent].map((msg) =>
                msg.id === messageId ? { ...msg, content } : msg
              ),
            },
          };
        }),

      // Set document context on a message (for linking AI response to original document)
      setMessageDocumentContext: (messageId, documentContext) =>
        set((state) => {
          const agent = state.selectedAgent;
          return {
            messages: {
              ...state.messages,
              [agent]: state.messages[agent].map((msg) =>
                msg.id === messageId ? { ...msg, documentContext } : msg
              ),
            },
          };
        }),

      clearMessages: () =>
        set((state) => ({
          messages: {
            ...state.messages,
            [state.selectedAgent]: [],
          },
          activeUI: null,
        })),

      clearAgentMessages: (agent) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [agent]: [],
          },
        })),

      // Session management
      createSession: (title) => {
        const sessionId = generateId();
        const session: ChatSession = {
          id: sessionId,
          title: title || 'New Chat',
          agent: get().selectedAgent,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          preview: '',
        };
        
        set((state) => ({
          sessions: [session, ...state.sessions],
          currentSessionId: sessionId,
          activeUI: null,
        }));
        
        return sessionId;
      },

      switchSession: (sessionId) => {
        const session = get().sessions.find(s => s.id === sessionId);
        if (session) {
          set({
            currentSessionId: sessionId,
            selectedAgent: session.agent,
            activeUI: null,
          });
        }
      },

      deleteSession: (sessionId) =>
        set((state) => {
          const sessions = state.sessions.filter(s => s.id !== sessionId);
          const isCurrentSession = state.currentSessionId === sessionId;
          
          return {
            sessions,
            currentSessionId: isCurrentSession ? (sessions[0]?.id || null) : state.currentSessionId,
          };
        }),

      updateSessionTitle: (sessionId, title) =>
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? { ...s, title, updatedAt: new Date().toISOString() } : s
          ),
        })),

      // UI state
      setLoading: (loading) =>
        set({ isLoading: loading }),

      setActiveUI: (ui) =>
        set({ activeUI: ui }),

      setChatExpanded: (expanded) =>
        set({ isChatExpanded: expanded }),

      toggleChatExpanded: () =>
        set((state) => ({ isChatExpanded: !state.isChatExpanded })),

      // Nav drawer
      setNavDrawerOpen: (open) =>
        set({ isNavDrawerOpen: open }),

      toggleNavDrawer: () =>
        set((state) => ({ isNavDrawerOpen: !state.isNavDrawerOpen })),

      // Attachments
      addAttachment: (attachment) =>
        set((state) => ({
          pendingAttachments: [...state.pendingAttachments, attachment],
        })),

      removeAttachment: (attachmentId) =>
        set((state) => ({
          pendingAttachments: state.pendingAttachments.filter(a => a.id !== attachmentId),
        })),

      clearAttachments: () =>
        set({ pendingAttachments: [] }),
    }),
    {
      name: 'kpmg-unified-chat',
      partialize: (state) => ({
        sessions: state.sessions,
        selectedAgent: state.selectedAgent,
        messages: state.messages, // Now persists per-agent messages
      }),
      // Merge persisted state with initial state to handle new agent types
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<UnifiedChatState>;
        return {
          ...currentState,
          ...persisted,
          // Ensure all agent message arrays exist by merging with initialMessages
          messages: {
            ...initialMessages,
            ...(persisted.messages || {}),
          },
        };
      },
    }
  )
);

// Helper hooks
export function useCurrentAgentMessages() {
  return useUnifiedChatStore((state) => state.messages[state.selectedAgent] ?? []);
}

export function useChatExpanded() {
  return useUnifiedChatStore(
    useShallow((state) => ({
      isExpanded: state.isChatExpanded,
      setExpanded: state.setChatExpanded,
      toggle: state.toggleChatExpanded,
    }))
  );
}
