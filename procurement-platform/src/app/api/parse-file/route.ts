import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import mammoth from 'mammoth';

const apiKey = process.env.ANTHROPIC_API_KEY;
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const fileName = file.name.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    let text = '';

    if (fileName.endsWith('.pdf')) {
      // Use Claude to extract text from PDF
      if (!anthropic) {
        return NextResponse.json(
          { error: 'AI service not configured. Add ANTHROPIC_API_KEY to .env.local' },
          { status: 503 }
        );
      }

      const base64 = Buffer.from(arrayBuffer).toString('base64');

      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 16384,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: base64,
              },
            },
            {
              type: 'text',
              text: `Extract all text from this PDF document and format as clean Markdown that preserves the exact structure and formatting:

FORMATTING RULES (follow precisely):
1. HEADINGS:
   - Use # for document title (if present)
   - Use ## for main section headings (e.g., ## 1. DEFINITIONS, ## ARTICLE I)
   - Use ### for subsection headings (e.g., ### 1.1 Defined Terms)

2. TEXT FORMATTING:
   - Use **bold** for defined terms, party names, or emphasized text that appears bold in the PDF
   - Use _italic_ for text that appears italic in the PDF
   - Keep ALL CAPS text as ALL CAPS

3. LISTS:
   - Use numbered lists (1. 2. 3.) for numbered clauses/items
   - Use lettered lists (a. b. c.) for sub-items
   - Use bullet points (- ) for unordered lists
   - Indent nested lists appropriately

4. STRUCTURE:
   - Preserve paragraph breaks exactly as in the original
   - Keep section numbering (1., 1.1, 1.1.1, etc.) as in the original
   - Maintain indentation for quoted or indented text

5. CRITICAL:
   - Keep the EXACT original wording - do NOT paraphrase or summarize
   - Preserve all legal language precisely
   - Include all text, including headers, footers, and signature blocks

Return ONLY the Markdown-formatted document text. No commentary or explanation.`,
            },
          ],
        }],
      });

      text = response.content[0].type === 'text' ? response.content[0].text : '';
    } else if (fileName.endsWith('.docx')) {
      const buffer = Buffer.from(arrayBuffer);
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else if (fileName.endsWith('.txt') || fileName.endsWith('.md')) {
      text = Buffer.from(arrayBuffer).toString('utf-8');
    } else {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 });
    }

    if (!text?.trim()) {
      return NextResponse.json({ error: 'Could not extract text' }, { status: 400 });
    }

    return NextResponse.json({ success: true, text: text.trim() });
  } catch (error) {
    console.error('Parse error:', error);
    return NextResponse.json({ error: 'Failed to parse file' }, { status: 500 });
  }
}
