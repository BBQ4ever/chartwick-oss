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

const t = [1_700_000_000, 1_700_086_400];
const line = { index: 0, title: 'Line', style: 'line', width: 1, color: '#2962ff' };
const box = { boxes: [{ t1: t[0], t2: t[1], top: 101, bottom: 99 }] };
/** What the scripts here draw */
const scripts: Record<string, object> = {
  box: { plots: [], ...box },
  other: { plots: [], ...box },
  empty: { plots: [{ ...line, values: [null, null] }], ...box },
  curve: { plots: [{ ...line, values: [100, 101] }], ...box },
  ground: { plots: [], aboveChart: true, bgcolors: [{ runs: [{ t1: t[0], t2: t[1], c: '#ff0000' }] }] },
};
const names = Object.keys(scripts);
const result = (id: string): IndicatorRunResult =>
  ({ id, title: id, short: id, pane: 'overlay', precision: 2, format: 'price', symbol: 'US:A', tf: '1D', t, inputs: [], cached: false, computeMs: 1, ...scripts[id] }) as unknown as IndicatorRunResult;

let c: ChartController;
let m: IndicatorManager;

/** Every sheet of drawings with the series it is painted after */
const on = new Map<Layer, AnySeries>();

/** The bars and the scripts whose drawings lie between the series, from back to front. */
const painted = (): string[] => {
  const sheets = [...on].filter(([l]) => l.paneViews()[0]?.zOrder?.() === 'normal').map(([l, s]) => ({ name: l.result?.id ?? '', at: s.seriesOrder() + 0.5 }));
  const all = [...sheets, { name: BARS, at: c.mainSeries().seriesOrder() }].sort((x, y) => x.at - y.at).map((x) => x.name);
  return all.filter((name, i) => name !== all[i - 1]); // a curve is a sheet of its own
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
  c = await makeChart({ symbol: 'US:A', tf: '1D', type: 'candles', indicators: names.map((id) => ({ key: id, id, visible: true })) } as never, [m]);
  await vi.waitFor(() => expect(names.every((k) => m.result(k))).toBe(true));
});

it('what scripts draw lies in front of the bars, until it is sent behind them', () => {
  expect(painted()).toEqual([BARS, ...names]);
  edits.reorder(m, 'box', 'back');
  expect(painted()).toEqual(['box', BARS, 'other', 'empty', 'curve', 'ground']);
  edits.reorder(m, 'ground', 'backward');
  edits.reorder(m, 'other', 'forward');
  expect(painted(), 'also among themselves').toEqual(['box', BARS, 'empty', 'other', 'ground', 'curve']);
});

it('the bars stay in front of it once they are brought there', async () => {
  edits.reorder(m, BARS, 'front');
  // A background behind the bars lies below all series.
  const behind = ['box', 'empty', 'other', 'curve', BARS];
  expect(painted()).toEqual(behind);
  c.setType('bars');
  expect(painted(), 'with another series of bars').toEqual(behind);
  await c.reload();
  await vi.waitFor(() => expect(names.every((k) => m.result(k))).toBe(true));
  expect(painted(), 'after a reload').toEqual(behind);
  expect(c.lwc.options().hoveredSeriesOnTop, 'and under the pointer').toBe(false);
});

it('a script without a curve takes the heights from the bars', () => {
  const asked = vi.spyOn(c.mainSeries(), 'priceToCoordinate');
  const sheet = [...on.keys()].find((l) => l.result?.id === 'box');
  const scope = { context: document.createElement('canvas').getContext('2d'), horizontalPixelRatio: 1, verticalPixelRatio: 1, bitmapSize: { width: 800, height: 400 }, mediaSize: { width: 800, height: 400 } };
  sheet?.paneViews()[0].renderer()?.draw({ useBitmapCoordinateSpace: (f: (x: typeof scope) => void) => f(scope) } as never);
  expect(asked.mock.calls.flat()).toEqual(expect.arrayContaining([101, 99]));
});
