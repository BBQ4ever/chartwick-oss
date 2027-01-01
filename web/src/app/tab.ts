import type { ChartController } from '../chart/controller';
import { charts } from '../chart/host';
import { clockOf, previousClose } from '../chart/sessions';
import { commands } from '../core/commands';
import { contextMenus } from '../core/contextmenu';
import { formatPct, shortSymbol } from '../core/format';
import { prefs } from '../core/store';
import { GROUPS } from '../layout/groups';
import { workspace } from '../layout/workspace';
import { setTitle } from '../ui/title';
import './tab-messages';

/** What the title of the browser tab can show, in this order */
export const PARTS = ['symbol', 'price', 'change', 'interval', 'layout'] as const;
export type TitlePart = (typeof PARTS)[number];
const TITLE = 'tabTitle';
const parts = (): TitlePart[] => {
  const now = prefs.get<string[]>(TITLE, ['symbol', 'interval']);
  return PARTS.filter((p) => now.includes(p));
};

/** Tabs with the same colour show the same symbol. */
export const TAB_COLORS = { ...GROUPS, yellow: '#fbc02d', cyan: '#00bcd4', brown: '#8d6e63' } as const;
type TabColor = keyof typeof TAB_COLORS;
const COLOR = 'chartwick.tabColor';
let color: TabColor | null = null;

const isColor = (v: unknown): v is TabColor => typeof v === 'string' && Object.hasOwn(TAB_COLORS, v);

export function titleOf(show: readonly TitlePart[], c: { symbol: string; price: string; change: string; interval: string; layout: string } | null): string {
  const text = c ? show.map((p) => (p === 'symbol' ? shortSymbol(c.symbol) : c[p])).filter(Boolean).join(' ') : '';
  return text ? `${text} · Chartwick` : 'Chartwick';
}

/** The change is the one since the close of the day before. */
function factsOf(c: ChartController): Parameters<typeof titleOf>[1] {
  const last = c.stale ? undefined : c.data.last;
  const before = previousClose(c.data.sourceBars(), c.tf, clockOf(c.info));
  return {
    symbol: c.symbol,
    interval: c.tf,
    layout: workspace.name,
    price: last ? c.formatPrice(last.close) : '',
    change: last && before ? formatPct((last.close - before) / before) : '',
  };
}

/** A tab in the background gets no frames, and is read at a glance: twice a second is enough. */
const TITLE_MS = 500;

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M7 0H25a7 7 0 0 1 7 7V25a7 7 0 0 1 -7 7H7a7 7 0 0 1 -7 -7V7a7 7 0 0 1 7 -7z" fill="#202228"/><path d="M7 0H25a7 7 0 0 1 7 7V25a7 7 0 0 1 -7 7H7a7 7 0 0 1 -7 -7V7a7 7 0 0 1 7 -7zM7 1H25a6 6 0 0 1 6 6V25a6 6 0 0 1 -6 6H7a6 6 0 0 1 -6 -6V7a6 6 0 0 1 6 -6z" fill="#555b69" fill-rule="evenodd"/><path d="M2.5 6H5.5a0.5 0.5 0 0 1 0.5 0.5V15.5a0.5 0.5 0 0 1 -0.5 0.5H2.5a0.5 0.5 0 0 1 -0.5 -0.5V6.5a0.5 0.5 0 0 1 0.5 -0.5zM3 4H5V6H3V4zM8.5 16H11.5a0.5 0.5 0 0 1 0.5 0.5V25.5a0.5 0.5 0 0 1 -0.5 0.5H8.5a0.5 0.5 0 0 1 -0.5 -0.5V16.5a0.5 0.5 0 0 1 0.5 -0.5zM9 26H11V28H9V26zM14.5 10H17.5a0.5 0.5 0 0 1 0.5 0.5V19.5a0.5 0.5 0 0 1 -0.5 0.5H14.5a0.5 0.5 0 0 1 -0.5 -0.5V10.5a0.5 0.5 0 0 1 0.5 -0.5zM15 8H17V10H15V8z" fill="#f5f3ee"/><path d="M26.5 6H29.5a0.5 0.5 0 0 1 0.5 0.5V15.5a0.5 0.5 0 0 1 -0.5 0.5H26.5a0.5 0.5 0 0 1 -0.5 -0.5V6.5a0.5 0.5 0 0 1 0.5 -0.5zM27 4H29V6H27V4z" fill="#ff6a3d"/>`;

