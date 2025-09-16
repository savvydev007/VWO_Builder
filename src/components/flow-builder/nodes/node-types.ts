import { NodeTypes } from "reactflow";
import { EmailNode } from "./email-node";
import { StartNode } from "./start-node";
import { EndNode } from "./end-node";
import { WaitNode } from "./wait-node";
import { DecisionSplitNode } from "./decision-split-node";
import { UpdateProfileNode } from "./update-profile-node";

export const nodeTypes: NodeTypes = {
  emailNode: EmailNode,
  start: StartNode,
  end: EndNode,
  wait: WaitNode,
  decisionSplit: DecisionSplitNode,
  updateProfile: UpdateProfileNode
} as const;

type NodeTypeKeys = Extract<keyof typeof nodeTypes, string>;

export function isValidNodeType(type: string): type is NodeTypeKeys {
  return type in nodeTypes;
}