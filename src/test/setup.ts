import '@testing-library/jest-dom'
import { expect, afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import * as matchers from '@testing-library/jest-dom/matchers'

expect.extend(matchers)

afterEach(() => {
  cleanup()
})

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
}))

vi.mock('reactflow', async (importOriginal) => {
  const actual = await importOriginal()
  const React = require('react')
  const MockComponent = ({ children, ...props }: any) => {
    return React.createElement('div', { 'data-testid': 'react-flow', ...props }, children)
  }
  
  return {
    ...(actual || {}),
    default: MockComponent,
    ReactFlow: MockComponent,
    Background: () => {
      return React.createElement('div', { 'data-testid': 'react-flow-background' })
    },
    BackgroundVariant: {
      Dots: 'dots',
      Lines: 'lines',
      Cross: 'cross'
    },
    Controls: () => {
      return React.createElement('div', { 'data-testid': 'react-flow-controls' })
    },
    MiniMap: () => {
      return React.createElement('div', { 'data-testid': 'react-flow-minimap' })
    },
    Handle: ({ type, position, ...props }: any) => {
      return React.createElement('div', { 'data-testid': `handle-${type}-${position}`, ...props })
    },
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

vi.mock('uuid', () => ({
  v4: () => 'mock-uuid-123',
}))

Object.defineProperty(window, 'showSaveFilePicker', {
  writable: true,
  value: vi.fn(),
})

Object.defineProperty(window, 'showOpenFilePicker', {
  writable: true,
  value: vi.fn(),
})

