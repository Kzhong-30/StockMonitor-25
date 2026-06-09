const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 3000;
const MIN_W = 50;
const MIN_H = 30;

type ResizeResult = {
  newW: number;
  newH: number;
  newX: number;
  newY: number;
};

const resizeFormula = (
  handle: string,
  _startX: number,
  _startY: number,
  startW: number,
  startH: number,
  elementX: number,
  elementY: number,
  dx: number,
  dy: number
): ResizeResult => {
  let newW = startW;
  let newH = startH;
  let newX = elementX;
  let newY = elementY;

  if (handle.includes('e')) {
    newW = Math.max(MIN_W, Math.min(CANVAS_WIDTH - elementX, startW + dx));
  }
  if (handle.includes('w')) {
    newW = Math.max(MIN_W, Math.min(startW + elementX, startW - dx));
    newX = elementX + (startW - newW);
  }
  if (handle.includes('s')) {
    newH = Math.max(MIN_H, Math.min(CANVAS_HEIGHT - elementY, startH + dy));
  }
  if (handle.includes('n')) {
    newH = Math.max(MIN_H, Math.min(startH + elementY, startH - dy));
    newY = elementY + (startH - newH);
  }

  return { newW, newH, newX, newY };
};

const assertEq = (testName: string, field: string, expected: unknown, actual: unknown, extra?: string) => {
  if (expected !== actual) {
    console.error(`[${testName}] Assertion failed for "${field}":`);
    console.error(`  expected:`, expected);
    console.error(`  actual:  `, actual);
    if (extra) console.error(`  context:`, extra);
    throw new Error(`[${testName}] ${field} mismatch`);
  }
};

type HandleTestParams = {
  label: string;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  elementX: number;
  elementY: number;
  dx: number;
  dy: number;
  clientX: number;
  clientY: number;
};

const getHandlePos = (handle: string, x: number, y: number, w: number, h: number) => {
  const HANDLE_OFFSET = 8;
  switch (handle) {
    case 'nw': return { hx: x - HANDLE_OFFSET, hy: y - HANDLE_OFFSET };
    case 'ne': return { hx: x + w - HANDLE_OFFSET, hy: y - HANDLE_OFFSET };
    case 'sw': return { hx: x - HANDLE_OFFSET, hy: y + h - HANDLE_OFFSET };
    case 'se': return { hx: x + w - HANDLE_OFFSET, hy: y + h - HANDLE_OFFSET };
    default: throw new Error(`Unknown handle: ${handle}`);
  }
};

const verifyHandleOffset = (
  handle: string,
  params: HandleTestParams,
  result: ResizeResult
) => {
  const start = getHandlePos(handle, params.elementX, params.elementY, params.startW, params.startH);
  const end = getHandlePos(handle, result.newX, result.newY, result.newW, result.newH);

  const startOffsetX = params.clientX - start.hx;
  const startOffsetY = params.clientY - start.hy;
  const endClientX = params.clientX + params.dx;
  const endClientY = params.clientY + params.dy;
  const endOffsetX = endClientX - end.hx;
  const endOffsetY = endClientY - end.hy;

  const ctx = `start(${start.hx},${start.hy}) end(${end.hx},${end.hy}) client(${params.clientX},${params.clientY})->(${endClientX},${endClientY})`;

  if (startOffsetX !== endOffsetX) {
    console.error(`[${params.label}] ${handle} handle X offset invariant FAILED:`);
    console.error(`  startOffsetX=${startOffsetX}, endOffsetX=${endOffsetX}`);
    console.error(`  ${ctx}`);
    throw new Error(`[${params.label}] ${handle} handle X offset invariant failed`);
  }
  if (startOffsetY !== endOffsetY) {
    console.error(`[${params.label}] ${handle} handle Y offset invariant FAILED:`);
    console.error(`  startOffsetY=${startOffsetY}, endOffsetY=${endOffsetY}`);
    console.error(`  ${ctx}`);
    throw new Error(`[${params.label}] ${handle} handle Y offset invariant failed`);
  }
};

type TestCase = {
  name: string;
  handle: string;
  params: HandleTestParams;
  expected: Partial<ResizeResult>;
  verifyOffset: boolean;
};

const buildParams = (
  p: Partial<HandleTestParams> & {
    label: string;
    startW: number;
    startH: number;
    elementX: number;
    elementY: number;
    dx: number;
    dy: number;
  }
): HandleTestParams => ({
  label: p.label,
  startX: p.startX ?? 100,
  startY: p.startY ?? 100,
  startW: p.startW,
  startH: p.startH,
  elementX: p.elementX,
  elementY: p.elementY,
  dx: p.dx,
  dy: p.dy,
  clientX: p.clientX ?? 100,
  clientY: p.clientY ?? 100,
});

const runHandleTests = (handle: string, cases: TestCase[]) => {
  cases.forEach((tc) => {
    const result = resizeFormula(
      tc.handle,
      tc.params.startX,
      tc.params.startY,
      tc.params.startW,
      tc.params.startH,
      tc.params.elementX,
      tc.params.elementY,
      tc.params.dx,
      tc.params.dy
    );
    if (tc.expected.newW !== undefined) {
      assertEq(tc.name, 'newW', tc.expected.newW, result.newW, `dx=${tc.params.dx}, startW=${tc.params.startW}, elementX=${tc.params.elementX}`);
    }
    if (tc.expected.newH !== undefined) {
      assertEq(tc.name, 'newH', tc.expected.newH, result.newH, `dy=${tc.params.dy}, startH=${tc.params.startH}, elementY=${tc.params.elementY}`);
    }
    if (tc.expected.newX !== undefined) {
      assertEq(tc.name, 'newX', tc.expected.newX, result.newX, `dx=${tc.params.dx}, elementX=${tc.params.elementX}, startW=${tc.params.startW}, newW=${result.newW}`);
    }
    if (tc.expected.newY !== undefined) {
      assertEq(tc.name, 'newY', tc.expected.newY, result.newY, `dy=${tc.params.dy}, elementY=${tc.params.elementY}, startH=${tc.params.startH}, newH=${result.newH}`);
    }
    if (tc.verifyOffset) {
      verifyHandleOffset(handle, tc.params, result);
    }
  });
};

