import { create } from 'zustand';
import { applyNodeChanges, NodeChange } from 'reactflow';
import { FlowNode, NodeData } from '@/types/flow';


interface NodesSlice {
  nodes: FlowNode[];
  selectedNode: FlowNode | null;
  setNodes: (nodes: FlowNode[]) => void;
  setSelectedNode: (node: FlowNode | null) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onUpdateNode: (id: string, data: Partial<NodeData>) => void;
}

export const useNodesStore = create<NodesSlice>((set, get) => ({
  nodes: [],
  selectedNode: null,
  setNodes: (nodes) => set({ nodes: Array.isArray(nodes) ? nodes : [] }),
  setSelectedNode: (node) => set({ selectedNode: node }),
  onNodesChange: (changes) => {
    const currentNodes = get().nodes;
    if (!Array.isArray(currentNodes)) {
      set({ nodes: [] });
      return;
    }
    set({ nodes: applyNodeChanges(changes, currentNodes) });
  },
  onUpdateNode: (id, data) => {
    set((state) => {
      const currentNodes = Array.isArray(state.nodes) ? state.nodes : [];
      const nodes = currentNodes.map((node) => {
        if (node.id !== id) return node;
        const existing: any = node.data;
        const incoming: any = data || {};
        const merged: any = { ...existing, ...incoming, type: existing.type };
        if (existing.parameters || incoming.parameters) {
          merged.parameters = { ...(existing.parameters || {}), ...(incoming.parameters || {}) };
        }
        return { ...node, data: merged as NodeData };
      });
      return { nodes };
    });
  },
}));