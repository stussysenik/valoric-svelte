// client.ts — MCP (Model Context Protocol) protocol client.
//
// MCP is the control channel between an LLM/tool and a host app. Blender
// exposes geometry, materials, and scene graph over MCP. This client
// implements the MCP protocol (2026-07-28 spec: stateless, request/response).
//
// The client is transport-agnostic: it can run over stdio (local Blender)
// or HTTP (remote Blender). For the web, we'll use HTTP via a backend relay.

import { type JsonValue } from '$core/canonical.js'

/** MCP protocol version (2026-07-28: stateless core). */
export const MCP_PROTOCOL_VERSION = '2026-07-28'

/** An MCP tool descriptor. */
export interface McpTool {
  readonly name: string
  readonly description: string
  readonly inputSchema: JsonValue
}

/** An MCP resource descriptor. */
export interface McpResource {
  readonly uri: string
  readonly name: string
  readonly description: string
  readonly mimeType: string
}

/** MCP request envelope. */
export interface McpRequest {
  readonly jsonrpc: '2.0'
  readonly id: number
  readonly method: string
  readonly params?: JsonValue
}

/** MCP response envelope. */
export interface McpResponse {
  readonly jsonrpc: '2.0'
  readonly id: number
  readonly result?: JsonValue
  readonly error?: { code: number; message: string }
}

/** Transport interface: send a request, receive a response. */
export interface McpTransport {
  send(request: McpRequest): Promise<McpResponse>
}

/**
 * MCP protocol client. Stateless: each request is independent.
 * The 2026-07-28 spec removed the handshake/session layer.
 */
export class McpClient {
  private nextId = 1

  constructor(private readonly transport: McpTransport) {}

  /** List available tools from the MCP server. */
  async listTools(): Promise<McpTool[]> {
    const res = await this.request('tools/list', {})
    const tools = (res.result as Record<string, JsonValue>)?.tools as JsonValue[]
    return (tools ?? []).map((t) => ({
      name: (t as Record<string, JsonValue>).name as string,
      description: (t as Record<string, JsonValue>).description as string,
      inputSchema: (t as Record<string, JsonValue>).inputSchema as JsonValue,
    }))
  }

  /** Call an MCP tool by name with arguments. */
  async callTool(name: string, args: Record<string, unknown>): Promise<JsonValue> {
    const res = await this.request('tools/call', { name, arguments: args })
    if (res.error) {
      throw new Error(`MCP tool error: ${res.error.message}`)
    }
    return res.result ?? null
  }

  /** List available resources from the MCP server. */
  async listResources(): Promise<McpResource[]> {
    const res = await this.request('resources/list', {})
    const resources = (res.result as Record<string, JsonValue>)?.resources as JsonValue[]
    return (resources ?? []).map((r) => ({
      uri: (r as Record<string, JsonValue>).uri as string,
      name: (r as Record<string, JsonValue>).name as string,
      description: (r as Record<string, JsonValue>).description as string,
      mimeType: (r as Record<string, JsonValue>).mimeType as string,
    }))
  }

  /** Read a resource by URI. */
  async readResource(uri: string): Promise<JsonValue> {
    const res = await this.request('resources/read', { uri })
    if (res.error) {
      throw new Error(`MCP resource error: ${res.error.message}`)
    }
    return res.result ?? null
  }

  private async request(method: string, params: Record<string, unknown>): Promise<McpResponse> {
    const id = this.nextId++
    const request: McpRequest = { jsonrpc: '2.0', id, method, params: params as unknown as JsonValue }
    return this.transport.send(request)
  }
}

/**
 * HTTP transport for MCP. Connects to an MCP server over HTTP POST.
 * The Blender MCP server runs locally; this is used via a backend relay.
 */
export class HttpMcpTransport implements McpTransport {
  constructor(private readonly baseUrl: string) {}

  async send(request: McpRequest): Promise<McpResponse> {
    const res = await fetch(`${this.baseUrl}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'MCP-Protocol-Version': MCP_PROTOCOL_VERSION,
        'Mcp-Method': request.method,
        'Mcp-Name': 'valoric',
      },
      body: JSON.stringify(request),
    })
    if (!res.ok) {
      throw new Error(`MCP HTTP error: ${res.status} ${res.statusText}`)
    }
    return res.json() as Promise<McpResponse>
  }
}

/**
 * In-memory transport for testing. Routes requests to a handler function.
 */
export class InMemoryMcpTransport implements McpTransport {
  constructor(private readonly handler: (request: McpRequest) => Promise<McpResponse>) {}

  async send(request: McpRequest): Promise<McpResponse> {
    return this.handler(request)
  }
}
