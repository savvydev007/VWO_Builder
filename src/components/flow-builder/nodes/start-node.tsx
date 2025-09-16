import React from 'react';
import { Handle, Position } from 'reactflow';
import { Play, Grip } from 'lucide-react';
import { Paper, Box } from '@mui/material';

export const StartNode = ({ data, selected }: { data: { label: string; description?: string }; selected: boolean }) => {
  return (
    <Paper
      elevation={selected ? 3 : 0}
      className={`relative bg-white !rounded-lg border-2 transition-all duration-200 z-10 ${selected ? 'border-green-500 shadow-lg' : 'border-green-200'} bg-green-50`}
      aria-label={`Start node: ${data.label}`}
    >
      <Handle type="source" position={Position.Bottom} style={{ width: 12, height: 12, bottom: -6, backgroundColor: '#10b981', border: '2px solid white' }} />
      <Box className="flex items-center gap-2 p-3 bg-green-500 text-white rounded-t-md">
        <Play size={14} aria-hidden="true" />
        <span className="font-medium text-sm">Start</span>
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
