// @vitest-environment jsdom
import '../../../polyfills';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import theme from '../../../styles/theme/theme';

const fetchBoard = vi.fn(async () => ({ metric: 'globalRanking', createdAt: 1, around: [],
  top: Array.from({ length: 10 }, (_, i) => ({ mainChar: `G${i + 1}`, value: 20000 - i, rank: i + 1, globalRank: i + 1 })) }));
vi.mock('../../../services/leaderboards', () => ({ fetchBoard }));
vi.mock('@hooks/useProfileBannerState', () => ({ default: () => ({ isVisible: false }) }));
const Overview = (await import('@components/leaderboards/Overview')).default;
const { buildMetaIndex } = await import('@components/leaderboards/format');

const index = buildMetaIndex({ tabs: [
  { key: 'account', label: 'Account', sections: [{ name: 'Log', metrics: [
    { key: 'logBook', label: 'Log Book', section: 'Log', notation: 'default', maxed: true, top: 100, topTies: 40 },
    { key: 'coins', label: 'Coins', section: 'Log', notation: 'default' }
  ] }] },
  { key: 'skills', label: 'Skills', sections: [{ name: 'Skills', metrics: [
    { key: 'mining', label: 'Mining', section: 'Skills', notation: 'default' },
    { key: 'farming', label: 'Farming', section: 'Skills', notation: 'default' }
  ] }] }
] });
const data = {
  createdAt: 1,
  player: { mainChar: 'Baker333', rank: 75, compositeScore: 14901.02, totalUsers: 2608, bestMetrics: [] },
  ranks: { mining: { r: 3, v: 240, p: 0.2, t: 1, nr: 2, nv: 250 }, farming: { r: 1, v: 9, p: 0.1, t: 1 } }
};
const self = { name: null, pending: false, participation: null, lastUpload: null };
const logged = { name: 'Baker333', kind: 'logged' };
const renderOverview = (props) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <ThemeProvider theme={theme}>
      <Overview index={index} showAnonymous highlight={{}} self={self} onOpen={() => {}} onTab={() => {}} {...props}/>
    </ThemeProvider>
  </QueryClientProvider>
);

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('Overview podium', () => {
  const slotOf = (name) => screen.getByText(name).closest('[data-testid="podium-slot"]');

  it('colours the top border by rank, in slot order second, first, third', async () => {
    renderOverview({ player: { context: null } });
    await screen.findByText('G1');
    const slots = screen.getAllByTestId('podium-slot');
    expect(slots.map((slot) => slot.textContent.slice(0, 2))).toEqual(['G2', 'G1', 'G3']);
    expect(getComputedStyle(slotOf('G1')).borderTopColor).toBe('var(--mui-palette-identity-leaderboard-gold)');
    expect(getComputedStyle(slotOf('G2')).borderTopColor).toBe('var(--mui-palette-identity-leaderboard-silver)');
    expect(getComputedStyle(slotOf('G3')).borderTopColor).toBe('var(--mui-palette-identity-leaderboard-bronze)');
  });

  it('gives each tied first place a trophy and gold, and a slot ranked past 3 neither', async () => {
    fetchBoard.mockResolvedValueOnce({ metric: 'globalRanking', createdAt: 1, around: [],
      top: [1, 1, 5, 6, 7, 8, 9, 10, 11, 12].map((rank, i) => ({ mainChar: `M${i}`, value: 1000 - i, rank, globalRank: rank })) });
    renderOverview({ player: { context: null } });
    await screen.findByText('M0');
    expect(screen.getAllByAltText('Rank 1')).toHaveLength(2);
    expect(screen.queryByAltText('Rank 5')).toBeNull();
    expect(getComputedStyle(slotOf('M0')).borderTopColor).toBe('var(--mui-palette-identity-leaderboard-gold)');
    expect(getComputedStyle(slotOf('M1')).borderTopColor).toBe('var(--mui-palette-identity-leaderboard-gold)');
    expect(getComputedStyle(slotOf('M2')).borderTopColor).not.toBe('var(--mui-palette-identity-leaderboard-gold)');
    cleanup();

    // Public ranks with gaps: the trophy follows the rank, not the position.
    fetchBoard.mockResolvedValueOnce({ metric: 'globalRanking', createdAt: 1, around: [],
      top: [2, 3, 5, 6, 7, 8, 9, 10, 11, 12].map((rank) => ({ mainChar: `P${rank}`, value: 1000 - rank, rank, globalRank: rank })) });
    renderOverview({ player: { context: null } });
    await screen.findByText('P2');
    expect(['Rank 1', 'Rank 2', 'Rank 3', 'Rank 5'].map((alt) => screen.queryAllByAltText(alt).length)).toEqual([0, 1, 1, 0]);
    expect(screen.getByText('#5')).toBeTruthy();
  });

  it('puts an anonymous viewed player in their place when the public list skips them', async () => {
    fetchBoard.mockResolvedValueOnce({ metric: 'globalRanking', createdAt: 1, around: [],
      top: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11].map((rank) => ({ mainChar: `P${rank}`, value: 1000 - rank, rank, globalRank: rank })) });
    const anon = { ...data, player: { ...data.player, mainChar: 'Anon#abc123', rank: 9 } };
    renderOverview({ player: { context: { name: 'Anon#abc123', kind: 'searched' }, data: anon }, highlight: { 'Anon#abc123': 'searched' } });
    await screen.findByText('P10');
    const row = screen.getAllByText('Anon#abc123').map((el) => el.closest('[data-testid="rank-row"]')).find(Boolean);
    expect(row.textContent).toMatch(/^#9Anon#abc123/);
  });
});

