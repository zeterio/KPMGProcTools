'use client';

import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Bold, Italic, Underline as UnderlineIcon, AlignLeft, AlignCenter, AlignJustify, List, ListOrdered, Heading1, Heading2, Undo, Redo } from 'lucide-react';
import { Redline } from '@/types';
import { cn } from '@/lib/utils';
import { RedlineHighlight } from './RedlineHighlight';

interface ContractEditorProps {
  content: string;
  redlines: Redline[];
  documentName?: string;
  onContentChange?: (content: string) => void;
  onAcceptSuggestion?: (redlineId: string) => void;
  onDismissSuggestion?: (redlineId: string) => void;
  selectedRedlineId?: string | null;
  onRedlineSelect?: (redlineId: string | null) => void;
}

// Convert markdown-style content to HTML for TipTap
function markdownToHtml(markdown: string): string {
  if (!markdown) return '';
  
  let html = markdown;
  
  // Escape HTML entities first
  html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  
  // Convert headings
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  
  // Convert bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  html = html.replace(/_(.+?)_/g, '<em>$1</em>');
  
  // Convert bullet lists
  const bulletListRegex = /^([-•]\s.+(\n|$))+/gm;
  html = html.replace(bulletListRegex, (match) => {
    const items = match.split('\n')
      .filter(line => line.trim())
      .map(line => `<li>${line.replace(/^[-•]\s*/, '')}</li>`)
      .join('');
    return `<ul>${items}</ul>`;
  });
  
  // Convert numbered lists
  const numberedListRegex = /^(\d+\.\s.+(\n|$))+/gm;
  html = html.replace(numberedListRegex, (match) => {
    const items = match.split('\n')
      .filter(line => line.trim())
      .map(line => `<li>${line.replace(/^\d+\.\s*/, '')}</li>`)
      .join('');
    return `<ol>${items}</ol>`;
  });
  
  // Convert paragraphs (lines that aren't already wrapped)
  const lines = html.split('\n');
  const processedLines: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Skip if already HTML tag or empty
    if (!trimmed) {
      processedLines.push('<p></p>');
    } else if (trimmed.startsWith('<h') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol') || trimmed.startsWith('<li') || trimmed.startsWith('</')) {
      processedLines.push(line);
    } else {
      processedLines.push(`<p>${line}</p>`);
    }
  }
  
  html = processedLines.join('');
  
  // Clean up empty paragraphs that are adjacent
  html = html.replace(/(<p><\/p>)+/g, '<p></p>');
  
  return html;
}

// Toolbar button component
function ToolbarButton({ 
  onClick, 
  isActive, 
  disabled,
  children, 
  title 
}: { 
  onClick: () => void; 
  isActive?: boolean; 
  disabled?: boolean;
  children: React.ReactNode; 
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'p-1.5 rounded hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
        isActive && 'bg-gray-200 text-kpmg-blue'
      )}
    >
      {children}
    </button>
  );
}

// Editor toolbar
function EditorToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;

  return (
    <div className="flex items-center gap-1 flex-wrap">
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive('bold')}
        title="Bold (Ctrl+B)"
      >
        <Bold className="w-4 h-4" />
      </ToolbarButton>
      
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive('italic')}
        title="Italic (Ctrl+I)"
      >
        <Italic className="w-4 h-4" />
      </ToolbarButton>
      
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        isActive={editor.isActive('underline')}
        title="Underline (Ctrl+U)"
      >
        <UnderlineIcon className="w-4 h-4" />
      </ToolbarButton>
      
      <div className="w-px h-5 bg-gray-300 mx-1" />
      
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        isActive={editor.isActive('heading', { level: 1 })}
        title="Heading 1"
      >
        <Heading1 className="w-4 h-4" />
      </ToolbarButton>
      
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive('heading', { level: 2 })}
        title="Heading 2"
      >
        <Heading2 className="w-4 h-4" />
      </ToolbarButton>
      
      <div className="w-px h-5 bg-gray-300 mx-1" />
      
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        isActive={editor.isActive({ textAlign: 'left' })}
        title="Align Left"
      >
        <AlignLeft className="w-4 h-4" />
      </ToolbarButton>
      
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        isActive={editor.isActive({ textAlign: 'center' })}
        title="Align Center"
      >
        <AlignCenter className="w-4 h-4" />
      </ToolbarButton>
      
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
        isActive={editor.isActive({ textAlign: 'justify' })}
        title="Justify"
      >
        <AlignJustify className="w-4 h-4" />
      </ToolbarButton>
      
      <div className="w-px h-5 bg-gray-300 mx-1" />
      
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive('bulletList')}
        title="Bullet List"
      >
        <List className="w-4 h-4" />
      </ToolbarButton>
      
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive('orderedList')}
        title="Numbered List"
      >
        <ListOrdered className="w-4 h-4" />
      </ToolbarButton>
      
      <div className="w-px h-5 bg-gray-300 mx-1" />
      
      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        title="Undo (Ctrl+Z)"
      >
        <Undo className="w-4 h-4" />
      </ToolbarButton>
      
      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        title="Redo (Ctrl+Y)"
      >
        <Redo className="w-4 h-4" />
      </ToolbarButton>
    </div>
  );
}

