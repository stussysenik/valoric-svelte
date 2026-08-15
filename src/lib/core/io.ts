// I/O — local-first save/load for documents and HTML export.
//
// Local-first law: the document lives on disk. These functions bridge the
// IR document to the user's filesystem via download (export) and file input
// (import). No server round-trip — the browser's download dialog IS the
// persistence layer for the prototype.

import type { App } from './ir.js'
import type { FoldState } from './fold.js'
import { parseApp } from './parse.js'
import { serializeApp } from './serialize.js'
import { emitHtml } from './emit-html.js'

// ---------------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------------

export interface ImportResult {
  readonly ok: boolean
  readonly app?: App
  readonly error?: string
}

/**
 * Import a .valoric.json file and parse it into an App.
 * Returns a typed result — never throws, never silently corrupts.
 */
export function importDocument(json: string): ImportResult {
  const parsed = parseApp(json)
  if (!parsed.ok) {
    return { ok: false, error: `${parsed.refusal.gate}: ${parsed.refusal.msg} at ${parsed.refusal.path}` }
  }
  return { ok: true, app: parsed.value }
}

/**
 * Read a File object and import it as a document.
 */
export async function importFromFile(file: File): Promise<ImportResult> {
  try {
    const text = await file.text()
    return importDocument(text)
  } catch (e) {
    return { ok: false, error: `Failed to read file: ${e instanceof Error ? e.message : String(e)}` }
  }
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

/**
 * Export the current document as a .valoric.json download.
 * The document IS the JSON — no transformation, no loss.
 */
export function exportDocument(app: App): void {
  const json = serializeApp(app)
  downloadFile(json, 'document.valoric.json', 'application/json')
}

/**
 * Export the current document as a self-contained HTML file.
 * This is the design-to-code moat: IR → production HTML.
 */
export function exportHtml(root: App['root'], state: FoldState | null): void {
  const { full } = emitHtml(root, state)
  downloadFile(full, 'page.html', 'text/html')
}

/**
 * Trigger a browser download of the given content.
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
