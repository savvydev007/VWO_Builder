import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import { useFlowStore } from '@/store/flowStore';
import { Mail, Grip, AlertCircle, Plus } from 'lucide-react';
import { EmailNodeData } from '@/types/flow';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Paper } from '@mui/material';

export const EmailNode = (
  { data, selected, id }: { data: EmailNodeData; selected: boolean; id: string }
) => {
  const [hover, setHover] = useState(false);
  const { nodes, addEmailNode } = useFlowStore();
  const isEmpty = !(data.parameters?.subject?.trim() && data.parameters?.recipient?.trim());

  const addNewNode = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentNode = nodes.find(node => node.id === id);
    if (!currentNode) throw new Error(`Node ${id} not found in store`);
    addEmailNode(currentNode);
  };

  return (
    <Paper
      elevation={selected ? 3 : 0}
      className={`relative bg-white !rounded-lg border-2 transition-all duration-200 z-10 
                ${selected ? 'border-blue-500 shadow-lg' : 'border-gray-200'}
                ${isEmpty ? 'border-red-400 bg-red-100' : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      data-testid="email-node"
      aria-label={`Send Email node: ${data.parameters?.recipient || 'No recipient'}`}
    >
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>
            <Handle
              type="target"
              position={Position.Left}
              style={{ width: '10px', height: '10px', left: -6, backgroundColor: '#FFA500' }}
              isConnectableEnd
              aria-label="Incoming connection handle"
            />
          </TooltipTrigger>
          <TooltipContent className="text-xs">
            Connect edges to this handle
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger>
            <Handle
              type="source"
              position={Position.Right}
              style={{ width: '10px', height: '10px', right: -6, backgroundColor: '#3b82f6' }}
              aria-label="Outgoing connection handle"
            />
          </TooltipTrigger>
          <TooltipContent className="text-xs">
            Drag from this handle to connect nodes
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <div className="flex items-center gap-2 p-2 bg-teal-500 text-white rounded-t-md">
        <Mail size={12} aria-hidden="true" />
        <span className="font-medium text-xs">Send Email</span>
        <Grip size={12} className="ml-auto opacity-70" aria-label="Drag handle" />
      </div>

      <div className="p-2 w-[200px]">
          {data.description ? (
              <div className="text-xs text-gray-700 break-words whitespace-pre-wrap">{data.description}</div>
          ) : (
              <div className="text-xs text-gray-400 italic">No description</div>
          )}
      </div>

      {isEmpty && (
          <TooltipProvider>
              <Tooltip>
                  <TooltipTrigger>
                      <div 
                          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center z-10"
                          aria-label="Error: Missing required email fields"
                      >
                          <AlertCircle size={12} className="text-white" />
                      </div>
                  </TooltipTrigger>
                  <TooltipContent className="text-xs bg-red-500 fill-red-500 text-white">
                      Email subject and recipient are required
                  </TooltipContent>
              </Tooltip>
          </TooltipProvider>
      )}

      {hover && (
        <div
          className="absolute -right-6 top-1/2 transform -translate-y-1/2 z-20"
          aria-label="Add connected node"
        >
          <button
            onClick={addNewNode}
            className="w-5 h-5 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center transition-all duration-200 shadow-md hover:shadow-lg"
            aria-label="Add new email node"
          >
            <Plus size={12} />
          </button>
        </div>
      )}
    </Paper>
  );
};