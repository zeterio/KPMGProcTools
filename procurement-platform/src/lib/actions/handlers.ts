// ==========================================
// Built-in Action Handlers
// Core handlers that don't require page registration
// ==========================================

import { registerAction, ActionResult } from './registry';

// Navigation handler will be initialized with router in Commander component
let navigationHandler: ((path: string, options?: { filter?: Record<string, unknown> }) => Promise<void>) | null = null;

export function setNavigationHandler(
  handler: (path: string, options?: { filter?: Record<string, unknown> }) => Promise<void>
) {
  navigationHandler = handler;
}

/**
 * Initialize built-in handlers
 * Called once when Commander mounts
 */
export function initializeBuiltInHandlers() {
  // Navigate action
  registerAction('navigate', async (payload): Promise<ActionResult> => {
    const { path, filter } = payload as { path: string; filter?: Record<string, unknown> };
    
    if (!navigationHandler) {
      return {
        success: false,
        message: 'Navigation handler not initialized',
      };
    }
    
    if (!path) {
      return {
        success: false,
        message: 'No path provided for navigation',
      };
    }
    
    try {
      await navigationHandler(path, { filter });
      return {
        success: true,
        message: `Navigated to ${path}${filter ? ' with filters applied' : ''}`,
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to navigate: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  });

  // Show toast action (will be connected to toast provider)
  registerAction('showToast', async (payload): Promise<ActionResult> => {
    const { message, type = 'info' } = payload as { message: string; type?: 'success' | 'error' | 'info' };
    
    // Toast will be handled by the Commander component through a callback
    console.log(`Toast [${type}]: ${message}`);
    
    return {
      success: true,
      message: `Notification shown: ${message}`,
    };
  });
}

// Store-specific filter setters - to be initialized by pages
type FilterSetter = (filter: Record<string, unknown>) => void;
const filterSetters = new Map<string, FilterSetter>();

export function registerFilterSetter(store: string, setter: FilterSetter) {
  filterSetters.set(store, setter);
}

export function unregisterFilterSetter(store: string) {
  filterSetters.delete(store);
}

export function getFilterSetter(store: string): FilterSetter | undefined {
  return filterSetters.get(store);
}
