import { describe, it, expect } from 'vitest'
import { validateWorkflow } from '../../lib/flow-validation'
import { createMockNode, createMockEdge } from '../utils'

describe('Workflow Validation Integration', () => {
  describe('Real-world scenarios', () => {
    it('should validate a complete customer journey workflow', () => {
      const nodes = [
        createMockNode({ 
          id: 'start', 
          type: 'start', 
          data: { type: 'start', label: 'Customer Signup' } 
        }),
        createMockNode({ 
          id: 'welcome-email', 
          type: 'emailNode',
          data: { 
            type: 'emailNode', 
            label: 'Send Welcome Email',
            parameters: { 
              subject: 'Welcome to our service!', 
              recipient: '{{customer.email}}' 
            } 
          }
        }),
        createMockNode({ 
          id: 'wait-1', 
          type: 'wait',
          data: { 
            type: 'wait', 
            label: 'Wait 24 hours',
            parameters: { duration: 24, unit: 'hours' } 
          }
        }),
        createMockNode({ 
          id: 'decision', 
          type: 'decisionSplit',
          data: { 
            type: 'decisionSplit', 
            label: 'Has customer engaged?',
            parameters: { 
              condition: '{{customer.engagement_score}} > 0.5',
              trueLabel: 'Engaged',
              falseLabel: 'Not Engaged'
            } 
          }
        }),
        createMockNode({ 
          id: 'follow-up-email', 
          type: 'emailNode',
          data: { 
            type: 'emailNode', 
            label: 'Send Follow-up',
            parameters: { 
              subject: 'How are you finding our service?', 
              recipient: '{{customer.email}}' 
            } 
          }
        }),
        createMockNode({ 
          id: 'update-profile', 
          type: 'updateProfile',
          data: { 
            type: 'updateProfile', 
            label: 'Update Engagement Score',
            parameters: { 
              field: 'engagement_score', 
              value: '0.3' 
            } 
          }
        }),
        createMockNode({ 
          id: 'end', 
          type: 'end', 
          data: { type: 'end', label: 'Journey Complete' } 
        })
      ]
      
      const edges = [
        createMockEdge({ source: 'start', target: 'welcome-email' }),
        createMockEdge({ source: 'welcome-email', target: 'wait-1' }),
        createMockEdge({ source: 'wait-1', target: 'decision' }),
        createMockEdge({ source: 'decision', target: 'follow-up-email', id: 'true' }),
        createMockEdge({ source: 'decision', target: 'update-profile', id: 'false' }),
        createMockEdge({ source: 'follow-up-email', target: 'end' }),
        createMockEdge({ source: 'update-profile', target: 'end' })
      ]

      const result = validateWorkflow(nodes, edges)
      
      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
      expect(result.warnings).toEqual([])
    })

    it('should detect issues in a broken workflow', () => {
      const nodes = [
        createMockNode({ 
          id: 'start', 
          type: 'start', 
          data: { type: 'start' } 
        }),
        createMockNode({ 
          id: 'empty-email', 
          type: 'emailNode',
          data: { 
            type: 'emailNode', 
            parameters: { subject: '', recipient: '' } 
          }
        }),
        createMockNode({ 
          id: 'orphaned-wait', 
          type: 'wait',
          data: { 
            type: 'wait', 
            parameters: { duration: 1, unit: 'hours' } 
          }
        }),
        createMockNode({ 
          id: 'circular-a', 
          type: 'emailNode',
          data: { 
            type: 'emailNode', 
            parameters: { subject: 'Test', recipient: 'test@example.com' } 
          }
        }),
        createMockNode({ 
          id: 'circular-b', 
          type: 'emailNode',
          data: { 
            type: 'emailNode', 
            parameters: { subject: 'Test', recipient: 'test@example.com' } 
          }
        })
      ]
      
      const edges = [
        createMockEdge({ source: 'start', target: 'empty-email' }),
        createMockEdge({ source: 'circular-a', target: 'circular-b' }),
        createMockEdge({ source: 'circular-b', target: 'circular-a' })
      ]

      const result = validateWorkflow(nodes, edges)
      
      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.errors).toContain('1 node(s) have missing required fields')
      expect(result.orphanedNodes).toContain('orphaned-wait')
      expect(result.errors).toContain('Circular dependency detected involving 2 node(s)')
      expect(result.emptyNodes).toContain('empty-email')
      expect(result.orphanedNodes).toContain('orphaned-wait')
      expect(result.circularDependencies).toContain('circular-a')
      expect(result.circularDependencies).toContain('circular-b')
    })

    it('should handle edge cases', () => {
      const emptyResult = validateWorkflow([], [])
      expect(emptyResult.isValid).toBe(true)
      
      const singleNode = [createMockNode({ 
        id: 'start', 
        type: 'start', 
        data: { type: 'start' } 
      })]
      const singleResult = validateWorkflow(singleNode, [])
      expect(singleResult.isValid).toBe(true)
      
      const disconnectedNodes = [
        createMockNode({ id: 'a', type: 'emailNode' }),
        createMockNode({ id: 'b', type: 'emailNode' })
      ]
      const disconnectedResult = validateWorkflow(disconnectedNodes, [])
      expect(disconnectedResult.isValid).toBe(false)
      expect(disconnectedResult.errors).toContain('Workflow has multiple nodes but no connections between them')
    })
  })
})