export function ContractEditor({
  content,
  redlines,
  documentName,
  onContentChange,
  selectedRedlineId,
  onRedlineSelect,
}: ContractEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const lastExternalContent = useRef<string>(content);
  const isInternalUpdate = useRef(false);
  
  // Convert markdown to HTML
  const htmlContent = markdownToHtml(content);
  
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Placeholder.configure({
        placeholder: 'Start typing your contract...',
      }),
      RedlineHighlight,
    ],
    content: htmlContent,
    immediatelyRender: false, // Required for Next.js SSR
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[800px] contract-editor',
      },
    },
    onUpdate: ({ editor }) => {
      if (onContentChange) {
        isInternalUpdate.current = true;
        onContentChange(editor.getHTML());
      }
    },
  });

  // Sync editor content when content prop changes from external source (e.g., accepting suggestion)
  useEffect(() => {
    if (!editor) return;
    
    // Skip if this was an internal update (user typing)
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      lastExternalContent.current = content;
      return;
    }
    
    // Only update if content actually changed from external source
    if (content !== lastExternalContent.current) {
      lastExternalContent.current = content;
      const newHtml = markdownToHtml(content);
      editor.commands.setContent(newHtml);
    }
  }, [editor, content]);

  // Apply redline highlights when editor is ready and redlines change
  useEffect(() => {
    if (!editor || !redlines.length) return;

    // Clear existing highlights first
    editor.commands.unsetRedlineHighlight();
    
    const editorText = editor.getText();
    const normalize = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const normalizedEditorText = normalize(editorText);
    
    // Apply highlights for each redline
    redlines.forEach((redline) => {
      const normalizedSearch = normalize(redline.originalText);
      const searchIndex = normalizedEditorText.indexOf(normalizedSearch);
      
      if (searchIndex !== -1) {
        // Find the actual position in the editor
        // This is a simplified approach - for more accuracy, we'd need to traverse the document
        const searchText = redline.originalText;
        
        // Try to find and highlight the text
        const { state } = editor;
        const { doc } = state;
        let foundFrom = -1;
        let foundTo = -1;
        
        doc.descendants((node, pos) => {
          if (node.isText && foundFrom === -1) {
            const text = node.text || '';
            const normalizedNodeText = normalize(text);
            const idx = normalizedNodeText.indexOf(normalizedSearch);
            
            if (idx !== -1) {
              // Map the normalized index back to actual position
              let actualIdx = 0;
              let normIdx = 0;
              let inWhitespace = false;
              
              for (let i = 0; i < text.length && normIdx < idx; i++) {
                if (/\s/.test(text[i])) {
                  if (!inWhitespace) {
                    normIdx++;
                    inWhitespace = true;
                  }
                } else {
                  normIdx++;
                  inWhitespace = false;
                }
                actualIdx = i + 1;
              }
              
              // Find end position similarly
              let endIdx = actualIdx;
              let searchLen = 0;
              inWhitespace = false;
              
              for (let i = actualIdx; i < text.length && searchLen < normalizedSearch.length; i++) {
                if (/\s/.test(text[i])) {
                  if (!inWhitespace) {
                    searchLen++;
                    inWhitespace = true;
                  }
                } else {
                  searchLen++;
                  inWhitespace = false;
                }
                endIdx = i + 1;
              }
              
              foundFrom = pos + actualIdx;
              foundTo = pos + endIdx;
            }
          }
        });
        
        if (foundFrom !== -1 && foundTo !== -1) {
          editor
            .chain()
            .setTextSelection({ from: foundFrom, to: foundTo })
            .setRedlineHighlight({ 
              redlineId: redline.id, 
              riskLevel: redline.riskLevel 
            })
            .run();
        }
      }
    });
    
    // Reset selection
    editor.commands.blur();
  }, [editor, redlines]);

  // Handle clicking on highlighted text - notify parent to expand in IssuesPanel
  useEffect(() => {
    if (!editor || !editorContainerRef.current) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const mark = target.closest('mark[data-redline-id]');
      
      if (mark) {
        const redlineId = mark.getAttribute('data-redline-id');
        if (redlineId && onRedlineSelect) {
          onRedlineSelect(redlineId);
        }
      }
    };

    const editorElement = editorContainerRef.current;
    editorElement.addEventListener('click', handleClick);
    
    return () => {
      editorElement.removeEventListener('click', handleClick);
    };
  }, [editor, onRedlineSelect]);

  // Handle external selection from IssuesPanel - scroll highlight into view with pulse effect
  useEffect(() => {
    if (!selectedRedlineId || !editorContainerRef.current) return;

    // Find the mark element in the editor
    const mark = editorContainerRef.current.querySelector(`mark[data-redline-id="${selectedRedlineId}"]`);

    if (mark) {
      // Scroll the mark into view
      mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Add a brief pulse effect
      mark.classList.add('ring-2', 'ring-offset-2', 'ring-gray-500');
      setTimeout(() => {
        mark.classList.remove('ring-2', 'ring-offset-2', 'ring-gray-500');
      }, 1500);
    }
  }, [selectedRedlineId]);

  if (!content) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 bg-gray-50">
        <div className="text-center">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No document loaded</p>
          <p className="text-sm mt-1">Upload a PDF or paste contract text</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full bg-slate-50/50">
      <div className="h-full flex flex-col">
        {/* Toolbar - Only visible when editing */}
        <AnimatePresence>
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
              className="flex-shrink-0 bg-white/80 backdrop-blur-sm border-b border-gray-200/60 px-4 py-2.5 flex items-center overflow-hidden"
            >
              <EditorToolbar editor={editor} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Document Canvas */}
        <div className="flex-1 overflow-y-auto py-8 px-6 bg-gradient-to-b from-slate-50/50 to-slate-100/30">
          <div className="max-w-[816px] mx-auto">
            {/* Paper with premium shadow */}
            <div className="bg-white rounded-lg min-h-[1056px] document-paper">
              <div 
                ref={editorContainerRef} 
                className="px-16 py-12"
                onFocus={() => setIsEditing(true)}
                onBlur={(e) => {
                  // Only hide toolbar if focus moves outside the editor container
                  if (!editorContainerRef.current?.contains(e.relatedTarget as Node)) {
                    setIsEditing(false);
                  }
                }}
              >
                <EditorContent editor={editor} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
