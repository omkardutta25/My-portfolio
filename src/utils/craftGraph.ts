export interface CraftNodeConnection {
  id: string;
  connectsTo: string[];
}

export const CRAFT_CONNECTIONS: CraftNodeConnection[] = [
  { id: 'unit-economics', connectsTo: ['paid-ads', 'analytics-bi'] },
  { id: 'paid-ads', connectsTo: ['unit-economics', 'brand-packaging'] },
  { id: 'web-erp-seo', connectsTo: ['analytics-bi', 'agile-ops'] },
  { id: 'analytics-bi', connectsTo: ['unit-economics', 'web-erp-seo'] },
  { id: 'agile-ops', connectsTo: ['web-erp-seo', 'brand-packaging'] },
  { id: 'brand-packaging', connectsTo: ['paid-ads', 'agile-ops'] },
];

export function getConnectedIds(id: string | null): string[] {
  if (!id) return [];
  const entry = CRAFT_CONNECTIONS.find((c) => c.id === id);
  return entry ? entry.connectsTo : [];
}

/**
 * Returns deduplicated directed pairs connecting the active pillar to its partners,
 * or the subtle full baseline ring when no pillar is focused.
 */
export function getActiveEdges(activeId: string | null): Array<[string, string]> {
  if (activeId) {
    return getConnectedIds(activeId).map((target) => [activeId, target]);
  }
  const seen = new Set<string>();
  const edges: Array<[string, string]> = [];
  for (const node of CRAFT_CONNECTIONS) {
    for (const target of node.connectsTo) {
      const key = [node.id, target].sort().join('::');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([node.id, target]);
    }
  }
  return edges;
}
