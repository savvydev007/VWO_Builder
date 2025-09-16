import { ReactElement, useCallback } from "react";
import { Mail, Play, Square, Clock, GitBranch, User } from "lucide-react";
import { createNode } from "@/lib/flow-helpers";
import { useFlowStore } from "@/store/flowStore";
import { FlowNode } from "@/types/flow";
import { Paper, Box, Typography } from "@mui/material";

export const NodesPanel: React.FC = (): ReactElement => {
  const { nodes, setNodes } = useFlowStore();

  const onDragStart = useCallback((event: React.DragEvent, nodeType: string) => {
    if (!nodeType) throw new Error("Invalid node type");
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  const addNode = useCallback((event: React.MouseEvent) => {
    try {
      event.preventDefault();
      const type = event.currentTarget.getAttribute('data-node-type') || 'start';
      const defaults: Record<string, any> = {
        start: { type: 'start', label: 'Start', description: 'Workflow entry point' },
        end: { type: 'end', label: 'End', description: 'Workflow termination' },
        emailNode: { type: 'emailNode', label: 'Send Email', description: 'Send email notifications', parameters: { subject: '', recipient: '', template: 'welcome' } },
        wait: { type: 'wait', label: 'Wait', description: 'Add time delays', parameters: { duration: 1, unit: 'minutes' } },
        decisionSplit: { type: 'decisionSplit', label: 'Decision Split', description: 'Conditional branching', parameters: { condition: '', trueLabel: 'Yes', falseLabel: 'No' } },
        updateProfile: { type: 'updateProfile', label: 'Update Profile', description: 'Update user profile', parameters: { field: 'name', value: '' } },
      };
      const newNode: FlowNode = createNode(
        type,
        { x: 0, y: 0 },
        defaults[type] || defaults.start
      );
      setNodes([...nodes, newNode]);
    } catch (error) {
      console.error("Node creation failed:", error);
      throw error;
    }
  }, [nodes, setNodes]);

  const NODE_TEMPLATES = [
    { type: 'start', icon: <Play size={16} aria-hidden="true" />, title: 'Start', description: 'Workflow entry point', bgColor: 'bg-green-50', borderColor: 'border-green-200', textColor: 'text-green-700' },
    { type: 'emailNode', icon: <Mail size={16} aria-hidden="true" />, title: 'Send Email', description: 'Send email notifications', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', textColor: 'text-blue-700' },
    { type: 'wait', icon: <Clock size={16} aria-hidden="true" />, title: 'Wait', description: 'Add time delays', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200', textColor: 'text-yellow-700' },
    { type: 'decisionSplit', icon: <GitBranch size={16} aria-hidden="true" />, title: 'Decision Split', description: 'Conditional branching', bgColor: 'bg-purple-50', borderColor: 'border-purple-200', textColor: 'text-purple-700' },
    { type: 'updateProfile', icon: <User size={16} aria-hidden="true" />, title: 'Update Profile', description: 'Update user profile', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-200', textColor: 'text-indigo-700' },
    { type: 'end', icon: <Square size={16} aria-hidden="true" />, title: 'End', description: 'Workflow termination', bgColor: 'bg-red-50', borderColor: 'border-red-200', textColor: 'text-red-700' },
  ];

  return (
    <Paper
      elevation={0}
      className="space-y-4 p-2 !rounded-none"
      role="region"
      aria-label="Node selection panel"
    >
      <Box className="mb-4">
        <Typography className="text-lg font-semibold text-gray-900 mb-1">Add Nodes</Typography>
        <Typography variant="body2" className="text-xs text-gray-500">Click or drag to add nodes to the canvas</Typography>
      </Box>
      {NODE_TEMPLATES.map((template) => (
        <Paper
          key={template.type}
          elevation={0}
          className={`p-4 ${template.bgColor} border ${template.borderColor} !rounded-lg 
                        cursor-grab active:cursor-grabbing hover:${template.bgColor.replace('50', '100')} 
                        transition-colors`}
          draggable
          onDragStart={(e) => onDragStart(e, template.type)}
          data-node-type={template.type}
          onClick={addNode}
          role="button"
          aria-label={`Add ${template.title} node`}
          tabIndex={0}
        >
          <Box className={`flex items-center gap-2 ${template.textColor}`}>
            {template.icon}
            <Typography component="span" className="font-medium">{template.title}</Typography>
          </Box>
          <Typography variant="caption" className={`text-xs ${template.textColor.replace('700', '600')} mt-1`}>
            {template.description}
          </Typography>
        </Paper>
      ))}
    </Paper>
  );
};