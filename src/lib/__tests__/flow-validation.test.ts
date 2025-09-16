import { describe, it, expect } from 'vitest'
import { 
  detectCircularDependencies, 
  findOrphanedNodes, 
  validateWorkflow,
  canAcceptIncoming 
} from '../flow-validation'
import { createMockNode, createMockEdge } from '../../test/utils'

describe('Flow Validation', () => {
  describe('detectCircularDependencies', () => {
    it('should detect no cycles in a linear workflow', () => {
      const nodes = [
        createMockNode({ id: 'start', type: 'start' }),
        createMockNode({ id: 'middle', type: 'emailNode' }),
        createMockNode({ id: 'end', type: 'end' })
      ]
      const edges = [
        createMockEdge({ source: 'start', target: 'middle' }),
        createMockEdge({ source: 'middle', target: 'end' })
      ]

      const cycles = detectCircularDependencies(nodes, edges)
      expect(cycles).toEqual([])
    })

    it('should detect a simple cycle', () => {
      const nodes = [
        createMockNode({ id: 'a', type: 'emailNode' }),
        createMockNode({ id: 'b', type: 'emailNode' })
      ]
      const edges = [
        createMockEdge({ source: 'a', target: 'b' }),
        createMockEdge({ source: 'b', target: 'a' })
      ]

      const cycles = detectCircularDependencies(nodes, edges)
      expect(cycles).toContain('a')
      expect(cycles).toContain('b')
    })

    it('should detect complex cycles', () => {
      const nodes = [
        createMockNode({ id: 'a', type: 'emailNode' }),
        createMockNode({ id: 'b', type: 'emailNode' }),
        createMockNode({ id: 'c', type: 'emailNode' }),
        createMockNode({ id: 'd', type: 'emailNode' })
      ]
      const edges = [
        createMockEdge({ source: 'a', target: 'b' }),
        createMockEdge({ source: 'b', target: 'c' }),
        createMockEdge({ source: 'c', target: 'd' }),
        createMockEdge({ source: 'd', target: 'a' })
      ]

      const cycles = detectCircularDependencies(nodes, edges)
      expect(cycles.length).toBeGreaterThan(0)
      expect(cycles).toContain('a')
      expect(cycles).toContain('b')
      expect(cycles).toContain('c')
      expect(cycles).toContain('d')
    })
  })

  describe('findOrphanedNodes', () => {
    it('should find no orphaned nodes in a connected workflow', () => {
      const nodes = [
        createMockNode({ id: 'start', type: 'start', data: { type: 'start' } }),
        createMockNode({ id: 'middle', type: 'emailNode' }),
        createMockNode({ id: 'end', type: 'end', data: { type: 'end' } })
      ]
      const edges = [
        createMockEdge({ source: 'start', target: 'middle' }),
        createMockEdge({ source: 'middle', target: 'end' })
      ]

      const orphaned = findOrphanedNodes(nodes, edges)
      expect(orphaned).toEqual([])
    })

    it('should find orphaned nodes not connected to start', () => {
      const nodes = [
        createMockNode({ id: 'start', type: 'start', data: { type: 'start' } }),
        createMockNode({ id: 'connected', type: 'emailNode' }),
        createMockNode({ id: 'orphaned', type: 'wait', data: { type: 'wait' } })
      ]
      const edges = [
        createMockEdge({ source: 'start', target: 'connected' })
      ]

      const orphaned = findOrphanedNodes(nodes, edges)
      expect(orphaned).toContain('orphaned')
      expect(orphaned).not.toContain('start')
      expect(orphaned).not.toContain('connected')
    })

    it('should mark all nodes as orphaned if no start node exists', () => {
      const nodes = [
        createMockNode({ id: 'a', type: 'emailNode' }),
        createMockNode({ id: 'b', type: 'emailNode' })
      ]
      const edges: any[] = []

      const orphaned = findOrphanedNodes(nodes, edges)
      expect(orphaned).toEqual(['a', 'b'])
    })
  })

  describe('canAcceptIncoming', () => {
    it('should allow multiple incoming edges for start and end nodes', () => {
      const edges = [
        createMockEdge({ source: 'a', target: 'start' }),
        createMockEdge({ source: 'b', target: 'start' })
      ]

      expect(canAcceptIncoming(edges, 'start', 'start')).toBe(true)
      expect(canAcceptIncoming(edges, 'end', 'end')).toBe(true)
    })

    it('should allow only one incoming edge for other node types', () => {
      const edges = [
        createMockEdge({ source: 'a', target: 'middle' })
      ]

      expect(canAcceptIncoming(edges, 'middle', 'emailNode')).toBe(true)
      
      const multipleEdges = [
        createMockEdge({ source: 'a', target: 'middle' }),
        createMockEdge({ source: 'b', target: 'middle' })
      ]
      expect(canAcceptIncoming(multipleEdges, 'middle', 'emailNode')).toBe(false)
    })
  })

  describe('validateWorkflow', () => {
    it('should validate a correct workflow', () => {
      const nodes = [
        createMockNode({ 
          id: 'start', 
          type: 'start', 
          data: { type: 'start', label: 'Start' } 
        }),
        createMockNode({ 
          id: 'email', 
          type: 'emailNode',
          data: { 
            type: 'emailNode', 
            parameters: { subject: 'Test', recipient: 'test@example.com' } 
          }
        }),
        createMockNode({ 
          id: 'end', 
          type: 'end', 
          data: { type: 'end', label: 'End' } 
        })
      ]
      const edges = [
        createMockEdge({ source: 'start', target: 'email' }),
        createMockEdge({ source: 'email', target: 'end' })
      ]

      const result = validateWorkflow(nodes, edges)
      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    })

    it('should detect empty nodes', () => {
      const nodes = [
        createMockNode({ 
          id: 'email', 
          type: 'emailNode',
          data: { 
            type: 'emailNode', 
            parameters: { subject: '', recipient: '' } 
          }
        })
      ]
      const edges: any[] = []

      const result = validateWorkflow(nodes, edges)
      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('1 node(s) have missing required fields')
      expect(result.emptyNodes).toContain('email')
    })

    it('should detect circular dependencies', () => {
      const nodes = [
        createMockNode({ id: 'a', type: 'emailNode' }),
        createMockNode({ id: 'b', type: 'emailNode' })
      ]
      const edges = [
        createMockEdge({ source: 'a', target: 'b' }),
        createMockEdge({ source: 'b', target: 'a' })
      ]

      const result = validateWorkflow(nodes, edges)
      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('Circular dependency detected involving 2 node(s)')
      expect(result.circularDependencies.length).toBeGreaterThan(0)
    })

    it('should detect orphaned nodes', () => {
      const nodes = [
        createMockNode({ 
          id: 'start', 
          type: 'start', 
          data: { type: 'start' } 
        }),
        createMockNode({ id: 'orphaned', type: 'wait', data: { type: 'wait' } })
      ]
      const edges: any[] = []

      const result = validateWorkflow(nodes, edges)
      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('1 node(s) are not reachable from start nodes: orphaned')
      expect(result.orphanedNodes).toContain('orphaned')
    })

    it('should warn about multiple start nodes', () => {
      const nodes = [
        createMockNode({ id: 'start1', type: 'start', data: { type: 'start' } }),
        createMockNode({ id: 'start2', type: 'start', data: { type: 'start' } })
      ]
      const edges: any[] = []

      const result = validateWorkflow(nodes, edges)
      expect(result.warnings).toContain('Multiple start nodes detected (2). Consider having only one start node.')
    })

    it('should warn about missing end nodes', () => {
      const nodes = [
        createMockNode({ id: 'start', type: 'start', data: { type: 'start' } }),
        createMockNode({ id: 'middle', type: 'emailNode' })
      ]
      const edges = [
        createMockEdge({ source: 'start', target: 'middle' })
      ]

      const result = validateWorkflow(nodes, edges)
      expect(result.warnings).toContain('No end nodes found. Workflow may not have a clear termination point.')
    })
  })
})

