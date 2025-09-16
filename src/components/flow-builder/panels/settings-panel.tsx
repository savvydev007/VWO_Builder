import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { FlowNode, NodeData } from "@/types/flow";
import { ArrowLeft, Mail, Trash2 } from "lucide-react";
import { Paper, Box, Typography, Divider, TextField, FormControl, InputLabel, Select, MenuItem } from "@mui/material";

export const SettingsPanel = ({
    selectedNode,
    onUpdateNode,
  onBack,
  onDeleteNode
}: {
    selectedNode: FlowNode | null;
  onUpdateNode: (id: string, data: Partial<NodeData>) => void;
    onBack: () => void;
  onDeleteNode?: (nodeId: string) => void;
}): React.ReactElement => {
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [template, setTemplate] = useState('welcome');
  const [duration, setDuration] = useState(1);
  const [unit, setUnit] = useState('minutes');
  const [condition, setCondition] = useState('');
  const [trueLabel, setTrueLabel] = useState('Yes');
  const [falseLabel, setFalseLabel] = useState('No');
  const [field, setField] = useState('name');
  const [value, setValue] = useState('');
    const [isDirty, setIsDirty] = useState(false);

    useEffect(() => {
        if (selectedNode) {
      const t = selectedNode.type;
      const p: any = (selectedNode.data as any).parameters || {};
      if (t === 'emailNode') {
        setRecipient(p.recipient || '');
        setSubject(p.subject || '');
        setTemplate(p.template || 'welcome');
      } else if (t === 'wait') {
        setDuration(p.duration ?? 1);
        setUnit(p.unit || 'minutes');
      } else if (t === 'decisionSplit') {
        setCondition(p.condition || '');
        setTrueLabel(p.trueLabel || 'Yes');
        setFalseLabel(p.falseLabel || 'No');
      } else if (t === 'updateProfile') {
        setField(p.field || 'name');
        setValue(p.value || '');
      }
            setIsDirty(false);
        }
    }, [selectedNode]);

  const handleChange = useCallback((field: string, value: string | number) => {
    switch (field) {
      case 'recipient': setRecipient(String(value)); break;
      case 'subject': setSubject(String(value)); break;
      case 'template': setTemplate(String(value)); break;
      case 'duration': setDuration(Number(value) || 1); break;
      case 'unit': setUnit(String(value)); break;
      case 'condition': setCondition(String(value)); break;
      case 'trueLabel': setTrueLabel(String(value)); break;
      case 'falseLabel': setFalseLabel(String(value)); break;
      case 'profileField': setField(String(value)); break;
      case 'profileValue': setValue(String(value)); break;
    }
        setIsDirty(true);
    }, []);

    const handleSave = useCallback(() => {
        if (!selectedNode) {
            throw new Error("Cannot save - no node selected");
        }
        
    const t = selectedNode.type;
    if (t === 'emailNode') {
      onUpdateNode(selectedNode.id, { parameters: { recipient, subject, template } });
    } else if (t === 'wait') {
      onUpdateNode(selectedNode.id, { parameters: { duration, unit } as any });
    } else if (t === 'decisionSplit') {
      onUpdateNode(selectedNode.id, { parameters: { condition, trueLabel, falseLabel } as any });
    } else if (t === 'updateProfile') {
      onUpdateNode(selectedNode.id, { parameters: { field, value } as any });
    }
        setIsDirty(false);
  }, [selectedNode, recipient, subject, template, duration, unit, condition, trueLabel, falseLabel, field, value, onUpdateNode]);

    if (!selectedNode) {
        return (
      <Paper elevation={0} className="flex flex-col items-center justify-center h-full p-8 text-center !rounded-none" aria-live="polite">
        <Mail className="w-12 h-12 text-gray-400 mb-4" aria-hidden="true" />
        <Typography className="text-lg font-medium text-gray-500 mb-2">No node selected</Typography>
        <Typography variant="body2" className="text-sm text-gray-400 max-w-xs">Select a node to edit its properties</Typography>
      </Paper>
        );
    }

    return (
    <Paper elevation={0} className="space-y-2 p-2 h-full flex flex-col !rounded-none" role="region" aria-label="Node settings panel">
      <Box className="space-y-4 flex-1 overflow-y-auto">
         <Box className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-sm"
                    onClick={onBack}
                    aria-label="Return to nodes panel"
                >
                    <ArrowLeft size={16} className="mr-2" />
                    Go Back
                </Button>

           {onDeleteNode && selectedNode && (
             <Button
               variant="ghost"
               className="text-red-600 hover:text-red-700 hover:bg-red-50 text-sm"
               onClick={() => {
                 if (confirm('Are you sure you want to delete this node?')) {
                   onDeleteNode(selectedNode.id);
                   onBack();
                 }
               }}
               aria-label="Delete node"
             >
               <Trash2 size={16} className="mr-2" />
               Delete
             </Button>
           )}
         </Box>

        <Box>
          <Typography className="text-lg font-semibold text-gray-900">
            {selectedNode.type === 'start' && 'Start'}
            {selectedNode.type === 'end' && 'End'}
            {selectedNode.type === 'emailNode' && 'Send Email'}
            {selectedNode.type === 'wait' && 'Wait'}
            {selectedNode.type === 'decisionSplit' && 'Decision Split'}
            {selectedNode.type === 'updateProfile' && 'Update Profile'}
          </Typography>
          <Typography variant="caption" className="text-xs text-gray-500">{selectedNode.id}</Typography>
        </Box>

        <Box className="space-y-4">
          <Box>
            <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">Label</Typography>
            <TextField
              variant="outlined"
              size="small"
              value={selectedNode.data.label}
              onChange={(e) => onUpdateNode(selectedNode.id, { label: e.target.value })}
              placeholder="Node label..."
              className="w-full"
              fullWidth
            />
          </Box>
          <Box>
            <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">Description</Typography>
            <TextField
              variant="outlined"
              size="small"
              value={selectedNode.data.description || ''}
              onChange={(e) => onUpdateNode(selectedNode.id, { description: e.target.value })}
              placeholder="Node description..."
              className="w-full"
              fullWidth
            />
          </Box>

          {selectedNode.type === 'emailNode' && (
            <Box className="space-y-3">
              <Box>
                <FormControl size="small" fullWidth>
                  <InputLabel id="email-template-label">Template</InputLabel>
                  <Select
                    labelId="email-template-label"
                    label="Template"
                    value={template}
                    onChange={(e) => handleChange('template', e.target.value as string)}
                  >
                    <MenuItem value="welcome">Welcome Email</MenuItem>
                    <MenuItem value="reminder">Reminder</MenuItem>
                    <MenuItem value="notification">Notification</MenuItem>
                    <MenuItem value="custom">Custom</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">Recipient</Typography>
                <TextField
                  variant="outlined"
                  size="small"
                  value={recipient}
                  onChange={(e) => handleChange('recipient', e.target.value)}
                  placeholder="Enter recipient email..."
                  className="w-full"
                  fullWidth
                />
              </Box>
              <Box>
                <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">Subject</Typography>
                <TextField
                  variant="outlined"
                  size="small"
                  value={subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="Enter email subject..."
                  className="w-full"
                  fullWidth
                />
              </Box>
            </Box>)}

          {selectedNode.type === 'wait' && (
            <Box className="space-y-3">
              <Box>
                <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">Duration</Typography>
                <TextField type="number" variant="outlined" size="small" value={duration} onChange={(e) => handleChange('duration', e.target.value)} className="w-full" fullWidth />
              </Box>
              <Box>
                <FormControl size="small" fullWidth>
                  <InputLabel id="wait-unit-label">Unit</InputLabel>
                  <Select
                    labelId="wait-unit-label"
                    label="Unit"
                    value={unit}
                    onChange={(e) => handleChange('unit', e.target.value as string)}
                  >
                    <MenuItem value="seconds">Seconds</MenuItem>
                    <MenuItem value="minutes">Minutes</MenuItem>
                    <MenuItem value="hours">Hours</MenuItem>
                    <MenuItem value="days">Days</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>)}

          {selectedNode.type === 'decisionSplit' && (
            <Box className="space-y-3">
              <Box>
                <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">Condition</Typography>
                <TextField variant="outlined" size="small" value={condition} onChange={(e) => handleChange('condition', e.target.value)} placeholder="e.g., user.age > 18" className="w-full" fullWidth />
              </Box>
              <Box>
                <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">True Label</Typography>
                <TextField variant="outlined" size="small" value={trueLabel} onChange={(e) => handleChange('trueLabel', e.target.value)} className="w-full" fullWidth />
              </Box>
              <Box>
                <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">False Label</Typography>
                <TextField variant="outlined" size="small" value={falseLabel} onChange={(e) => handleChange('falseLabel', e.target.value)} className="w-full" fullWidth />
              </Box>
            </Box>)}

          {selectedNode.type === 'updateProfile' && (
            <Box className="space-y-3">
              <Box>
                <FormControl size="small" fullWidth>
                  <InputLabel id="profile-field-label">Field</InputLabel>
                  <Select
                    labelId="profile-field-label"
                    label="Field"
                    value={field}
                    onChange={(e) => handleChange('profileField', e.target.value as string)}
                  >
                    <MenuItem value="name">Name</MenuItem>
                    <MenuItem value="email">Email</MenuItem>
                    <MenuItem value="phone">Phone</MenuItem>
                    <MenuItem value="status">Status</MenuItem>
                    <MenuItem value="preferences">Preferences</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography component="label" className="block text-sm font-medium text-gray-700 mb-2">Value</Typography>
                <TextField variant="outlined" size="small" value={value} onChange={(e) => handleChange('profileValue', e.target.value)} placeholder="New value" className="w-full" fullWidth />
              </Box>
            </Box>)}
        </Box>
      </Box>

      <Divider className="border-gray-200" />
      <Box className="pt-4">
                <Button 
                    onClick={handleSave}
                    className="w-full"
                    disabled={!isDirty}
                    aria-live="polite"
                >
                    {isDirty ? "Save Changes" : "No Changes"}
                </Button>
      </Box>
    </Paper>
    );
};