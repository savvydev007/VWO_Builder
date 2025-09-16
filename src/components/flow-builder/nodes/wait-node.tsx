import React from 'react';
import { Handle, Position } from 'reactflow';
import { Clock, Grip, AlertCircle } from 'lucide-react';
import { Paper, Box } from '@mui/material';

export const WaitNode = ({ data, selected }: { data: { label: string; description?: string; parameters?: { duration?: number; unit?: string } }; selected: boolean }) => {
  const duration = data.parameters?.duration ?? 0;
  const unit = data.parameters?.unit ?? 'minutes';
  const valid = duration > 0;
  return (
    <Paper elevation={selected ? 3 : 0} className={`relative bg-white !rounded-lg border-2 transition-all duration-200 z-10 ${selected ? 'border-yellow-500 shadow-lg' : 'border-yellow-200'} ${valid ? 'bg-yellow-50' : 'bg-red-50 border-red-300'}`}>
      <Handle type="target" position={Position.Left} style={{ width: 10, height: 10, left: -6, backgroundColor: '#eab308', border: '2px solid white' }} />
      <Handle type="source" position={Position.Right} style={{ width: 10, height: 10, right: -6, backgroundColor: '#eab308', border: '2px solid white' }} />
      <Box className="flex items-center gap-2 p-2 bg-yellow-500 text-white rounded-t-md">
        <Clock size={12} />
        <span className="font-medium text-xs">Wait</span>
        <Grip size={12} className="ml-auto opacity-70" />
      </Box>
      <Box className="p-2 w-[200px]">
        {data.description ? (
          <div className="text-xs text-gray-700 break-words whitespace-pre-wrap">{data.description}</div>
        ) : (
          <div className="text-xs text-gray-400 italic">No description</div>
        )}
      </Box>
      {!valid && (
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center z-10">
          <AlertCircle size={12} className="text-white" />
        </div>
      )}
    </Paper>
  );
};