describe('Overview You card', () => {
  const withMax = { ...data, ranks: {
    mining: { r: 1, v: 304, p: 0.1, t: 1 }, logBook: { r: 1, v: 100, p: 5.6, t: 40 }, coins: { r: 80, v: 5, p: 3, t: 1, nr: 79, nv: 6 }
  } };
  const rankedAs = (rank) => ({ ...data, player: { ...data.player, rank } });

  it('reads as a YOU label, the rank, the points line and the three counters', async () => {
    renderOverview({ player: { context: logged, data: withMax } });
    const label = await screen.findByText('You');
    expect(label.parentElement.textContent).toBe('You · Baker333');
    expect(screen.getByText('#75')).toBeTruthy();
    expect(screen.getByText('of 2,608 · top 2.88% · 14,901.02 pts')).toBeTruthy();
    const tile = (name) => screen.getByText(name).closest('[data-stat-tile]').textContent;
    expect(tile('First places')).toBe('First places1+1 at the max');
    expect(tile('Top 25')).toBe('Top 251');
    expect(tile('Top 100')).toBe('Top 1002');
    expect(document.body.textContent).not.toMatch(/\bcap\b/i);
  });

  it('says which first places are shared, and names the boards behind the counter', async () => {
    const tiedData = { ...withMax, ranks: { ...withMax.ranks, coins: { r: 1, v: 9, p: 3.4, t: 88 } } };
    renderOverview({ player: { context: logged, data: tiedData } });
    await screen.findByText('You');
    expect(screen.getByText('First places').closest('[data-stat-tile]').textContent).toBe('First places21 tied+1 at the max');
    expect(screen.getByText('Mining')).toBeTruthy();
    expect(screen.getByText('Coins (88 players)')).toBeTruthy();
    expect(screen.getByText('Log Book')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'About At the max' }));
    expect((await screen.findByRole('tooltip')).textContent).toMatch(/not counted as first places/);
  });

  it('links a searched player to their profile and offers a way back on the card itself', async () => {
    const onClearPlayer = vi.fn();
    renderOverview({ player: { context: { name: 'Baker333', kind: 'searched' }, data }, self: { ...self, name: 'Me' }, onClearPlayer });
    fireEvent.click(await screen.findByRole('button', { name: 'Back to you, stop viewing Baker333' }));
    expect(screen.getByRole('link', { name: 'Open profile of Baker333' }).getAttribute('href')).toMatch(/\?profile=Baker333$/);
    expect(onClearPlayer).toHaveBeenCalledTimes(1);
  });

  it('marks a searched player in their own colour and words their panels as theirs, with no tie line when none is at the max', async () => {
    const searched = { ...data, player: { ...data.player, bestMetrics: [{ metric: 'mining', value: 240, rank: 3, topPercent: 0.2 }] } };
    renderOverview({ player: { context: { name: 'Baker333', kind: 'searched' }, data: searched } });
    const label = await screen.findByText('Searched player');
    expect(label.parentElement.textContent).toBe('Searched player · Baker333');
    expect(getComputedStyle(label.parentElement).color).toBe('var(--mui-palette-identity-leaderboard-searched)');
    expect(screen.queryByText(/tied at the max/)).toBeNull();
    expect(screen.getByText('Highlights')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Around them' })).toBeTruthy();
  });

  it('drops top percent past 50 and keeps points', async () => {
    renderOverview({ player: { context: logged, data: rankedAs(2000) } });
    expect(await screen.findByText('of 2,608 · 14,901.02 pts')).toBeTruthy();
  });
});

