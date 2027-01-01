// @vitest-environment happy-dom
import { beforeAll, expect, it, vi } from 'vitest';
import type { ChartController } from '../chart/controller';
import type { AnySeries } from '../chart/types/registry';
import type { IndicatorRunResult } from '../net/types';
import { makeChart, never, stubBrowser } from '../testing/chart';
import * as edits from './edits';
import { Layer } from './layer';
import { IndicatorManager } from './manager';
import { BARS } from './order';

/** What scripts draw here: only a box, or a box and a curve. */
const scripts: Record<string, object> = {
  box: { plots: [] },
  other: { plots: [] },
  nothing: { plots: [{ index: 0, title: 'Empty', style: 'line', width: 1, color: '#2962ff', values: [null, null] }] },
  curve: { plots: [{ index: 0, title: 'Line', style: 'line', width: 1, color: '#2962ff', values: [100, 101] }] },
};
const names = Object.keys(scripts);
const t = [1_700_000_000, 1_700_086_400];
const result = (id: string): IndicatorRunResult =>
  ({ id, title: id, short: id, pane: 'overlay', precision: 2, format: 'price', symbol: 'US:A', tf: '1D', t, inputs: [], boxes: [{ t1: t[0], t2: t[1], top: 101, bottom: 99 }], cached: false, computeMs: 1, ...scripts[id] }) as unknown as IndicatorRunResult;

let c: ChartController;
let m: IndicatorManager;

/** Each sheet of drawings with the series it is painted with */
const on = new Map<Layer, AnySeries | null>();

/** The bars and the scripts, from back to front as the library paints them: series after series, each with what is attached to it. */
const painted = (): string[] => {
  const all = [...on].filter(([l]) => l.paneViews()[0]?.zOrder?.() === 'normal').map(([l, s]) => ({ name: l.result?.id ?? '', at: (s?.seriesOrder() ?? NaN) + 0.5 }));
  const sorted = [...all, { name: BARS, at: c.mainSeries().seriesOrder() }].sort((x, y) => x.at - y.at).map((x) => x.name);
  // A curve and the box of its script count as one while nothing is between them.
  return sorted.filter((name, i) => name !== sorted[i - 1]);
};

beforeAll(async () => {
  stubBrowser();
  const attachTo = Layer.prototype.attachTo;
  Layer.prototype.attachTo = function (this: Layer, s, ...more) {
    attachTo.call(this, s, ...more);
    if (s) on.set(this, s);
    else on.delete(this);
  };
  m = new IndicatorManager({ run: async ({ id }) => result(id ?? ''), subscribe: () => undefined, onUpdate: never, onError: never, onResumed: never });
  c = await makeChart({ symbol: 'US:A', tf: '1D', type: 'candles', indicators: Object.keys(scripts).map((id) => ({ key: id, id, visible: true })) } as never, [m]);
  await vi.waitFor(() => expect(names.every((k) => m.result(k))).toBe(true));
});

it('puts what scripts draw in front of the bars, until it is sent behind them', () => {
  expect(painted()).toEqual([BARS, ...names]);
  edits.reorder(m, 'box', 'back');
  expect(painted()).toEqual(['box', BARS, 'other', 'nothing', 'curve']);
  edits.reorder(m, 'other', 'forward');
  expect(painted(), 'also among themselves').toEqual(['box', BARS, 'nothing', 'other', 'curve']);
});

it('puts the bars in front of everything scripts draw, and keeps them there', async () => {
  edits.reorder(m, BARS, 'front');
  expect(painted()).toEqual(['box', 'nothing', 'other', 'curve', BARS]);
  c.setType('bars');
  expect(painted(), 'with another series of bars').toEqual(['box', 'nothing', 'other', 'curve', BARS]);
  await c.reload();
  await expect.poll(() => names.every((k) => m.result(k))).toBe(true);
  expect(painted(), 'after a reload').toEqual(['box', 'nothing', 'other', 'curve', BARS]);
});

it('keeps the order under the pointer', () => {
  expect(c.lwc.options().hoveredSeriesOnTop).toBe(false);
});

it('takes the heights from the bars where a script has no curve', () => {
  const asked = vi.spyOn(c.mainSeries(), 'priceToCoordinate');
  const box = [...on.keys()].find((l) => l.result?.id === 'box');
  const scope = { context: document.createElement('canvas').getContext('2d'), horizontalPixelRatio: 1, verticalPixelRatio: 1, bitmapSize: { width: 800, height: 400 }, mediaSize: { width: 800, height: 400 } };
  box?.paneViews()[0].renderer()?.draw({ useBitmapCoordinateSpace: (f: (x: typeof scope) => void) => f(scope) } as never);
  expect(asked.mock.calls.flat()).toEqual(expect.arrayContaining([101, 99]));
});
