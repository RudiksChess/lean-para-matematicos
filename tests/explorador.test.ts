import { describe, expect, it } from 'vitest';
import { clampStepIndex, isEditableTarget, parseStepFragment, stepFragment } from '../src/lib/explorador/navigation';

describe('navegación del explorador', () => {
  it('produce fragmentos estables y reversibles', () => {
    const fragment = stepFragment('quicksort_perm', 'cons/append');
    expect(fragment).toBe('#quicksort_perm/cons%2Fappend');
    expect(parseStepFragment(fragment)).toEqual({ explorationId: 'quicksort_perm', stepId: 'cons/append' });
    expect(parseStepFragment('#bad/%E0%A4')).toBeNull();
  });

  it('mantiene la selección dentro de los pasos publicados', () => {
    const steps = [{ id: 'a' }, { id: 'b' }];
    expect(clampStepIndex(-8, steps)).toBe(0);
    expect(clampStepIndex(9, steps)).toBe(1);
  });

  it('no secuestra las flechas en controles editables', () => {
    expect(isEditableTarget({ tagName: 'INPUT' } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ isContentEditable: true } as unknown as EventTarget)).toBe(true);
  });
});
