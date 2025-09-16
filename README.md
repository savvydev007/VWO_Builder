# Visual Workflow Orchestration Builder

A modern React application built with Material-UI that enables users to visually design and configure customer journey workflows through an intuitive drag-and-drop interface. VWO_Builder supports multi-step workflows with conditional branching, comprehensive validation, and robust state management.

## 🚀 Features

### Core Functionality
- **Visual Workflow Builder**: Drag-and-drop interface for creating complex workflows
- **Multi-Node Support**: Start, End, Send Email, Wait, Decision Split, Update Profile nodes
- **Conditional Branching**: Create decision-based workflow paths
- **Real-time Validation**: Advanced validation with circular dependency detection
- **File Operations**: Save/load workflows as JSON files
- **Responsive Design**: Modern UI with Material-UI components

### Advanced Capabilities
- **Circular Dependency Detection**: DFS algorithm to prevent infinite loops
- **Orphaned Node Detection**: BFS algorithm to ensure workflow connectivity
- **Comprehensive Validation**: Multi-layer validation system
- **Node Deletion**: Safe node removal with edge cleanup
- **Keyboard Shortcuts**: Delete key for node removal
- **Toast Notifications**: User feedback for all operations

## 🏗️ Architecture

### Technology Stack

| Technology | Version | Purpose | Justification |
|------------|---------|---------|---------------|
| **React** | 19.0.0 | UI Framework | Latest stable version with concurrent features |
| **Next.js** | 15.3.5 | React Framework | SSR, routing, optimization, and developer experience |
| **TypeScript** | 5.x | Type Safety | Compile-time error detection and better DX |
| **Material-UI** | 7.3.2 | UI Components | Comprehensive component library with theming |
| **React Flow** | 11.11.4 | Node Editor | Industry-standard for node-based editors |
| **Zustand** | 5.0.6 | State Management | Lightweight, TypeScript-first state management |
| **Vitest** | 1.3.1 | Testing | Fast, Vite-native testing framework |
| **Tailwind CSS** | 4.x | Styling | Utility-first CSS with MUI integration |

### Architecture Decisions

#### 1. **State Management: Zustand vs Redux vs Context API**

**Choice**: Zustand  
**Rationale**:
- **Simplicity**: Minimal boilerplate compared to Redux
- **TypeScript Support**: Excellent type inference and safety
- **Performance**: No unnecessary re-renders, selective subscriptions
- **Bundle Size**: ~2.5kb vs Redux's ~47kb
- **Developer Experience**: Intuitive API, easy to test

```typescript
// Example: Clean, type-safe store definition
interface FlowStore {
  nodes: FlowNode[]
  edges: Edge[]
  selectedNode: FlowNode | null
  setNodes: (nodes: FlowNode[]) => void
  onUpdateNode: (nodeId: string, data: Partial<NodeData>) => void
}
```

#### 2. **UI Framework: Material-UI vs Chakra UI vs Ant Design**

**Choice**: Material-UI (MUI)  
**Rationale**:
- **Design System**: Comprehensive, battle-tested design system
- **Accessibility**: Built-in ARIA support and keyboard navigation
- **Theming**: Powerful theming system with CSS-in-JS
- **Component Variety**: Extensive component library
- **Integration**: Seamless integration with React Flow
- **Community**: Large community and extensive documentation

#### 3. **Node Editor: React Flow vs XState vs Rete.js**

**Choice**: React Flow  
**Rationale**:
- **Performance**: Optimized for large graphs with virtualization
- **Customization**: Highly customizable nodes and edges
- **TypeScript**: Excellent TypeScript support
- **Ecosystem**: Rich plugin ecosystem and community
- **Maintenance**: Actively maintained with regular updates
- **Documentation**: Comprehensive documentation and examples

#### 4. **Testing Framework: Vitest vs Jest**

**Choice**: Vitest  
**Rationale**:
- **Speed**: 10-20x faster than Jest due to Vite's architecture
- **TypeScript**: Native TypeScript support without configuration
- **Compatibility**: Jest-compatible API for easy migration
- **Modern**: Built for modern JavaScript/TypeScript projects
- **Integration**: Seamless integration with Vite build system

## 📁 Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout with MUI providers
│   └── page.tsx           # Main application page
├── components/
│   ├── flow-builder/      # Core workflow builder components
│   │   ├── flow-canvas.tsx    # Main canvas component
│   │   ├── nodes/             # Node type implementations
│   │   │   ├── start-node.tsx
│   │   │   ├── end-node.tsx
│   │   │   ├── email-node.tsx
│   │   │   ├── wait-node.tsx
│   │   │   ├── decision-split-node.tsx
│   │   │   ├── update-profile-node.tsx
│   │   │   └── node-types.ts
│   │   └── panels/            # Side panels
│   │       ├── nodes-panel.tsx
│   │       └── settings-panel.tsx
│   └── ui/                # Reusable UI components
│       ├── button.tsx
│       ├── input.tsx
│       ├── textarea.tsx
│       ├── tabs.tsx
│       ├── tooltip.tsx
│       └── spinner.tsx
├── lib/                   # Business logic and utilities
│   ├── flow-helpers.ts    # Node/edge creation utilities
│   ├── flow-validation.ts # Validation algorithms
│   └── utils.ts          # General utilities
├── store/                 # State management
│   ├── flowStore.ts      # Main Zustand store
│   └── slices/           # Store slices
│       ├── nodesSlice.ts
│       └── edgesSlice.ts
├── types/                 # TypeScript type definitions
│   └── flow.ts           # Flow-related types
├── constants/             # Application constants
│   └── flowConstants.ts
└── test/                  # Testing utilities and setup
    ├── setup.ts          # Test configuration
    ├── utils.tsx         # Test utilities
    └── integration/      # Integration tests
