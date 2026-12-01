import { addDays, daysBetween, getExpiry, soonThresholdDays } from './expiry';

describe('soonThresholdDays', () => {
  it.each([
    [1, 2],
    [3, 2],
    [5, 2],
    [14, 3],
    [30, 5],
    [90, 7],
    [365, 7],
  ])('for %i days of shelf life warns %i days before', (shelfLifeDays, expected) => {
    expect(soonThresholdDays(shelfLifeDays)).toBe(expected);
  });
});

describe('date helpers', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('counts calendar days without DST drift', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
    expect(daysBetween('2026-12-05', '2026-12-01')).toBe(-4);
  });
});

describe('getExpiry', () => {
  const honeyMustard = { openedOn: '2026-11-30', shelfLifeDays: 30 };

  it('is fine while more days remain than the warning threshold', () => {
    expect(getExpiry(honeyMustard, '2026-12-01')).toEqual({
      expiresOn: '2026-12-30',
      daysLeft: 29,
      status: 'fine',
    });
  });

  it('is soon when the remaining days reach the threshold', () => {
    expect(getExpiry(honeyMustard, '2026-12-25').status).toBe('soon');
    expect(getExpiry(honeyMustard, '2026-12-24').status).toBe('fine');
  });

  it('is still soon on the expiry day itself', () => {
    expect(getExpiry(honeyMustard, '2026-12-30')).toMatchObject({ daysLeft: 0, status: 'soon' });
  });

  it('is expired after the expiry day', () => {
    expect(getExpiry(honeyMustard, '2026-12-31')).toMatchObject({ daysLeft: -1, status: 'expired' });
  });
});
