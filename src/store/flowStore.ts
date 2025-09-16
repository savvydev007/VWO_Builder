import { Connection, Edge, EdgeChange, NodeChange } from 'reactflow';
import { useNodesStore } from './slices/nodesSlice';
import { useEdgesStore } from './slices/edgesSlice';
import { FlowNode, NodeData } from '@/types/flow';
import { findNonOverlappingPosition } from '@/lib/flow-helpers';
import { flowConstants } from '@/constants/flowConstants';
import { createEdge, createNode } from '@/lib/flow-helpers';

interface FlowStore {
  nodes: FlowNode[];
  edges: Edge[];
  selectedNode: FlowNode | null;
  setNodes: (nodes: FlowNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  setSelectedNode: (node: FlowNode | null) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  onUpdateNode: (id: string, data: Partial<NodeData>) => void;
  addEmailNode: (currentNode: FlowNode) => void;
  deleteNode: (nodeId: string) => void;
}

export const useFlowStore = (): FlowStore => {
  const nodes = useNodesStore((state) => state.nodes);
  const edges = useEdgesStore((state) => state.edges);
  const selectedNode = useNodesStore((state) => state.selectedNode);
  const setNodes = useNodesStore((state) => state.setNodes);
  const setEdges = useEdgesStore((state) => state.setEdges);
  const setSelectedNode = useNodesStore((state) => state.setSelectedNode);
  const onNodesChange = useNodesStore((state) => state.onNodesChange);
  const onEdgesChange = useEdgesStore((state) => state.onEdgesChange);
  const onConnect = useEdgesStore((state) => state.onConnect);
  const onUpdateNode = useNodesStore((state) => state.onUpdateNode);

  const addEmailNode = (currentNode: FlowNode) => {
    const baseX = currentNode.position.x + flowConstants.HORIZONTAL_GAP;
    const baseY = currentNode.position.y;

    const position = findNonOverlappingPosition(baseX, baseY, nodes);
    const newNode = createNode(
      'emailNode',
      position,
      { type: 'emailNode', label: 'Send Email', description: 'Send email notification', parameters: { subject: '', recipient: '', template: 'welcome' } }
    );
    const newEdge = createEdge({ source: currentNode.id, target: newNode.id } as Connection, '#14b8a6');

    setNodes([...nodes, newNode]);
    setEdges([...edges, newEdge]);
  };

  const deleteNode = (nodeId: string) => {
    const updatedNodes = nodes.filter(node => node.id !== nodeId);
    setNodes(updatedNodes);
    
    const updatedEdges = edges.filter(edge => 
      edge.source !== nodeId && edge.target !== nodeId
    );
    setEdges(updatedEdges);
    
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  };

  return {
    nodes,
    edges,
    selectedNode,
    setNodes,
    setEdges,
    setSelectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onUpdateNode,
    addEmailNode,
    deleteNode,
  };
};