// @vitest-environment jsdom
import '../../polyfills';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import Timer from '@components/common/Timer';

describe('Timer with no save loaded', () => {
  const HOUR = 3600_000;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00Z'));
  });
  // Explicit: with isolate:false the RTL module (and so its auto-cleanup hook) is shared between
  // test files, and these assertions read the whole body, so a leftover render from the previous
  // case would be counted as this one's output.
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it.each([
    [3 * HOUR, '3h'],
    [7 * 24 * HOUR, '7d']
  ])('counts down %d ms from the target date rather than from the epoch', (away, text) => {
    render(<Timer type={'countdown'} date={Date.now() + away}/>);
    expect(document.body.textContent).toBe(text);
  });

  // The clock jump with no ticks is a background tab: its intervals fire late, and the count must not fall behind
  it('still shifts by elapsed time when a real lastUpdated is given, and keeps up when ticks are skipped', () => {
    render(<Timer type={'countdown'} date={Date.now() + 6 * HOUR} lastUpdated={Date.now() - 2 * HOUR}/>);
    expect(document.body.textContent).toBe('4h');
    vi.setSystemTime(Date.now() + 3 * HOUR);
    act(() => vi.advanceTimersByTime(1000));
    expect(document.body.textContent).toBe('59m 59s');
  });

  // Read from this render's container, never from `screen`: with isolate:false the shared
  // testing-library module binds `screen` to the first jsdom's body, stale in every later file.
  it('renders the placeholder for a target already in the past', () => {
    const { container } = render(<Timer type={'countdown'} date={Date.now() - HOUR} placeholder={'Go claim!'}/>);
    expect(container.textContent).toBe('Go claim!');
  });
});
