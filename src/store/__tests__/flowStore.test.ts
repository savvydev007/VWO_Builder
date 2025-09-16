import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFlowStore } from '../flowStore'
import { createMockNode, createMockEdge } from '../../test/utils'

describe('FlowStore', () => {
  beforeEach(() => {
    const { result } = renderHook(() => useFlowStore())
    act(() => {
      result.current.setNodes([])
      result.current.setEdges([])
      result.current.setSelectedNode(null)
    })
  })

  describe('Node Management', () => {
    it('should add nodes', () => {
      const { result } = renderHook(() => useFlowStore())
      const node = createMockNode()

      act(() => {
        result.current.setNodes([node])
      })

      expect(result.current.nodes).toHaveLength(1)
      expect(result.current.nodes[0]).toEqual(node)
    })

    it('should update node data', () => {
      const { result } = renderHook(() => useFlowStore())
      const node = createMockNode({ id: 'test-node' })

      act(() => {
        result.current.setNodes([node])
      })

      act(() => {
        result.current.onUpdateNode('test-node', {
          parameters: { subject: 'Updated Subject' }
        })
      })

      const updatedNode = result.current.nodes.find(n => n.id === 'test-node')
      expect(updatedNode?.data).toMatchObject({ 
        type: 'emailNode',
        parameters: { subject: 'Updated Subject' } 
      })
    })

    it('should delete nodes and connected edges', () => {
      const { result } = renderHook(() => useFlowStore())
      const node1 = createMockNode({ id: 'node1' })
      const node2 = createMockNode({ id: 'node2' })
      const edge = createMockEdge({ source: 'node1', target: 'node2' })

      act(() => {
        result.current.setNodes([node1, node2])
        result.current.setEdges([edge])
      })

      act(() => {
        result.current.deleteNode('node1')
      })

      expect(result.current.nodes).toHaveLength(1)
      expect(result.current.nodes[0].id).toBe('node2')
      expect(result.current.edges).toHaveLength(0)
    })

    it('should clear selection when deleting selected node', () => {
      const { result } = renderHook(() => useFlowStore())
      const node = createMockNode({ id: 'test-node' })

      act(() => {
        result.current.setNodes([node])
        result.current.setSelectedNode(node)
      })

      expect(result.current.selectedNode).toEqual(node)

      act(() => {
        result.current.deleteNode('test-node')
      })

      expect(result.current.selectedNode).toBeNull()
    })
  })

  describe('Edge Management', () => {
    it('should add edges', () => {
      const { result } = renderHook(() => useFlowStore())
      const edge = createMockEdge()

      act(() => {
        result.current.setEdges([edge])
      })

      expect(result.current.edges).toHaveLength(1)
      expect(result.current.edges[0]).toEqual(edge)
    })

    it('should connect nodes', () => {
      const { result } = renderHook(() => useFlowStore())
      const node1 = createMockNode({ id: 'node1' })
      const node2 = createMockNode({ id: 'node2' })

      act(() => {
        result.current.setNodes([node1, node2])
      })

      act(() => {
        result.current.onConnect({
          source: 'node1',
          target: 'node2',
          sourceHandle: null,
          targetHandle: null
        })
      })

      expect(result.current.edges).toHaveLength(1)
      expect(result.current.edges[0].source).toBe('node1')
      expect(result.current.edges[0].target).toBe('node2')
    })
  })

  describe('addEmailNode', () => {
    it('should add email node with edge to current node', () => {
      const { result } = renderHook(() => useFlowStore())
      const currentNode = createMockNode({ 
        id: 'current', 
        type: 'start',
        data: { type: 'start', label: 'Start' },
        position: { x: 100, y: 100 } 
      })

      act(() => {
        result.current.setNodes([currentNode])
      })

      act(() => {
        result.current.addEmailNode(currentNode)
      })

      expect(result.current.nodes).toHaveLength(2)
      expect(result.current.edges).toHaveLength(1)
      
      const emailNode = result.current.nodes.find(n => n.type === 'emailNode')
      expect(emailNode).toBeDefined()
      expect(emailNode?.data.type).toBe('emailNode')
      
      const edge = result.current.edges[0]
      expect(edge.source).toBe('current')
      expect(edge.target).toBe(emailNode?.id)
      expect(edge.target).toMatch(/^node-mock-uuid-123$/)
    })
  })

  describe('Selection Management', () => {
    it('should set selected node', () => {
      const { result } = renderHook(() => useFlowStore())
      const node = createMockNode()

      act(() => {
        result.current.setSelectedNode(node)
      })

      expect(result.current.selectedNode).toEqual(node)
    })

    it('should clear selected node', () => {
      const { result } = renderHook(() => useFlowStore())
      const node = createMockNode()

      act(() => {
        result.current.setSelectedNode(node)
        result.current.setSelectedNode(null)
      })

      expect(result.current.selectedNode).toBeNull()
    })
  })
})