describe('Overview highlights', () => {
  const show = (bestMetrics) => renderOverview({ player: { context: logged, data: { ...data, player: { ...data.player, bestMetrics } } } });

  it('puts the tab and value under the label and the rank on the right', async () => {
    show([{ metric: 'mining', value: 240, rank: 3, topPercent: 0.2 }]);
    expect(await screen.findByText('Skills · 240')).toBeTruthy();
    expect(screen.getByText('Your highlights')).toBeTruthy();
    expect(screen.getByText('Your strongest boards')).toBeTruthy();
    expect(screen.getByText('#3')).toBeTruthy();
    expect(screen.getByText('top 0.2%')).toBeTruthy();
  });

  it('leaves no stray separator or NaN when the value is missing', async () => {
    show([{ metric: 'mining', rank: 3, topPercent: 0.2 }]);
    const card = (await screen.findByText('Your highlights')).closest('section');
    expect(within(card).getByText('Skills')).toBeTruthy();
    expect(within(card).queryByText(/·|NaN|undefined/)).toBeNull();
  });

  it('shows the value alone when the board has no tab', async () => {
    show([{ metric: 'unknownBoard', value: 12, rank: 9, topPercent: 1 }]);
    expect(await screen.findByText('12')).toBeTruthy();
  });

  it('hides top percent above 50', async () => {
    show([{ metric: 'mining', value: 240, rank: 900, topPercent: 51 }, { metric: 'farming', value: 9, rank: 5, topPercent: 12 }]);
    expect(await screen.findByText('top 12%')).toBeTruthy();
    expect(screen.queryByText('top 51%')).toBeNull();
  });
});

describe('Overview within reach', () => {
  it('lists label, rank and value, the step and an Around you link that opens the board', async () => {
    const onOpen = vi.fn();
    renderOverview({ player: { context: logged, data }, onOpen });
    const panel = (await screen.findByText('Within reach')).closest('section');
    expect(panel.textContent).toContain('Mining#3 · 240+10 to reach #2Around you');
    expect(screen.getByText('Smallest step to the next rank')).toBeTruthy();
    fireEvent.click(within(panel).getByRole('link', { name: 'Around you' }));
    expect(onOpen).toHaveBeenCalledWith('mining', 'within_reach', expect.objectContaining({ label: 'boards within reach' }));
  });
});

describe('Overview category tiles', () => {
  const tiles = () => screen.getAllByRole('link').filter((link) => /^\?t=\w+$/.test(link.getAttribute('href') ?? ''));
  const rankData = { ...data, ranks: {
    logBook: { r: 7, v: 50, p: 1, t: 1 }, coins: { r: 21, v: 5, p: 4, t: 1 },
    mining: { r: 3, v: 240, p: 0.2, t: 1, nr: 2, nv: 250 }, farming: { r: 100, v: 9, p: 8, t: 1 }
  } };

  it('is only a name and a board count without a player', async () => {
    renderOverview({ player: { context: null } });
    await screen.findByText('G1');
    const found = tiles();
    expect(found.map((link) => link.getAttribute('href'))).toEqual(['?t=Account', '?t=Skills']);
    expect(found[0].textContent).toBe('Account2 boards›');
    expect(screen.queryByText(/Median/)).toBeNull();
  });

  it('shows the median rank and the best board of the player in each tab', async () => {
    renderOverview({ player: { context: logged, data: rankData } });
    await screen.findByText('G1');
    const [account, skills] = tiles();
    expect(account.textContent).toBe('Account2 boards›Median rank#14Best board#7 Log Book');
    expect(skills.textContent).toBe('Skills2 boards›Median rank#52Best board#3 Mining');
  });

  it('switches tab in place on a plain click and leaves modified clicks to the browser', async () => {
    const onTab = vi.fn();
    renderOverview({ player: { context: null }, onTab });
    await screen.findByText('G1');
    const [, skills] = tiles();
    // jsdom would try to navigate on an unprevented click: record the verdict, then stop it.
    let prevented = null;
    const settle = (event) => { prevented = event.defaultPrevented; event.preventDefault(); };
    document.addEventListener('click', settle);
    fireEvent.click(skills, { ctrlKey: true });
    expect(prevented).toBe(false);
    expect(onTab).not.toHaveBeenCalled();
    fireEvent.click(skills);
    expect(prevented).toBe(true);
    document.removeEventListener('click', settle);
    expect(onTab).toHaveBeenCalledWith('Skills');
  });

  it('draws no tiles without meta', async () => {
    renderOverview({ index: buildMetaIndex(null), player: { context: null } });
    await screen.findByText('G1');
    expect(screen.queryAllByRole('link').filter((link) => /^\?t=/.test(link.getAttribute('href') ?? ''))).toHaveLength(0);
  });
});
