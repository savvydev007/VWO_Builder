import React from 'react';
import { Handle, Position } from 'reactflow';
import { GitBranch, Grip, AlertCircle } from 'lucide-react';
import { Paper, Box } from '@mui/material';

export const DecisionSplitNode = ({ data, selected }: { data: { label: string; description?: string; parameters?: { condition?: string; trueLabel?: string; falseLabel?: string } }; selected: boolean }) => {
  const condition = data.parameters?.condition ?? '';
  const valid = condition.trim().length > 0;
  return (
    <Paper elevation={selected ? 3 : 0} className={`relative bg-white !rounded-lg border-2 transition-all duration-200 z-10 ${selected ? 'border-purple-500 shadow-lg' : 'border-purple-200'} ${valid ? 'bg-purple-50' : 'bg-red-50 border-red-300'}`}>
      <Handle type="target" position={Position.Left} style={{ width: 10, height: 10, left: -6, backgroundColor: '#8b5cf6', border: '2px solid white' }} />
      <Handle type="source" position={Position.Bottom} id="true" style={{ width: 10, height: 10, bottom: -6, left: '30%', backgroundColor: '#10b981', border: '2px solid white' }} />
      <Handle type="source" position={Position.Bottom} id="false" style={{ width: 10, height: 10, bottom: -6, right: '30%', backgroundColor: '#ef4444', border: '2px solid white' }} />
      <Box className="flex items-center gap-2 p-2 bg-purple-500 text-white rounded-t-md">
        <GitBranch size={12} />
        <span className="font-medium text-xs">Decision Split</span>
        <Grip size={12} className="ml-auto opacity-70" />
      </Box>
      <Box className="p-2 w-[220px]">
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
