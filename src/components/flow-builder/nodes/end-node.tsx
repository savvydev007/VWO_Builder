import React from 'react';
import { Handle, Position } from 'reactflow';
import { Square, Grip } from 'lucide-react';
import { Paper, Box } from '@mui/material';

export const EndNode = ({ data, selected }: { data: { label: string; description?: string }; selected: boolean }) => {
  return (
    <Paper
      elevation={selected ? 3 : 0}
      className={`relative bg-white !rounded-lg border-2 transition-all duration-200 z-10 ${selected ? 'border-red-500 shadow-lg' : 'border-red-200'} bg-red-50`}
      aria-label={`End node: ${data.label}`}
    >
      <Handle type="target" position={Position.Top} style={{ width: 12, height: 12, top: -6, backgroundColor: '#ef4444', border: '2px solid white' }} />
      <Box className="flex items-center gap-2 p-3 bg-red-500 text-white rounded-t-md">
        <Square size={14} aria-hidden="true" />
        <span className="font-medium text-sm">End</span>
        <Grip size={12} className="ml-auto opacity-70" aria-label="Drag handle" />
      </Box>
      <Box className="p-3 w-[180px]">
        {data.description ? (
          <div className="text-xs text-gray-700 break-words whitespace-pre-wrap">{data.description}</div>
        ) : (
          <div className="text-xs text-gray-400 italic">No description</div>
        )}
      </Box>
    </Paper>
  );
};
