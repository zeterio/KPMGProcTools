'use client';

import { cn } from '@/lib/utils';

interface TextMessageProps {
  content: string;
  className?: string;
}

export function TextMessage({ content, className }: TextMessageProps) {
  // Simple markdown-like parsing for basic formatting
  const formatContent = (text: string) => {
    // Guard against undefined/null content
    if (!text) return null;
    
    // Handle line breaks
    const lines = text.split('\n');
    
    return lines.map((line, index) => {
      // Handle bullet points
      if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
        return (
          <li key={index} className="ml-4 text-sm text-gray-700">
            {line.replace(/^[-•]\s*/, '')}
          </li>
        );
      }
      
      // Handle numbered lists
      const numberedMatch = line.match(/^\d+\.\s/);
      if (numberedMatch) {
        return (
          <li key={index} className="ml-4 text-sm text-gray-700 list-decimal">
            {line.replace(/^\d+\.\s*/, '')}
          </li>
        );
      }
      
      // Handle bold text **text**
      let processedLine = line.replace(
        /\*\*(.*?)\*\*/g,
        '<strong class="font-semibold">$1</strong>'
      );
      
      // Handle italic text *text*
      processedLine = processedLine.replace(
        /\*(.*?)\*/g,
        '<em>$1</em>'
      );
      
      // Regular paragraph
      if (line.trim()) {
        return (
          <p
            key={index}
            className="text-sm text-gray-700"
            dangerouslySetInnerHTML={{ __html: processedLine }}
          />
        );
      }
      
      // Empty line = spacing
      return <br key={index} />;
    });
  };

  return (
    <div className={cn('space-y-2', className)}>
      {formatContent(content)}
    </div>
  );
}