const nwTests: TestCase[] = [
  {
    name: 'NW 正常拖拽-向左上方扩大',
    handle: 'nw',
    params: buildParams({
      label: 'NW-normal',
      startW: 400, startH: 300,
      elementX: 200, elementY: 200,
      dx: -100, dy: -80,
    }),
    expected: { newW: 500, newH: 380, newX: 100, newY: 120 },
    verifyOffset: true,
  },
  {
    name: 'NW 边界情况-拖到最左最上触发x>=0 y>=0，停在边界',
    handle: 'nw',
    params: buildParams({
      label: 'NW-boundary',
      startW: 400, startH: 300,
      elementX: 50, elementY: 40,
      dx: -200, dy: -200,
    }),
    expected: { newW: 450, newH: 340, newX: 0, newY: 0 },
    verifyOffset: false,
  },
  {
    name: 'NW 过度拖拽-超过最小宽高限制，停在MIN_W/MIN_H',
    handle: 'nw',
    params: buildParams({
      label: 'NW-exceed',
      startW: 100, startH: 80,
      elementX: 100, elementY: 100,
      dx: 500, dy: 500,
    }),
    expected: { newW: 50, newH: 30, newX: 150, newY: 150 },
    verifyOffset: false,
  },
];

const neTests: TestCase[] = [
  {
    name: 'NE 正常拖拽-向右上方扩大',
    handle: 'ne',
    params: buildParams({
      label: 'NE-normal',
      startW: 400, startH: 300,
      elementX: 200, elementY: 200,
      dx: 80, dy: -60,
    }),
    expected: { newW: 480, newH: 360, newX: 200, newY: 140 },
    verifyOffset: true,
  },
  {
    name: 'NE 边界情况-拖到最右(CANVAS_WIDTH)最上(y=0)触发边界',
    handle: 'ne',
    params: buildParams({
      label: 'NE-boundary',
      startW: 200, startH: 150,
      elementX: 1050, elementY: 50,
      dx: 500, dy: -500,
    }),
    expected: { newW: 150, newH: 200, newX: 1050, newY: 0 },
    verifyOffset: false,
  },
  {
    name: 'NE 过度拖拽-超过最小宽高限制',
    handle: 'ne',
    params: buildParams({
      label: 'NE-exceed',
      startW: 100, startH: 80,
      elementX: 100, elementY: 100,
      dx: -500, dy: 500,
    }),
    expected: { newW: 50, newH: 30, newX: 100, newY: 150 },
    verifyOffset: false,
  },
];

const swTests: TestCase[] = [
  {
    name: 'SW 正常拖拽-向左下方扩大',
    handle: 'sw',
    params: buildParams({
      label: 'SW-normal',
      startW: 400, startH: 300,
      elementX: 200, elementY: 200,
      dx: -70, dy: 90,
    }),
    expected: { newW: 470, newH: 390, newX: 130, newY: 200 },
    verifyOffset: true,
  },
  {
    name: 'SW 边界情况-拖到最左(x=0)最下(CANVAS_HEIGHT)触发边界',
    handle: 'sw',
    params: buildParams({
      label: 'SW-boundary',
      startW: 300, startH: 200,
      elementX: 50, elementY: 2850,
      dx: -500, dy: 500,
    }),
    expected: { newW: 350, newH: 150, newX: 0, newY: 2850 },
    verifyOffset: false,
  },
  {
    name: 'SW 过度拖拽-超过最小宽高限制',
    handle: 'sw',
    params: buildParams({
      label: 'SW-exceed',
      startW: 100, startH: 80,
      elementX: 100, elementY: 100,
      dx: 500, dy: -500,
    }),
    expected: { newW: 50, newH: 30, newX: 150, newY: 100 },
    verifyOffset: false,
  },
];

const seTests: TestCase[] = [
  {
    name: 'SE 正常拖拽-向右下方扩大',
    handle: 'se',
    params: buildParams({
      label: 'SE-normal',
      startW: 400, startH: 300,
      elementX: 200, elementY: 200,
      dx: 60, dy: 50,
    }),
    expected: { newW: 460, newH: 350, newX: 200, newY: 200 },
    verifyOffset: true,
  },
  {
    name: 'SE 边界情况-拖到最右最下触发边界',
    handle: 'se',
    params: buildParams({
      label: 'SE-boundary',
      startW: 200, startH: 150,
      elementX: 1050, elementY: 2880,
      dx: 500, dy: 500,
    }),
    expected: { newW: 150, newH: 120, newX: 1050, newY: 2880 },
    verifyOffset: false,
  },
  {
    name: 'SE 过度拖拽-超过最小宽高限制',
    handle: 'se',
    params: buildParams({
      label: 'SE-exceed',
      startW: 100, startH: 80,
      elementX: 100, elementY: 100,
      dx: -500, dy: -500,
    }),
    expected: { newW: 50, newH: 30, newX: 100, newY: 100 },
    verifyOffset: false,
  },
];

const runAllTests = () => {
  runHandleTests('nw', nwTests);
  runHandleTests('ne', neTests);
  runHandleTests('sw', swTests);
  runHandleTests('se', seTests);
  console.log('✅ resize.test.ts: passed');
};

runAllTests();