/** The colour as a dot on the icon of the tab */
function drawIcon(): void {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  if (link) link.href = color ? `data:image/svg+xml,${encodeURIComponent(`${ICON}<circle cx="24" cy="24" r="7" fill="${TAB_COLORS[color]}" stroke="#202228" stroke-width="2"/></svg>`)}` : '/favicon.svg';
}

/** The browser tab: its title, and its colour, by which tabs change their symbol together. */
export function registerTab(): () => void {
  let chart: ChartController | null = null;
  let offBars: () => void = () => undefined;
  let timer = 0;
  const write = (): void => {
    timer = 0;
    setTitle(titleOf(parts(), chart && factsOf(chart)));
  };
  const draw = (): void => {
    timer ||= window.setTimeout(write, TITLE_MS);
  };
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('chartwick-tabs') : null;
  let symbol = '';
  const setColor = (next: TabColor | null): void => {
    color = next;
    try {
      if (next) sessionStorage.setItem(COLOR, next);
      else sessionStorage.removeItem(COLOR);
    } catch {
      // Storage is blocked: the colour lasts until a reload.
    }
    drawIcon();
  };
  try {
    const old = sessionStorage.getItem(COLOR);
    if (isColor(old)) setColor(old);
  } catch {
    // See above.
  }
  const follow = (c: ChartController | null): void => {
    if (c !== chart) {
      offBars();
      chart = c;
      offBars = c?.events.on('bars', draw) ?? (() => undefined);
    }
    draw();
    const now = c?.symbol ?? '';
    // Another chart becoming the active one is no change of the symbol.
    if (now === symbol) return;
    symbol = now;
    if (color && now) channel?.postMessage({ color, symbol: now });
  };
  channel?.addEventListener('message', (ev: MessageEvent<{ color?: unknown; symbol?: unknown }>) => {
    const { color: from, symbol: to } = ev.data;
    if (!color || from !== color || typeof to !== 'string' || to === symbol) return;
    // Not sent on: every tab hears the first one.
    symbol = to;
    workspace.setSymbol(to);
  });
  follow(charts.active());
  write();
  const off = [
    workspace.events.on('active', follow),
    workspace.events.on('layout', draw),
    prefs.on(TITLE, draw),
    commands.register([
      {
        id: 'app.tabTitle',
        title: 'app.tabTitle',
        category: 'view',
        hidden: true,
        checked: (raw) => parts().includes((raw as { part: TitlePart }).part),
        run: (raw) => {
          const { part } = raw as { part: TitlePart };
          prefs.set(TITLE, parts().includes(part) ? parts().filter((p) => p !== part) : [...parts(), part]);
        },
      },
      {
        id: 'app.tabColor',
        title: 'app.tabColor',
        category: 'view',
        hidden: true,
        when: () => channel !== null,
        checked: (raw) => ((raw as { color?: TabColor }).color ?? null) === color,
        run: (raw) => {
          const { color: next } = raw as { color?: TabColor };
          setColor(isColor(next) ? next : null);
        },
      },
    ]),
    contextMenus.register('layout.tab', () => [
      {
        id: 'browser',
        order: 50,
        items: [
          { label: 'app.tabTitle', icon: 'text-color', submenu: PARTS.map((part) => ({ command: 'app.tabTitle', arg: { part }, label: `app.tabTitle.${part}`, keepOpen: true })) },
          {
            label: 'app.tabColor',
            icon: 'dot',
            color: color ? TAB_COLORS[color] : undefined,
            submenu: [
              { header: 'app.tabColor.how' },
              { swatches: (Object.keys(TAB_COLORS) as TabColor[]).map((c) => ({ command: 'app.tabColor', arg: { color: c }, label: `app.color.${c}`, color: TAB_COLORS[c] })) },
              { command: 'app.tabColor', arg: {}, label: 'app.tabColor.none' },
            ],
          },
        ],
      },
    ]),
  ];
  return () => {
    off.forEach((f) => f());
    offBars();
    window.clearTimeout(timer);
    channel?.close();
  };
}
