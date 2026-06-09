import { useAppStore } from '../store';
import type { Project, CanvasElement } from '../types';

class LocalStorageMock implements Storage {
  private store: Record<string, string> = {};
  get length(): number {
    return Object.keys(this.store).length;
  }
  clear(): void {
    this.store = {};
  }
  getItem(key: string): string | null {
    return this.store[key] ?? null;
  }
  key(index: number): string | null {
    return Object.keys(this.store)[index] ?? null;
  }
  removeItem(key: string): void {
    delete this.store[key];
  }
  setItem(key: string, value: string): void {
    this.store[key] = value;
  }
}

const gt = globalThis as unknown as { localStorage: Storage };
gt.localStorage = new LocalStorageMock();

const assertEq = (step: string, field: string, expected: unknown, actual: unknown) => {
  if (expected !== actual) {
    console.error(`[${step}] Assertion failed for "${field}":`);
    console.error(`  expected:`, JSON.stringify(expected));
    console.error(`  actual:  `, JSON.stringify(actual));
    throw new Error(`[${step}] ${field} mismatch`);
  }
};

type Snap = {
  project: Project;
  selectedElementId: string | null;
  pastLength: number;
  futureLength: number;
};

const takeSnap = (): Snap => {
  const s = useAppStore.getState();
  return {
    project: JSON.parse(JSON.stringify(s.project)),
    selectedElementId: s.selectedElementId,
    pastLength: s.past.length,
    futureLength: s.future.length,
  };
};

const stripTimestamps = (p: Project) => {
  const clone = JSON.parse(JSON.stringify(p)) as Record<string, unknown>;
  delete clone.createdAt;
  delete clone.updatedAt;
  const elements = clone.elements as Record<string, unknown>[];
  clone.elements = elements.map((el) => {
    const copy = { ...el };
    delete copy.updatedAt;
    return copy;
  });
  return clone;
};

const compareElements = (step: string, expectedEls: CanvasElement[], actualEls: CanvasElement[]) => {
  assertEq(step, 'elements.length', expectedEls.length, actualEls.length);
  for (let i = 0; i < expectedEls.length; i++) {
    const e = expectedEls[i];
    const a = actualEls[i];
    assertEq(`${step} el[${i}].id`, 'id', e.id, a.id);
    assertEq(`${step} el[${i}].type`, 'type', e.type, a.type);
    assertEq(`${step} el[${i}].x`, 'x', e.x, a.x);
    assertEq(`${step} el[${i}].y`, 'y', e.y, a.y);
    assertEq(`${step} el[${i}].width`, 'width', e.width, a.width);
    assertEq(`${step} el[${i}].height`, 'height', e.height, a.height);
  }
};

const compareProject = (step: string, expected: Project, actual: Project) => {
  const e = stripTimestamps(expected);
  const a = stripTimestamps(actual);
  assertEq(step, 'project.id', e.id, a.id);
  assertEq(step, 'project.name', e.name, a.name);
  assertEq(step, 'project.canvasHeight', e.canvasHeight, a.canvasHeight);
  compareElements(step, e.elements as CanvasElement[], a.elements as CanvasElement[]);
};

const resetStore = () => {
  const generateId = () => Math.random().toString(36).substring(2, 11);
  const emptyProject: Project = {
    id: generateId(),
    name: '未命名项目',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    canvasHeight: 3000,
    elements: [],
  };
  useAppStore.setState({
    project: emptyProject,
    selectedElementId: null,
    past: [],
    future: [],
    selectedHistory: [],
    futureSelectedHistory: [],
    canUndo: false,
    canRedo: false,
  });
  localStorage.clear();
};

