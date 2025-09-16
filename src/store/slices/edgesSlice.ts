import { create } from 'zustand';
import { applyEdgeChanges, Connection, Edge, EdgeChange } from 'reactflow';
import { createEdge } from '@/lib/flow-helpers';
import { canAcceptIncoming } from '@/lib/flow-validation';
import { useNodesStore } from './nodesSlice';
import { toast } from 'sonner';


interface EdgesSlice {
  edges: Edge[];
  setEdges: (edges: Edge[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
}

export const useEdgesStore = create<EdgesSlice>((set, get) => ({
  edges: [],
  setEdges: (edges) => set({ edges: Array.isArray(edges) ? edges : [] }),
  onEdgesChange: (changes) => {
    const currentEdges = get().edges;
    if (!Array.isArray(currentEdges)) {
      set({ edges: [] });
      return;
    }
    set({ edges: applyEdgeChanges(changes, currentEdges) });
  },
  onConnect: (connection) => {
    const currentEdges = get().edges;
    if (!connection.target) {
      toast.warning('Edge creation aborted.', {
        description: 'Connection target is not defined.'
      });
      return;
    }

    const nodes = useNodesStore.getState().nodes;
    const target = nodes.find((n) => n.id === connection.target);
    const targetType = target?.type;
    if (!canAcceptIncoming(currentEdges, connection.target, targetType)) {
      toast.warning('Edge creation aborted.', {
        description: 'Target node already has an incoming edge.'
      });
      return;
    }
    const newEdge: Edge = createEdge(connection);
    set((state) => ({ edges: [...state.edges, newEdge] }));
  },
}));