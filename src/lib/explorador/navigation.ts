export function clampStepIndex(index: number, steps: readonly unknown[]): number {
  return Math.max(0, Math.min(index, Math.max(steps.length - 1, 0)));
}

export function stepFragment(explorationId: string, stepId: string): string {
  return `#${encodeURIComponent(explorationId)}/${encodeURIComponent(stepId)}`;
}

export function parseStepFragment(hash: string): { explorationId: string; stepId: string } | null {
  const match = /^#([^/]+)\/([^/]+)$/.exec(hash);
  if (!match) return null;
  try { return { explorationId: decodeURIComponent(match[1]), stepId: decodeURIComponent(match[2]) }; }
  catch { return null; }
}

export function isEditableTarget(target: EventTarget | null): boolean {
  // Structural check also keeps this helper safe in non-DOM test environments.
  const element = target as (EventTarget & { isContentEditable?: boolean; tagName?: string }) | null;
  return Boolean(element?.isContentEditable || (element?.tagName && ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName)));
}