```

## 🔧 Core Algorithms

### 1. Circular Dependency Detection (DFS)

```typescript
export const detectCircularDependencies = (nodes: Node[], edges: Edge[]): string[] => {
  const visited = new Set<string>()
  const recursionStack = new Set<string>()
  const cycles: string[] = []

  const graph = new Map<string, string[]>()
  nodes.forEach(node => graph.set(node.id, []))
  edges.forEach(edge => {
    if (graph.has(edge.source)) {
      graph.get(edge.source)!.push(edge.target)
    }
  })

  const dfs = (nodeId: string) => {
    if (recursionStack.has(nodeId)) {
      cycles.push(nodeId)
      return
    }
    if (visited.has(nodeId)) return

    visited.add(nodeId)
    recursionStack.add(nodeId)

    const neighbors = graph.get(nodeId) || []
    neighbors.forEach(neighbor => dfs(neighbor))

    recursionStack.delete(nodeId)
  }

  nodes.forEach(node => {
    if (!visited.has(node.id)) {
      dfs(node.id)
    }
  })

  return cycles
}
```

**Time Complexity**: O(V + E)  
**Space Complexity**: O(V)

### 2. Orphaned Node Detection (BFS)

```typescript
export const findOrphanedNodes = (nodes: Node[], edges: Edge[]): string[] => {
  const startNodes = nodes.filter(node => 
    node.data.type === 'start' || node.type === 'start'
  )
  
  if (startNodes.length === 0) {
    return nodes.map(node => node.id)
  }

  const graph = new Map<string, string[]>()
  nodes.forEach(node => graph.set(node.id, []))
  edges.forEach(edge => {
    if (graph.has(edge.source)) {
      graph.get(edge.source)!.push(edge.target)
    }
  })

  const visited = new Set<string>()
  const queue = [...startNodes.map(node => node.id)]

  while (queue.length > 0) {
    const currentId = queue.shift()!
    if (visited.has(currentId)) continue
    
    visited.add(currentId)
    const neighbors = graph.get(currentId) || []
    queue.push(...neighbors)
  }

  return nodes
    .filter(node => !visited.has(node.id))
    .map(node => node.id)
}
```

**Time Complexity**: O(V + E)  
**Space Complexity**: O(V)

## 🧪 Testing Strategy

### Test Coverage Goals
- **Statements**: > 90%
- **Branches**: > 85%
- **Functions**: > 90%
- **Lines**: > 90%

### Test Categories

#### 1. **Unit Tests**
- **Validation Logic**: Circular dependencies, orphaned nodes, field validation
- **State Management**: Store operations, node/edge CRUD
- **Utility Functions**: Helper functions and algorithms

#### 2. **Component Tests**
- **Rendering**: Component rendering and props
- **User Interactions**: Click handlers, form inputs
- **Integration**: Component integration with store

#### 3. **Integration Tests**
- **Workflow Scenarios**: End-to-end workflow validation
- **File Operations**: Save/load functionality
- **Error Handling**: Error scenarios and recovery

### Testing Tools
- **Vitest**: Fast, modern testing framework
- **React Testing Library**: Component testing utilities
- **JSDOM**: DOM environment for testing
- **MSW**: API mocking (if needed)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd VWO_Builder

# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test

# Run tests with coverage
npm run test:coverage

# Build for production
npm run build
```

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run test         # Run tests in watch mode
npm run test:run     # Run tests once
npm run test:ui      # Run tests with UI
npm run test:coverage # Run tests with coverage
```

## 🎨 Design Patterns

### 1. **Component Composition**
- Small, focused components with single responsibilities
- Props drilling avoided through context and state management
- Reusable UI components with consistent APIs

### 2. **State Management Pattern**
- Centralized store with typed actions
- Immutable state updates
- Selective subscriptions to prevent unnecessary re-renders

### 3. **Validation Pattern**
- Multi-layer validation (field, node, workflow levels)
- Fail-fast validation with detailed error messages
- Non-blocking validation for better UX

### 4. **Error Handling Pattern**
- Graceful error handling with user feedback
- Toast notifications for non-critical errors
- Error boundaries for component-level error recovery

## 🔒 Security Considerations

- **Input Validation**: All user inputs are validated and sanitized
- **File Operations**: Safe file handling with proper error boundaries
- **XSS Prevention**: React's built-in XSS protection
- **Type Safety**: TypeScript prevents many runtime errors

## 📈 Performance Optimizations

- **React Flow Virtualization**: Only renders visible nodes
- **Memoization**: React.memo for expensive components
- **Lazy Loading**: Code splitting for better initial load
- **Bundle Optimization**: Tree shaking and minification

## 🛠️ Development Guidelines

### Code Style
- **ESLint**: Enforced code style and best practices
- **Prettier**: Consistent code formatting
- **TypeScript**: Strict type checking enabled

### Git Workflow
- **Feature Branches**: Each feature in separate branch
- **Conventional Commits**: Standardized commit messages
- **Pull Requests**: Code review required

### Testing Requirements
- **Unit Tests**: Required for all business logic
- **Component Tests**: Required for all UI components
- **Integration Tests**: Required for critical user flows

## 🚀 Deployment

### Production Build
```bash
npm run build
npm run start
```

### Environment Variables
```bash
NEXT_PUBLIC_APP_NAME=VWO_Builder
NEXT_PUBLIC_VERSION=1.0.0
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **React Flow** team for the excellent node editor library
- **Material-UI** team for the comprehensive component library
- **Zustand** team for the lightweight state management solution
- **Vitest** team for the fast testing framework

---

**VWO_Builder** - Building workflows, one node at a time. 🚀