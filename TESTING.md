# 🧪 Testing Documentation

## Overview

This project uses **Vitest** as the primary testing framework with **React Testing Library** for component testing. The testing setup is designed to provide comprehensive coverage of critical functionality including workflow validation, state management, and component behavior.

## Test Structure

```
src/
├── test/
│   ├── setup.ts              # Global test setup and mocks
│   ├── utils.tsx             # Custom render utilities and test helpers
│   ├── simple.test.ts        # Basic test verification
│   └── integration/          # Integration tests
│       └── workflow-validation.test.ts
├── lib/__tests__/
│   └── flow-validation.test.ts  # Validation logic tests
├── store/__tests__/
│   └── flowStore.test.ts     # State management tests
└── components/flow-builder/__tests__/
    └── flow-canvas.test.tsx  # Component tests
```

## Test Categories

### 1. **Unit Tests** ✅
- **Flow Validation Logic** (`flow-validation.test.ts`)
  - Circular dependency detection (DFS algorithm)
  - Orphaned node detection (BFS algorithm)
  - Node connection validation
  - Complete workflow validation

- **State Management** (`flowStore.test.ts`)
  - Node CRUD operations
  - Edge management
  - Selection handling
  - Store state updates

### 2. **Component Tests** ✅
- **Flow Canvas** (`flow-canvas.test.tsx`)
  - Rendering verification
  - User interactions
  - Drag and drop handling
  - Tab switching

### 3. **Integration Tests** ✅
- **Workflow Validation** (`workflow-validation.test.ts`)
  - Real-world customer journey scenarios
  - Complex workflow validation
  - Edge case handling

## Running Tests

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:ui

# Run tests once
npm run test:run

# Run with coverage
npm run test:coverage
```

## Test Coverage

The test suite covers:

- ✅ **Critical Business Logic**: Workflow validation algorithms
- ✅ **State Management**: Zustand store operations
- ✅ **Component Behavior**: React component rendering and interactions
- ✅ **Edge Cases**: Circular dependencies, orphaned nodes, empty fields
- ✅ **Integration Scenarios**: Complete workflow validation

## Mock Strategy

### ReactFlow Mocking
```typescript
vi.mock('reactflow', () => ({
  ReactFlow: ({ children, ...props }) => <div data-testid="react-flow" {...props}>{children}</div>,
  Handle: ({ type, position, ...props }) => <div data-testid={`handle-${type}-${position}`} {...props} />,
  // ... other mocks
}))
```

### Store Mocking
```typescript
vi.mock('../../../store/flowStore', () => ({
  useFlowStore: () => ({
    nodes: [],
    edges: [],
    // ... mock store methods
  })
}))
```

## Test Utilities

### Custom Render Function
```typescript
import { customRender } from '../test/utils'

// Renders components with MUI ThemeProvider
customRender(<MyComponent />)
```

### Test Data Factories
```typescript
import { createMockNode, createMockEdge, createMockWorkflow } from '../test/utils'

const node = createMockNode({ id: 'test', type: 'emailNode' })
const edge = createMockEdge({ source: 'a', target: 'b' })
const workflow = createMockWorkflow()
```

## Key Test Scenarios

### 1. **Circular Dependency Detection**
```typescript
it('should detect a simple cycle', () => {
  const nodes = [nodeA, nodeB]
  const edges = [
    { source: 'a', target: 'b' },
    { source: 'b', target: 'a' }
  ]
  
  const cycles = detectCircularDependencies(nodes, edges)
  expect(cycles).toContain('a')
  expect(cycles).toContain('b')
})
```

### 2. **Workflow Validation**
```typescript
it('should validate a complete customer journey workflow', () => {
  const result = validateWorkflow(nodes, edges)
  expect(result.isValid).toBe(true)
  expect(result.errors).toEqual([])
})
```

### 3. **State Management**
```typescript
it('should delete nodes and connected edges', () => {
  act(() => {
    result.current.deleteNode('node1')
  })
  
  expect(result.current.nodes).toHaveLength(1)
  expect(result.current.edges).toHaveLength(0)
})
```

## Coverage Goals

- **Statements**: > 90%
- **Branches**: > 85%
- **Functions**: > 90%
- **Lines**: > 90%

## Best Practices

1. **Test Critical Paths**: Focus on business logic and user interactions
2. **Mock External Dependencies**: ReactFlow, file system APIs, etc.
3. **Use Test Factories**: Consistent test data creation
4. **Test Edge Cases**: Empty workflows, invalid configurations
5. **Integration Testing**: End-to-end workflow scenarios

## Future Enhancements

- [ ] E2E tests with Playwright
- [ ] Visual regression testing
- [ ] Performance testing for large workflows
- [ ] Accessibility testing
- [ ] Error boundary testing
