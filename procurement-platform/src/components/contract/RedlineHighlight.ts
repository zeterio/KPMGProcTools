import { Mark, mergeAttributes } from '@tiptap/core';

export interface RedlineHighlightOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    redlineHighlight: {
      setRedlineHighlight: (attributes: { 
        redlineId: string; 
        riskLevel: 'low' | 'medium' | 'high';
      }) => ReturnType;
      unsetRedlineHighlight: () => ReturnType;
    };
  }
}

export const RedlineHighlight = Mark.create<RedlineHighlightOptions>({
  name: 'redlineHighlight',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      redlineId: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-redline-id'),
        renderHTML: (attributes) => {
          if (!attributes.redlineId) return {};
          return { 'data-redline-id': attributes.redlineId };
        },
      },
      riskLevel: {
        default: 'medium',
        parseHTML: (element) => element.getAttribute('data-risk-level'),
        renderHTML: (attributes) => {
          return { 'data-risk-level': attributes.riskLevel };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'mark[data-redline-id]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const riskLevel = HTMLAttributes['data-risk-level'] || 'medium';
    
    const riskClasses: Record<string, string> = {
      high: 'bg-red-200 hover:bg-red-300 border-b-2 border-red-500',
      medium: 'bg-amber-200 hover:bg-amber-300 border-b-2 border-amber-500',
      low: 'bg-gray-200 hover:bg-gray-300 border-b-2 border-gray-400',
    };

    return [
      'mark',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        class: `cursor-pointer rounded-sm px-0.5 transition-all ${riskClasses[riskLevel] || riskClasses.medium}`,
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setRedlineHighlight:
        (attributes) =>
        ({ commands }) => {
          return commands.setMark(this.name, attributes);
        },
      unsetRedlineHighlight:
        () =>
        ({ commands }) => {
          return commands.unsetMark(this.name);
        },
    };
  },
});
