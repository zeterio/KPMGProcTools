'use client';

import { motion } from 'framer-motion';
import { Sparkles, User } from 'lucide-react';
import { Message, MessageContent } from '@/types';
import { chatMessage } from '@/lib/design-system';
import { cn } from '@/lib/utils';

// Sub-renderers
import { TextMessage } from './renderers/TextMessage';
import { FormMessage } from './renderers/FormMessage';
import { ApprovalFlowMessage } from './renderers/ApprovalFlowMessage';
import { TableMessage } from './renderers/TableMessage';
import { DocumentMessage } from './renderers/DocumentMessage';
import { ActionButtonsMessage } from './renderers/ActionButtonsMessage';
import { LoadingMessage } from './renderers/LoadingMessage';

interface MessageRendererProps {
  message: Message;
  onFormSubmit?: (formId: string, values: Record<string, unknown>) => void;
  onActionClick?: (actionId: string) => void;
}

export function MessageRenderer({ message, onFormSubmit, onActionClick }: MessageRendererProps) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  // Parse content if it's a string (from Zustand store)
  let content: MessageContent;
  if (typeof message.content === 'string') {
    try {
      content = JSON.parse(message.content);
    } catch {
      content = { type: 'text', content: message.content };
    }
  } else {
    content = message.content;
  }

  // Render the appropriate component based on message type
  const renderContent = () => {
    switch (content.type) {
      case 'text':
        return <TextMessage content={content.content} />;
      case 'form':
        return (
          <div className="space-y-3">
            {(content as { message?: string }).message && (
              <TextMessage content={(content as { message?: string }).message!} />
            )}
            <FormMessage
              fields={content.fields}
              formId={content.formId}
              submitLabel={content.submitLabel}
              onSubmit={onFormSubmit}
            />
          </div>
        );
      case 'approval-flow':
        return (
          <ApprovalFlowMessage
            stages={content.stages}
            currentStage={content.currentStage}
            requestId={content.requestId}
          />
        );
      case 'table':
        return <TableMessage columns={content.columns} data={content.data} />;
      case 'document':
        return <DocumentMessage content={content.content} redlines={content.redlines} />;
      case 'action-buttons':
        return (
          <ActionButtonsMessage
            actions={content.actions}
            onActionClick={onActionClick}
          />
        );
      case 'loading':
        return <LoadingMessage content={content.content} />;
      default:
        return <TextMessage content="Unable to render this message type." />;
    }
  };

  if (isSystem) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={chatMessage}
        className="flex justify-center"
      >
        <div className="px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-600">
          {content.type === 'text' ? content.content : 'System message'}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={chatMessage}
      className={cn('flex items-start gap-3', isUser && 'flex-row-reverse')}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
          isUser ? 'bg-gray-200' : 'bg-kpmg-blue'
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-gray-600" />
        ) : (
          <Sparkles className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Message Bubble */}
      <div
        className={cn(
          'max-w-[85%] rounded-2xl shadow-sm',
          isUser
            ? 'bg-kpmg-blue text-white rounded-tr-sm'
            : 'bg-white rounded-tl-sm'
        )}
      >
        {isUser ? (
          <div className="px-4 py-3 text-sm">
            {content.type === 'text' ? content.content : 'User input'}
          </div>
        ) : (
          <div className="p-4">{renderContent()}</div>
        )}
      </div>
    </motion.div>
  );
}
