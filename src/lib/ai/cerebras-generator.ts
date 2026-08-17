// Cerebras generator — the live provider.
//
// Faithful port of valoric-flutter/lib/src/ai/cerebras_generator.dart. It talks
// to the Cerebras chat-completions endpoint and uses the parser as a judge: the
// model's output must pass both parser gates before it leaves this class. If a
// document is refused, the precise refusal (gate/path/msg) is fed back to the
// model as a correction turn, bounded by [maxRetries]. This self-correction loop
// is what makes live generation robust against the model drifting from the IR
// grammar — the prompt is the contract, the parser is the enforcer.
//
// The API key is read from import.meta.env (Vite client) — never hardcoded, and
// .env.local is gitignored, so the secret never reaches the repo.

import { parseApp } from '../core/parse.js'
import type { Generated, Generator, Prompt } from './types.js'
import { GenerationError } from './types.js'
import { paradigmById } from './system-prompts.ts'

export interface CerebrasOptions {
  /** Override the system prompt paradigm (defaults to the IR grammar). */
  readonly paradigmId?: string
  readonly baseUrl?: string
  readonly model?: string
  readonly maxRetries?: number
  readonly temperature?: number
  readonly maxTokens?: number
  readonly apiKey?: string
}

export class CerebrasGenerator implements Generator {
  readonly id = 'cerebras'
  private readonly apiKey: string
  private readonly baseUrl: string
  private readonly model: string
  private readonly maxRetries: number
  private readonly temperature: number
  private readonly maxTokens: number
  private readonly systemPrompt: string

  constructor(options: CerebrasOptions = {}) {
    const key = options.apiKey ?? import.meta.env.VITE_CEREBRAS_API_KEY
    if (!key) {
      throw new Error(
        'CerebrasGenerator: no API key. Set VITE_CEREBRAS_API_KEY in .env.local (see .env.local).',
      )
    }
    this.apiKey = key
    this.baseUrl = options.baseUrl ?? 'https://api.cerebras.ai/v1'
    this.model = options.model ?? 'llama3.1-8b'
    this.maxRetries = options.maxRetries ?? 3
    this.temperature = options.temperature ?? 0.2
    this.maxTokens = options.maxTokens ?? 4096

    const paradigm = options.paradigmId ? paradigmById(options.paradigmId) : undefined
    this.systemPrompt = paradigm?.systemPrompt ?? paradigmById('ir')!.systemPrompt
  }

  async generate(prompt: Prompt): Promise<Generated> {
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: buildUserMessage(prompt) },
    ]

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      const text = await this.chat(messages)
      const json = extractObject(text)
      const parsed = parseApp(json)
      if (parsed.ok) {
        return { json, attempts: attempt, fromCache: false }
      }
      // Feed the precise refusal back as a correction turn.
      messages.push({ role: 'assistant', content: text })
      messages.push({
        role: 'user',
        content:
          `That document was refused. Gate ${parsed.refusal.gate} at "${parsed.refusal.path}": ` +
          `${parsed.refusal.msg}. Re-read the IR grammar rules and output a corrected document ` +
          `that passes both gates.`,
      })
    }
    throw new GenerationError(
      `Generation refused after ${this.maxRetries} attempts. The last document did not pass the parser gates.`,
      { attempts: this.maxRetries },
    )
  }

  private async chat(
    messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  ): Promise<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      }),
    })
    if (!res.ok) {
      throw new GenerationError(`Cerebras HTTP ${res.status}: ${await res.text()}`, {})
    }
    const body = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const choices = body.choices
    if (!choices || choices.length === 0) {
      throw new GenerationError('Cerebras returned no choices.', {})
    }
    const content = choices[0]?.message?.content
    if (typeof content !== 'string') {
      throw new GenerationError('Cerebras returned no message content.', {})
    }
    return content
  }
}

// Brownfield: when there is a prior document, ask the model to iterate on it.
// Greenfield: the prompt text alone is the request. The provider is the only
// place that knows how to fold prior into the message — callers just pass Prompt.
function buildUserMessage(prompt: Prompt): string {
  const text = prompt.text.trim()
  if (!prompt.prior) return text
  return (
    `You are iterating on an existing Valoric document. Here is the current document JSON:\n\n` +
    `${prompt.prior}\n\n` +
    `Apply this change and output the FULL updated document JSON (no prose, no fences):\n\n${text}`
  )
}

// Pull the outermost balanced `{...}` out of whatever the model returned — it may
// wrap the document in prose or markdown fences. Returns it verbatim for parseApp.
function extractObject(text: string): string {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) {
    throw new GenerationError('Model output contained no JSON object.', {})
  }
  return text.substring(start, end + 1)
}
