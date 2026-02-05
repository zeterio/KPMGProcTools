// ==========================================
// Action Registry for Commander AI
// Central dispatcher for all UI actions
// ==========================================

export type ActionType =
  | 'navigate'
  | 'setFilter'
  | 'createIntakeRequest'
  | 'updateIntakeRequest'
  | 'openObligationDetail'
  | 'markObligationComplete'
  | 'markObligationInProgress'
  | 'sendObligationReminder'
  | 'triggerExtraction'
  | 'createRfpDraft'
  | 'updateConfig'
  | 'showToast';

export interface AppAction {
  type: ActionType;
  payload: Record<string, unknown>;
}

export interface ActionResult {
  success: boolean;
  message: string;
  data?: unknown;
}

export type ActionHandler = (payload: Record<string, unknown>) => Promise<ActionResult>;

// Registry of action handlers
const handlers = new Map<ActionType, ActionHandler>();

// Track which actions are registered (for context awareness)
const registeredActions = new Set<ActionType>();

/**
 * Register an action handler
 * Pages/components register handlers for actions they can handle
 */
export function registerAction(type: ActionType, handler: ActionHandler): () => void {
  handlers.set(type, handler);
  registeredActions.add(type);
  
  // Return cleanup function for useEffect
  return () => {
    handlers.delete(type);
    registeredActions.delete(type);
  };
}

/**
 * Execute an action through the registry
 */
export async function executeAction(action: AppAction): Promise<ActionResult> {
  const handler = handlers.get(action.type);
  
  if (!handler) {
    return {
      success: false,
      message: `No handler registered for action: ${action.type}`,
    };
  }
  
  try {
    return await handler(action.payload);
  } catch (error) {
    console.error(`Error executing action ${action.type}:`, error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Get list of currently available actions
 * Used to inform the AI what actions it can take
 */
export function getAvailableActions(): ActionType[] {
  return Array.from(registeredActions);
}

/**
 * Check if an action is available
 */
export function isActionAvailable(type: ActionType): boolean {
  return registeredActions.has(type);
}

/**
 * Parse action from AI response
 * Looks for ```action blocks in the response
 */
export function parseActionFromResponse(content: string): { text: string; action: AppAction | null } {
  const actionMatch = content.match(/```action\n([\s\S]*?)\n```/);
  
  if (!actionMatch) {
    return { text: content, action: null };
  }
  
  try {
    const actionData = JSON.parse(actionMatch[1]);
    const action: AppAction = {
      type: actionData.action || actionData.type,
      payload: { ...actionData },
    };
    // Remove the action type from payload since it's in the type field
    delete action.payload.action;
    delete action.payload.type;
    
    // Remove the action block from text for display
    const text = content.replace(actionMatch[0], '').trim();
    
    return { text, action };
  } catch (error) {
    console.error('Failed to parse action:', error);
    return { text: content, action: null };
  }
}

/**
 * Get action descriptions for AI context
 */
export function getActionDescriptions(): string {
  const descriptions: Record<ActionType, string> = {
    navigate: 'Navigate to a page. Payload: { path: string, filter?: object }',
    setFilter: 'Set filters on current page. Payload: { store: string, filter: object }',
    createIntakeRequest: 'Create a new intake request. Payload: { title, description, category, requestor, department, budget, currency, urgency }',
    updateIntakeRequest: 'Update an existing intake request. Payload: { id: string, updates: object }',
    openObligationDetail: 'Open obligation detail panel. Payload: { id: string }',
    markObligationComplete: 'Mark obligation as complete. Payload: { id: string }',
    markObligationInProgress: 'Mark obligation as in progress. Payload: { id: string }',
    sendObligationReminder: 'Send reminder for obligation. Payload: { id: string }',
    triggerExtraction: 'Extract obligations from a document. Payload: { documentContent?: string }',
    createRfpDraft: 'Create a new RFP draft. Payload: { title, category, scope, timeline, budget, requirements }',
    updateConfig: 'Update configuration. Payload: { store: string, config: object }',
    showToast: 'Show a notification toast. Payload: { message: string, type?: "success" | "error" | "info" }',
  };
  
  const available = getAvailableActions();
  return available
    .map((action) => `- ${action}: ${descriptions[action]}`)
    .join('\n');
}
