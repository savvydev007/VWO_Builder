import { ReactElement, useCallback, useRef, useState, useMemo } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useReactFlow
} from "reactflow";
import { FlowNode, NodeData } from "@/types/flow";
import { useFlowStore } from "@/store/flowStore";
import { createNode } from "@/lib/flow-helpers";
import { validateWorkflow, ValidationResult } from "@/lib/flow-validation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Save, Settings, Upload } from "lucide-react";
import { nodeTypes } from "./nodes/node-types";
import { NodesPanel } from "./panels/nodes-panel";
import { SettingsPanel } from "./panels/settings-panel";
import { Paper, Box, Typography } from "@mui/material";

export const FlowBuilderCanvas: React.FC = (): ReactElement => {
  const {
    nodes,
    edges,
    selectedNode,
    setNodes,
    setEdges,
    onNodesChange,
    onEdgesChange,
    setSelectedNode,
    onConnect,
    onUpdateNode,
    deleteNode
  } = useFlowStore();

  const { screenToFlowPosition } = useReactFlow();
  const [activeTab, setActiveTab] = useState<'nodes' | 'settings'>('nodes');
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const safeNodes = useMemo(() => Array.isArray(nodes) ? nodes : [], [nodes]);
  const safeEdges = useMemo(() => Array.isArray(edges) ? edges : [], [edges]);

  const onDrop = useCallback((event: React.DragEvent) => {
    try {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) throw new Error("Invalid node type");

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      const defaults: Record<string, NodeData> = {
        start: { type: 'start', label: 'Start', description: 'Workflow entry point' },
        end: { type: 'end', label: 'End', description: 'Workflow termination' },
        emailNode: { type: 'emailNode', label: 'Send Email', description: 'Send email notifications', parameters: { subject: '', recipient: '', template: 'welcome' } },
        wait: { type: 'wait', label: 'Wait', description: 'Add time delays', parameters: { duration: 1, unit: 'minutes' } },
        decisionSplit: { type: 'decisionSplit', label: 'Decision Split', description: 'Conditional branching', parameters: { condition: '', trueLabel: 'Yes', falseLabel: 'No' } },
        updateProfile: { type: 'updateProfile', label: 'Update Profile', description: 'Update user profile', parameters: { field: 'name', value: '' } },
      } as const;
      const data: NodeData = (defaults as any)[type] || defaults.start;
      const newNode = createNode(type, position, data);
      setNodes([...safeNodes, newNode]);
    } catch (error) {
      toast.error("Failed to create node", {
        description: error instanceof Error ? error.message : String(error)
      });
    }
  }, [screenToFlowPosition, setNodes, safeNodes]);

  const validateFlow = useCallback((): ValidationResult => {
    return validateWorkflow(safeNodes, safeEdges);
  }, [safeNodes, safeEdges]);

  const handleSave = useCallback(async () => {
    const result = validateFlow();
    
    if (!result.isValid) {
      toast.error("Validation failed", { 
        description: result.errors.join(", ") 
      });
      return;
    }
    const payload = { nodes: safeNodes, edges: safeEdges, version: 1 };
    const data = JSON.stringify(payload, null, 2);
    try {
      if (typeof window !== 'undefined' && 'showSaveFilePicker' in window) {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: 'workflow.json',
          types: [{ description: 'JSON File', accept: { 'application/json': ['.json'] } }],
        });
        const writable = await handle.createWritable();
        await writable.write(new Blob([data], { type: 'application/json' }));
        await writable.close();
        toast.success('Flow saved to file');
      } else {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'workflow.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast.success('Flow downloaded as workflow.json');
      }
    } catch (e) {
      toast.error('Failed to save', { description: e instanceof Error ? e.message : String(e) });
    }
  }, [validateFlow, safeNodes, safeEdges]);

  const handleLoad = useCallback(async () => {
    try {
      let text: string | null = null;
      if (typeof window !== 'undefined' && 'showOpenFilePicker' in window) {
        const [fileHandle] = await (window as any).showOpenFilePicker({
          multiple: false,
          types: [{ description: 'JSON File', accept: { 'application/json': ['.json'] } }],
        });
        const file = await fileHandle.getFile();
        text = await file.text();
      } else {
        text = await new Promise<string | null>((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'application/json,.json';
          input.onchange = () => {
            const file = input.files?.[0];
            if (!file) return resolve(null);
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve(null);
            reader.readAsText(file);
          };
          input.click();
        });
      }
      if (!text) return;
      const parsed = JSON.parse(text);
      const loadedNodes = Array.isArray(parsed?.nodes) ? parsed.nodes : [];
      const loadedEdges = Array.isArray(parsed?.edges) ? parsed.edges : [];
      setNodes(loadedNodes);
      setEdges(loadedEdges);
      toast.success('Workflow loaded');
    } catch (e) {
      toast.error('Failed to load workflow', { description: e instanceof Error ? e.message : String(e) });
    }
  }, [setNodes, setEdges]);

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value as 'nodes' | 'settings');
    if (value === 'nodes') setSelectedNode(null);
  }, [setSelectedNode]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Delete' && selectedNode) {
      deleteNode(selectedNode.id);
      toast.success("Node deleted successfully");
    }
  }, [selectedNode, deleteNode]);


  return (
    <div
      className="w-full h-screen bg-gray-50 relative flex flex-col"
      data-testid="flow-canvas"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <Paper
        elevation={0}
        className="h-14 bg-white border-b border-gray-200 !rounded-none flex items-center justify-between px-6 flex-shrink-0"
        aria-label="Flow editor header"
      >
        <Typography className="text-lg font-semibold text-gray-900">Flow Craft</Typography>
        <Box className="flex items-center gap-2">
          <Button
            onClick={handleLoad}
            variant="outline"
            className="flex items-center gap-2"
            aria-label="Load flow"
          >
            <Upload size={16} />
            Load
          </Button>
          <Button
            onClick={handleSave}
            className="flex items-center gap-2"
            aria-label="Save flow"
          >
            <Save size={16} />
            Save Changes
          </Button>
        </Box>
      </Paper>

      <div className="flex-1 flex min-h-0">
        <div className="flex-1" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={safeNodes}
            edges={safeEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={useCallback((e: React.DragEvent) => e.preventDefault(), [])}
            onNodeClick={useCallback((_: unknown, node: FlowNode) => {
              setSelectedNode(node);
              setActiveTab('settings');
            }, [setSelectedNode])}
            onPaneClick={useCallback(() => setSelectedNode(null), [setSelectedNode])}
            nodeTypes={nodeTypes}
            fitView
            nodeOrigin={[0.5, 0.5]}
            aria-label="Flow diagram workspace"
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={8}
              size={1}
            />
            <Controls aria-label="Diagram controls" />
            <MiniMap
              nodeColor="#14b8a6"
              aria-label="Flow overview minimap"
            />
          </ReactFlow>
        </div>

        <Paper
          elevation={0}
          className="w-80 border-l border-gray-200 bg-white !rounded-none flex-shrink-0 p-4"
          aria-label="Properties panel"
        >
          <Tabs
            value={activeTab}
            onValueChange={handleTabChange}
            className="w-full h-full flex flex-col"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger
                value="nodes"
                className="flex items-center gap-2"
                aria-label="Nodes library"
              >
                <Plus size={16} />
                Nodes
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="flex items-center gap-2"
                aria-label="Node settings"
              >
                <Settings size={16} />
                Settings
              </TabsTrigger>
            </TabsList>

            <Box className="flex-1 overflow-y-auto">
              <TabsContent value="nodes" className="m-0 h-full">
                <NodesPanel />
              </TabsContent>
              <TabsContent value="settings" className="m-0 h-full">
                <SettingsPanel
                  selectedNode={selectedNode}
                  onUpdateNode={onUpdateNode}
                  onDeleteNode={deleteNode}
                  onBack={useCallback(() => {
                    setSelectedNode(null);
                    setActiveTab('nodes');
                  }, [setSelectedNode])}
                />
              </TabsContent>
            </Box>
          </Tabs>
        </Paper>
      </div>
    </div>
  );
};