const runTest = () => {
  resetStore();
  const snapShots: Snap[] = [takeSnap()];

  useAppStore.getState().addElement('text');
  const snap1 = takeSnap();
  snapShots.push(snap1);
  assertEq('Step1', 'selectedElementId !== null', true, snap1.selectedElementId !== null);
  assertEq('Step1', 'pastLength', 1, snap1.pastLength);
  assertEq('Step1', 'futureLength', 0, snap1.futureLength);
  assertEq('Step1', 'elements.length', 1, snap1.project.elements.length);

  const textId = snap1.selectedElementId!;
  useAppStore.getState().updateElement(textId, { x: 200 });
  const snap2 = takeSnap();
  snapShots.push(snap2);
  assertEq('Step2', 'pastLength', 2, snap2.pastLength);
  assertEq('Step2', 'text x=200', 200, snap2.project.elements.find((el) => el.id === textId)!.x);

  useAppStore.getState().applyTemplate('progress');
  const snap3 = takeSnap();
  snapShots.push(snap3);
  assertEq('Step3', 'selectedElementId === null', true, snap3.selectedElementId === null);
  assertEq('Step3', 'elements.length > 1', true, snap3.project.elements.length > 1);

  const firstProgId = snap3.project.elements[0].id;
  const progLenBefore = snap3.project.elements.length;
  useAppStore.getState().deleteElement(firstProgId);
  const snap4 = takeSnap();
  snapShots.push(snap4);
  assertEq('Step4', 'elements.length', progLenBefore - 1, snap4.project.elements.length);

  const undo = useAppStore.getState().undo;
  undo();
  const u1 = takeSnap();
  assertEq('Undo1', 'pastLength', 3, u1.pastLength);
  assertEq('Undo1', 'futureLength', 1, u1.futureLength);
  compareProject('Undo1 vs Snap3', snapShots[3].project, u1.project);
  assertEq('Undo1 vs Snap3', 'selectedElementId', snapShots[3].selectedElementId, u1.selectedElementId);

  undo();
  const u2 = takeSnap();
  assertEq('Undo2', 'pastLength', 2, u2.pastLength);
  assertEq('Undo2', 'futureLength', 2, u2.futureLength);
  compareProject('Undo2 vs Snap2', snapShots[2].project, u2.project);
  assertEq('Undo2 vs Snap2', 'selectedElementId', snapShots[2].selectedElementId, u2.selectedElementId);

  undo();
  const u3 = takeSnap();
  assertEq('Undo3', 'pastLength', 1, u3.pastLength);
  assertEq('Undo3', 'futureLength', 3, u3.futureLength);
  compareProject('Undo3 vs Snap1', snapShots[1].project, u3.project);
  assertEq('Undo3 vs Snap1', 'selectedElementId', snapShots[1].selectedElementId, u3.selectedElementId);

  undo();
  const u4 = takeSnap();
  assertEq('Undo4', 'pastLength', 0, u4.pastLength);
  assertEq('Undo4', 'futureLength', 4, u4.futureLength);
  compareProject('Undo4 vs Snap0', snapShots[0].project, u4.project);
  assertEq('Undo4 vs Snap0', 'selectedElementId', snapShots[0].selectedElementId, u4.selectedElementId);

  const redo = useAppStore.getState().redo;
  redo();
  const r1 = takeSnap();
  assertEq('Redo1', 'pastLength', 1, r1.pastLength);
  assertEq('Redo1', 'futureLength', 3, r1.futureLength);
  compareProject('Redo1 vs Snap1', snapShots[1].project, r1.project);
  assertEq('Redo1 vs Snap1', 'selectedElementId', snapShots[1].selectedElementId, r1.selectedElementId);

  redo();
  const r2 = takeSnap();
  assertEq('Redo2', 'pastLength', 2, r2.pastLength);
  assertEq('Redo2', 'futureLength', 2, r2.futureLength);
  compareProject('Redo2 vs Snap2', snapShots[2].project, r2.project);
  assertEq('Redo2 vs Snap2', 'selectedElementId', snapShots[2].selectedElementId, r2.selectedElementId);

  redo();
  const r3 = takeSnap();
  assertEq('Redo3', 'pastLength', 3, r3.pastLength);
  assertEq('Redo3', 'futureLength', 1, r3.futureLength);
  compareProject('Redo3 vs Snap3', snapShots[3].project, r3.project);
  assertEq('Redo3 vs Snap3', 'selectedElementId', snapShots[3].selectedElementId, r3.selectedElementId);

  redo();
  const r4 = takeSnap();
  assertEq('Redo4', 'pastLength', 4, r4.pastLength);
  assertEq('Redo4', 'futureLength', 0, r4.futureLength);
  compareProject('Redo4 vs Snap4', snapShots[4].project, r4.project);
  assertEq('Redo4 vs Snap4', 'selectedElementId', snapShots[4].selectedElementId, r4.selectedElementId);

  undo();
  undo();
  const final = takeSnap();
  assertEq('Final', 'pastLength', 2, final.pastLength);
  assertEq('Final', 'futureLength', 2, final.futureLength);
  compareProject('Final vs Snap2', snapShots[2].project, final.project);
  assertEq('Final vs Snap2', 'selectedElementId', snapShots[2].selectedElementId, final.selectedElementId);

  console.log('✅ undoRedo.test.ts: passed');
};

runTest();
