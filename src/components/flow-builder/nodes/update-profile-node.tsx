import React from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { UpdateProfileNodeData } from "@/types/flow";
import { User, Grip, AlertCircle } from "lucide-react";
import { Paper, Box } from '@mui/material';

export const UpdateProfileNode: React.FC<NodeProps<UpdateProfileNodeData>> = ({ data, selected }) => {
  const field = data.parameters?.field || "";
  const value = data.parameters?.value || "";

  return (
    <Paper
      elevation={selected ? 3 : 0}
      className={`relative bg-white !rounded-lg border-2 transition-all duration-200 z-10 ${selected ? 'border-orange-500 shadow-lg' : 'border-orange-200'
        } bg-orange-50`}
      aria-label={`Update Profile node: ${data.label}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{ width: 12, height: 12, top: -6, backgroundColor: '#f97316', border: '2px solid white' }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ width: 12, height: 12, bottom: -6, backgroundColor: '#f97316', border: '2px solid white' }}
      />

      <Box className="flex items-center gap-2 p-3 bg-orange-500 text-white rounded-t-md">
        <User size={14} aria-hidden="true" />
        <span className="font-medium text-sm">Update Profile</span>
        <Grip size={12} className="ml-auto opacity-70" aria-label="Drag handle" />
      </Box>

      <Box className="p-3 w-[180px]">
          {data.description ? (
              <div className="text-xs text-gray-700 break-words whitespace-pre-wrap">{data.description}</div>
          ) : (
              <div className="text-xs text-gray-400 italic">No description</div>
          )}
      </Box>

      {(!field || !value) && (
          <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center z-10">
              <AlertCircle size={12} className="text-white" />
          </div>
      )}
    </Paper>
  );
};
