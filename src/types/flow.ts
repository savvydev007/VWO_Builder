import { Node } from 'reactflow';

interface BaseNodeData {
  label: string;
  description?: string;
}

export interface StartNodeData extends BaseNodeData {
  type: 'start';
}

export interface EndNodeData extends BaseNodeData {
  type: 'end';
}

export interface EmailNodeData extends BaseNodeData {
  type: 'emailNode';
  parameters?: {
    subject?: string;
    recipient?: string;
    template?: string;
    body?: string;
  };
}

export interface WaitNodeData extends BaseNodeData {
  type: 'wait';
  parameters?: {
    duration?: number;
    unit?: 'seconds' | 'minutes' | 'hours' | 'days';
  };
}

export interface DecisionSplitNodeData extends BaseNodeData {
  type: 'decisionSplit';
  parameters?: {
    condition?: string;
    trueLabel?: string;
    falseLabel?: string;
  };
}

export interface UpdateProfileNodeData extends BaseNodeData {
  type: 'updateProfile';
  parameters?: {
    field?: 'name' | 'email' | 'phone' | 'status' | 'preferences' | string;
    value?: string;
  };
}

export type NodeData =
  | StartNodeData
  | EndNodeData
  | EmailNodeData
  | WaitNodeData
  | DecisionSplitNodeData
  | UpdateProfileNodeData;

export interface FlowNode extends Node {
  data: NodeData;
}

export type { BaseNodeData };