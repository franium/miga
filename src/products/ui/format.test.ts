import { formatExpiry, formatShortDate } from './format';

describe('formatShortDate', () => {
  it('renders day and short Spanish month', () => {
    expect(formatShortDate('2026-12-01')).toBe('1 dic');
    expect(formatShortDate('2027-01-15')).toBe('15 ene');
  });
});

describe('formatExpiry', () => {
  it.each([
    [29, 'Quedan 29 días'],
    [2, 'Quedan 2 días'],
    [1, 'Vence mañana'],
    [0, 'Vence hoy'],
    [-1, 'Venció ayer'],
    [-3, 'Venció hace 3 días'],
  ])('%i days left reads "%s"', (daysLeft, expected) => {
    expect(formatExpiry({ daysLeft, expiresOn: '2026-12-30', status: 'fine' })).toBe(expected);
  });
});
