// MCP client tests — prove the protocol layer works.

import { describe, it, expect } from 'vitest'
import { McpClient, InMemoryMcpTransport, type McpResponse } from './client.js'
import type { JsonValue } from '$core/canonical.js'
import { BlenderMcp, meshToBlender, blenderToMesh } from './blender.js'

/** Create a mock MCP server that responds to requests. */
function createMockServer(handlers: Record<string, (params: unknown) => unknown>) {
  const transport = new InMemoryMcpTransport(async (req): Promise<McpResponse> => {
    const handler = handlers[req.method]
    if (!handler) {
      return { jsonrpc: '2.0', id: req.id, error: { code: -32601, message: `unknown method: ${req.method}` } }
    }
    try {
      const result = handler(req.params ?? {})
      return { jsonrpc: '2.0', id: req.id, result: result as JsonValue }
    } catch (e) {
      return { jsonrpc: '2.0', id: req.id, error: { code: -32603, message: (e as Error).message } }
    }
  })
  return new McpClient(transport)
}

describe('McpClient', () => {
  it('lists tools from the server', async () => {
    const client = createMockServer({
      'tools/list': () => ({
        tools: [
          { name: 'get_scene', description: 'Get scene info', inputSchema: {} },
          { name: 'create_mesh', description: 'Create a mesh', inputSchema: {} },
        ],
      }),
    })
    const tools = await client.listTools()
    expect(tools.length).toBe(2)
    expect(tools[0]!.name).toBe('get_scene')
    expect(tools[1]!.name).toBe('create_mesh')
  })

  it('calls a tool with arguments', async () => {
    const client = createMockServer({
      'tools/call': (params: unknown) => {
        const p = params as { name: string; arguments: Record<string, unknown> }
        if (p.name === 'create_mesh') {
          return { success: true, object_name: p.arguments.name }
        }
        return null
      },
    })
    const result = await client.callTool('create_mesh', { name: 'Cube' })
    expect((result as Record<string, unknown>).success).toBe(true)
  })

  it('throws on tool error', async () => {
    const client = createMockServer({
      'tools/call': () => { throw new Error('tool failed') },
    })
    await expect(client.callTool('bad_tool', {})).rejects.toThrow()
  })

  it('lists resources', async () => {
    const client = createMockServer({
      'resources/list': () => ({
        resources: [{ uri: 'blender://scene', name: 'Scene', description: 'Current scene', mimeType: 'application/json' }],
      }),
    })
    const resources = await client.listResources()
    expect(resources.length).toBe(1)
    expect(resources[0]!.uri).toBe('blender://scene')
  })
})

describe('BlenderMcp', () => {
  const toolHandlers: Record<string, (args: Record<string, unknown>) => unknown> = {}
  const mockClient = createMockServer({
    'tools/call': (params: unknown) => {
      const p = params as { name: string; arguments: Record<string, unknown> }
      const handler = toolHandlers[p.name]
      if (!handler) throw new Error(`unknown tool: ${p.name}`)
      return handler(p.arguments)
    },
  })
  const blender = new BlenderMcp(mockClient)

  it('gets the scene', async () => {
    toolHandlers.get_scene = () => ({
      name: 'Scene',
      objects: [{ name: 'Cube', type: 'MESH', location: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 }, vertices: [0, 0, 0, 1, 0, 0, 0, 1, 0], faces: [0, 1, 2] }],
    })
    const scene = await blender.getScene()
    expect(scene.name).toBe('Scene')
    expect(scene.objects.length).toBe(1)
  })

  it('creates a mesh from Valoric geometry', async () => {
    let createdName = ''
    toolHandlers.create_mesh = (args: Record<string, unknown>) => {
      createdName = args.name as string
      return { success: true }
    }
    await blender.createMesh('MyMesh', [0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 2])
    expect(createdName).toBe('MyMesh')
  })

  it('clears the scene', async () => {
    let cleared = false
    toolHandlers.clear_scene = () => { cleared = true; return { success: true } }
    await blender.clearScene()
    expect(cleared).toBe(true)
  })

  it('exports to glTF', async () => {
    let exported = false
    toolHandlers.export_gltf = (args: Record<string, unknown>) => {
      if ((args.filepath as string).endsWith('.glb')) exported = true
      return { success: exported }
    }
    await blender.exportGltf('/tmp/scene.glb')
    expect(exported).toBe(true)
  })

  it('creates a NURBS surface', async () => {
    let createdName = ''
    toolHandlers.create_nurbs_surface = (args: Record<string, unknown>) => {
      createdName = args.name as string
      return { success: true }
    }
    const cps = [
      [{ position: { x: 0, y: 0, z: 0 }, weight: 1 }, { position: { x: 1, y: 0, z: 0 }, weight: 1 }],
      [{ position: { x: 0, y: 0, z: 1 }, weight: 1 }, { position: { x: 1, y: 0, z: 1 }, weight: 1 }],
    ]
    await blender.createNurbsSurface('NurbsSurf', cps, [0, 0, 1, 1], [0, 0, 1, 1], 1, 1)
    expect(createdName).toBe('NurbsSurf')
  })
})

describe('mesh conversion', () => {
  it('converts Valoric mesh to Blender format', () => {
    const mesh = {
      positions: [0, 0, 0, 1, 0, 0, 0, 1, 0],
      indices: [0, 1, 2],
      normals: [0, 0, 1, 0, 0, 1, 0, 0, 1],
    }
    const { vertices, faces } = meshToBlender(mesh)
    expect(vertices).toEqual([0, 0, 0, 1, 0, 0, 0, 1, 0])
    expect(faces).toEqual([0, 1, 2])
  })

  it('converts Blender object to Valoric mesh with computed normals', () => {
    const obj = {
      name: 'Cube',
      type: 'MESH' as const,
      location: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      vertices: [0, 0, 0, 1, 0, 0, 0, 1, 0],
      faces: [0, 1, 2],
    }
    const mesh = blenderToMesh(obj)
    expect(mesh.positions).toEqual([0, 0, 0, 1, 0, 0, 0, 1, 0])
    expect(mesh.indices).toEqual([0, 1, 2])
    expect(mesh.normals.length).toBe(9)
  })
})
