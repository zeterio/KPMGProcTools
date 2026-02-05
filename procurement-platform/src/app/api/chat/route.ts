import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPTS, AgentType } from '@/lib/ai/prompts';

// Validate API key at module load time
const apiKey = process.env.ANTHROPIC_API_KEY;

// Initialize Anthropic client only if API key exists
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  agent: AgentType;
  context?: {
    // Optional context for the agent
    config?: Record<string, unknown>;
    documentContent?: string;
    currentData?: Record<string, unknown>;
  };
}

export async function POST(request: NextRequest) {
  try {
    // Validate API key first before any processing
    if (!apiKey || !anthropic) {
      console.error('Anthropic API key is not configured');
      return NextResponse.json(
        { 
          error: 'AI service is not configured. Please add your ANTHROPIC_API_KEY to .env.local',
          code: 'API_KEY_MISSING'
        },
        { status: 503 }
      );
    }

    const body: ChatRequest = await request.json();
    const { messages, agent, context } = body;

    // Validate request body
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required and must not be empty', code: 'INVALID_REQUEST' },
        { status: 400 }
      );
    }

    if (!agent) {
      return NextResponse.json(
        { error: 'Agent type is required', code: 'INVALID_REQUEST' },
        { status: 400 }
      );
    }

    // Get system prompt for the agent
    let systemPrompt = SYSTEM_PROMPTS[agent] || SYSTEM_PROMPTS.general;

    // Add context to system prompt if provided
    if (context) {
      if (context.config) {
        systemPrompt += `\n\nCURRENT CONFIGURATION:\n${JSON.stringify(context.config, null, 2)}`;
      }
      if (context.documentContent) {
        systemPrompt += `\n\nDOCUMENT TO ANALYZE:\n${context.documentContent}`;
      }
      if (context.currentData) {
        systemPrompt += `\n\nCURRENT DATA CONTEXT:\n${JSON.stringify(context.currentData, null, 2)}`;
      }
    }

    // Convert messages to Anthropic format
    const anthropicMessages = messages.map((msg) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));

    // Call Anthropic API
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt,
      messages: anthropicMessages,
    });

    // Extract the response content
    const responseContent = response.content[0];
    if (responseContent.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    // Try to parse as JSON, with fallback extraction from markdown code blocks
    let parsedResponse;
    const rawText = responseContent.text.trim();
    
    // First, try direct JSON parse
    try {
      parsedResponse = JSON.parse(rawText);
    } catch {
      // If direct parse fails, try to extract JSON from markdown code blocks
      // Matches ```json ... ``` or ``` ... ```
      const jsonCodeBlockMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/);
      
      if (jsonCodeBlockMatch) {
        try {
          parsedResponse = JSON.parse(jsonCodeBlockMatch[1].trim());
        } catch {
          // If extraction also fails, wrap as text
          parsedResponse = {
            type: 'text',
            content: rawText,
          };
        }
      } else {
        // No code block found, try to find JSON object/array in the text
        // Look for content that starts with { or [ and extract it
        const jsonObjectMatch = rawText.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
        
        if (jsonObjectMatch) {
          try {
            parsedResponse = JSON.parse(jsonObjectMatch[1]);
          } catch {
            // Final fallback: wrap as text
            parsedResponse = {
              type: 'text',
              content: rawText,
            };
          }
        } else {
          // No JSON found at all, wrap as text
          parsedResponse = {
            type: 'text',
            content: rawText,
          };
        }
      }
    }

    return NextResponse.json({
      success: true,
      response: parsedResponse,
      usage: response.usage,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    
    if (error instanceof Anthropic.APIError) {
      // Handle specific Anthropic API errors with user-friendly messages
      let userMessage = 'AI service error';
      let code = 'API_ERROR';
      
      if (error.status === 401) {
        userMessage = 'Invalid API key. Please check your ANTHROPIC_API_KEY configuration.';
        code = 'INVALID_API_KEY';
      } else if (error.status === 429) {
        userMessage = 'AI service is busy. Please try again in a moment.';
        code = 'RATE_LIMITED';
      } else if (error.status === 500 || error.status === 503) {
        userMessage = 'AI service is temporarily unavailable. Please try again later.';
        code = 'SERVICE_UNAVAILABLE';
      } else {
        userMessage = `AI service error: ${error.message}`;
      }
      
      return NextResponse.json(
        { error: userMessage, code, details: error.message },
        { status: error.status || 500 }
      );
    }

    // Handle other errors
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return NextResponse.json(
      { error: errorMessage, code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
