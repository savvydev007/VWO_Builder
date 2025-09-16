import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { CssBaseline } from '@mui/material'

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  const theme = createTheme()
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }

export const createMockNode = (overrides: any = {}) => ({
  id: 'mock-node-1',
  type: 'emailNode',
  position: { x: 100, y: 100 },
  data: {
    type: 'emailNode',
    label: 'Send Email',
    description: 'Test email node',
    parameters: {
      subject: 'Test Subject',
      recipient: 'test@example.com',
      template: 'welcome'
    }
  },
  ...overrides
})

export const createMockEdge = (overrides: any = {}) => ({
  id: 'mock-edge-1',
  source: 'node-1',
  target: 'node-2',
  type: 'default',
  ...overrides
})

export const createMockWorkflow = () => ({
  nodes: [
    createMockNode({ id: 'start-1', type: 'start', data: { type: 'start', label: 'Start' } }),
    createMockNode({ id: 'email-1', type: 'emailNode' }),
    createMockNode({ id: 'end-1', type: 'end', data: { type: 'end', label: 'End' } })
  ],
  edges: [
    createMockEdge({ source: 'start-1', target: 'email-1' }),
    createMockEdge({ source: 'email-1', target: 'end-1' })
  ]
})

