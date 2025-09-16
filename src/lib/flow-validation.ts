import { Edge, Node } from "reactflow";

export const canAcceptIncoming = (
  edges: Edge[],
  targetNodeId: string,
  targetNodeType: string | undefined
): boolean => {
  const incomingCount = edges.filter((e) => e.target === targetNodeId).length;
  if (targetNodeType === 'end' || targetNodeType === 'start') return true;
  return incomingCount <= 1;
};

export const detectCircularDependencies = (nodes: Node[], edges: Edge[]): string[] => {
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  const cycles: string[] = [];

  const graph = new Map<string, string[]>();
  nodes.forEach(node => {
    graph.set(node.id, []);
  });
  
  edges.forEach(edge => {
    const source = edge.source;
    const target = edge.target;
    if (graph.has(source)) {
      graph.get(source)!.push(target);
    }
  });

  const dfs = (nodeId: string, path: string[]): void => {
    if (recursionStack.has(nodeId)) {
      const cycleStart = path.indexOf(nodeId);
      cycles.push(...path.slice(cycleStart));
      return;
    }

    if (visited.has(nodeId)) return;

    visited.add(nodeId);
    recursionStack.add(nodeId);
    path.push(nodeId);

    const neighbors = graph.get(nodeId) || [];
    neighbors.forEach(neighborId => {
      dfs(neighborId, [...path]);
    });

    recursionStack.delete(nodeId);
  };

  nodes.forEach(node => {
    if (!visited.has(node.id)) {
      dfs(node.id, []);
    }
  });

  return [...new Set(cycles)];
};

export const findOrphanedNodes = (nodes: Node[], edges: Edge[]): string[] => {
  if (nodes.length === 0) return [];

  const startNodes = nodes.filter(node => node.data.type === 'start');

  if (startNodes.length === 0) {
    return nodes.map(node => node.id);
  }

  const graph = new Map<string, string[]>();
  nodes.forEach(node => {
    graph.set(node.id, []);
  });
  
  edges.forEach(edge => {
    const source = edge.source;
    const target = edge.target;
    if (graph.has(source)) {
      graph.get(source)!.push(target);
    }
  });

  const visited = new Set<string>();
  const queue = [...startNodes.map(node => node.id)];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    
    visited.add(currentId);
    const neighbors = graph.get(currentId) || [];
    queue.push(...neighbors);
  }

  return nodes
    .filter(node => !visited.has(node.id))
    .map(node => node.id);
};

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  circularDependencies: string[];
  orphanedNodes: string[];
  emptyNodes: string[];
}

export const validateWorkflow = (nodes: Node[], edges: Edge[]): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const emptyNodes = nodes.filter(node => {
    if (node.data.type === 'emailNode') {
      return !(node.data as any).parameters?.subject?.trim() || !(node.data as any).parameters?.recipient?.trim();
    }
    if (node.data.type === 'wait') {
      return !(node.data as any).parameters?.duration || (node.data as any).parameters?.duration <= 0;
    }
    if (node.data.type === 'decisionSplit') {
      return !(node.data as any).parameters?.condition?.trim();
    }
    if (node.data.type === 'updateProfile') {
      return !(node.data as any).parameters?.field?.trim() || !(node.data as any).parameters?.value?.trim();
    }
    return false;
  }).map(node => node.id);

  if (emptyNodes.length > 0) {
    errors.push(`${emptyNodes.length} node(s) have missing required fields`);
  }

  const circularDependencies = detectCircularDependencies(nodes, edges);
  if (circularDependencies.length > 0) {
    errors.push(`Circular dependency detected involving ${circularDependencies.length} node(s)`);
  }

  const orphanedNodes = findOrphanedNodes(nodes, edges);
  if (orphanedNodes.length > 0) {
    errors.push(`${orphanedNodes.length} node(s) are not reachable from start nodes: ${orphanedNodes.join(', ')}`);
  }

  const startNodes = nodes.filter(node => node.data.type === 'start');
  if (startNodes.length > 1) {
    warnings.push(`Multiple start nodes detected (${startNodes.length}). Consider having only one start node.`);
  }

  const endNodes = nodes.filter(node => node.data.type === 'end');
  if (endNodes.length === 0) {
    warnings.push('No end nodes found. Workflow may not have a clear termination point.');
  }

  if (nodes.length > 1 && edges.length === 0) {
    errors.push('Workflow has multiple nodes but no connections between them');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    circularDependencies,
    orphanedNodes,
    emptyNodes
  };
};