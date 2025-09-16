import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '../../../test/utils'
import { FlowBuilderCanvas } from '../flow-canvas'

vi.mock('../../../store/flowStore', () => ({
  useFlowStore: () => ({
    nodes: [],
    edges: [],
    selectedNode: null,
    setNodes: vi.fn(),
    setEdges: vi.fn(),
    onNodesChange: vi.fn(),
    onEdgesChange: vi.fn(),
    setSelectedNode: vi.fn(),
    onConnect: vi.fn(),
    onUpdateNode: vi.fn(),
    deleteNode: vi.fn(),
  })
}))

vi.mock('reactflow', () => {
  const React = require('react')
  return {
    default: ({ children, onDrop, ...props }: any) => 
      React.createElement('div', { 'data-testid': 'react-flow', onDrop, ...props }, children),
    ReactFlow: ({ children, onDrop, ...props }: any) => 
      React.createElement('div', { 'data-testid': 'react-flow', onDrop, ...props }, children),
    Background: () => React.createElement('div', { 'data-testid': 'background' }),
    BackgroundVariant: {
      Dots: 'dots',
      Lines: 'lines',
      Cross: 'cross'
    },
    Controls: () => React.createElement('div', { 'data-testid': 'controls' }),
    MiniMap: () => React.createElement('div', { 'data-testid': 'minimap' }),
    Handle: ({ type, position, ...props }: any) => 
      React.createElement('div', { 'data-testid': `handle-${type}-${position}`, ...props }),
    Position: {
      Left: 'left',
      Right: 'right',
      Top: 'top',
      Bottom: 'bottom',
    },
    useReactFlow: () => ({
      screenToFlowPosition: (position: { x: number; y: number }) => position,
    }),
    MarkerType: {
      ArrowClosed: 'arrowclosed',
    },
  }
})

describe('FlowBuilderCanvas', () => {
  it('should render the flow canvas', () => {
    render(<FlowBuilderCanvas />)
    
    expect(screen.getByTestId('flow-canvas')).toBeInTheDocument()
    expect(screen.getByTestId('react-flow')).toBeInTheDocument()
    expect(screen.getByTestId('background')).toBeInTheDocument()
    expect(screen.getByTestId('controls')).toBeInTheDocument()
    expect(screen.getByTestId('minimap')).toBeInTheDocument()
  })

  it('should render header with save and load buttons', () => {
    render(<FlowBuilderCanvas />)
    
    expect(screen.getByText('Flow Craft')).toBeInTheDocument()
    expect(screen.getByText('Save Changes')).toBeInTheDocument()
    expect(screen.getByText('Load')).toBeInTheDocument()
  })

  it('should render tabs for nodes and settings', () => {
    render(<FlowBuilderCanvas />)
    
    expect(screen.getByText('Nodes')).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('should handle drag and drop', async () => {
    render(<FlowBuilderCanvas />)
    
    const reactFlow = screen.getByTestId('react-flow')
    
    const dragEvent = new Event('drop', { bubbles: true })
    Object.defineProperty(dragEvent, 'dataTransfer', {
      value: {
        getData: vi.fn().mockReturnValue('emailNode')
      }
    })
    Object.defineProperty(dragEvent, 'clientX', { value: 100 })
    Object.defineProperty(dragEvent, 'clientY', { value: 100 })
    
    fireEvent(reactFlow, dragEvent)
  })

  it('should handle tab switching', () => {
    render(<FlowBuilderCanvas />)
    
    const settingsTab = screen.getByText('Settings')
    fireEvent.click(settingsTab)
    
    expect(screen.getByText('No node selected')).toBeInTheDocument()
  })
})

