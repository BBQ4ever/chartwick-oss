import { colours, near, over, run, start, zoomTo } from '../chart.mjs';
import { ready, until } from '../lib.mjs';
import { drawn } from '../menus.mjs';

export const serverArgs = ['-tick', '0'];

const COLOUR = '#ffcc00';
const script = (name, draws) => `//@version=6
indicator("${name}", overlay = true${draws.includes('bgcolor(') ? ', behind_chart = false' : ''})
${draws}
`;
const BOX = script('Box', `if barstate.islast
    box.new(bar_index - 20, ta.highest(high, 21) + 1, bar_index + 1, ta.lowest(low, 21) - 1, border_color = ${COLOUR}, bgcolor = ${COLOUR})`);
const GROUND = script('Ground', `bgcolor(last_bar_index - bar_index < 21 ? ${COLOUR} : na)`);

/** Adds a script that draws on the bars, and gives its key. */
async function add(page, name, source) {
  const id = await page.evaluate(async ([n, s]) => (await (await fetch('/api/scripts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: n, source: s }) })).json()).id, [name, source]);
  await run(page, 'indicator.add', { id, name });
  const key = await until(page, (i) => { const m = window.__chartwick.chart().plugin('indicators'); const x = m.list().find((e) => e.id === i); return x && m.result(x.key) ? x.key : null; }, id);
  await drawn(page);
  return key;
}

/** The middle of the largest body among the newest bars, and the colour the bar has there. */
const body = (page) =>
  page.evaluate(() => {
    const c = window.__chartwick.chart();
    const n = c.data.length;
    const bar = Array.from({ length: 12 }, (_, i) => n - 2 - i).sort((a, b) => Math.abs(c.data.bars[b].close - c.data.bars[b].open) - Math.abs(c.data.bars[a].close - c.data.bars[a].open))[0];
    const { open, close } = c.data.bars[bar];
    const { up, down } = c.settings.get().symbol;
    return { bar, price: (open + close) / 2, colour: close >= open ? up : down };
  });

/** What scripts draw on the bars lies where the user puts it. */
export default async function (t) {
  const page = await t.open();
  await start(page, 'US:TEST', '1D');
  await zoomTo(page, 40);
  const at = await body(page);
  const shows = async (css, what) => {
    await drawn(page);
    const [got] = await colours(page, [at]);
    t.ok(near(got, over(css), 8), `${what}: ${got}, not ${css}`);
  };

  for (const [name, source] of [['Box', BOX], ['Ground', GROUND]]) {
    await t.step(`${name}: in front of the bars, and behind them`, async () => {
      await shows(at.colour, 'without the script');
      const key = await add(page, name, source);
      await shows(COLOUR, 'the script is in front');
      const p = await page.evaluate((b) => {
        const c = window.__chartwick.chart();
        const box = c.root.getBoundingClientRect();
        return { x: box.left + c.panes.rect('main').left + c.lwc.timeScale().logicalToCoordinate(b.bar), y: box.top + c.panes.rect('main').top + c.panes.priceToY('main', b.price) };
      }, at);
      await page.mouse.move(p.x, p.y);
      await page.mouse.move(p.x + 1, p.y);
      await page.evaluate(() => window.__chartwick.chart().lwc.clearCrosshairPosition());
      await shows(COLOUR, 'also under the pointer');
      await t.shot(page, `${name}-front`);
      await run(page, 'chart.series.order', { dir: 'front' });
      await shows(at.colour, 'the bars are brought to the front');
      await t.shot(page, `${name}-behind`);
      await page.evaluate(() => { const c = window.__chartwick.chart(); c.setType('bars'); c.setType('candles'); });
      await shows(at.colour, 'after another chart type');
      await run(page, 'indicator.order', { ids: [key], dir: 'front' });
      await shows(COLOUR, 'the script is brought to the front again');
      await run(page, 'indicator.order', { ids: [key], dir: 'back' });
      await shows(at.colour, 'the script is sent back');
      await page.evaluate((k) => { const m = window.__chartwick.chart().plugin('indicators'); m.apply(m.list().filter((i) => i.key !== k)); }, key);
    });
  }

  await t.step('two scripts: the one that is put on top covers the other', async () => {
    const low = await add(page, 'Box', BOX);
    await add(page, 'Other', BOX.replaceAll(COLOUR, '#00ccff'));
    await shows('#00ccff', 'the newest is on top');
    await run(page, 'indicator.order', { ids: [low], dir: 'front' });
    await shows(COLOUR, 'the first one is brought to the front');
  });
}
