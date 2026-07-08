import { describe, it, expect } from 'vitest';
import { formatCredits, formatFileSize, truncateText, formatScore } from './format';

describe('formatCredits', () => {
  it('returns plain number for values under 1000', () => {
    expect(formatCredits(50)).toBe('50');
    expect(formatCredits(999)).toBe('999');
  });

  it('formats values over 1000 as "Xk"', () => {
    expect(formatCredits(1000)).toBe('1.0k');
    expect(formatCredits(2500)).toBe('2.5k');
    expect(formatCredits(10000)).toBe('10.0k');
  });
});

describe('formatFileSize', () => {
  it('returns "0 B" for zero bytes', () => {
    expect(formatFileSize(0)).toBe('0 B');
  });

  it('formats bytes correctly', () => {
    expect(formatFileSize(500)).toBe('500 B');
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1048576)).toBe('1 MB');
  });
});

describe('truncateText', () => {
  it('returns original text if shorter than max length', () => {
    expect(truncateText('Short text', 20)).toBe('Short text');
  });

  it('truncates and appends ellipsis if longer than max length', () => {
    expect(truncateText('This is a long football script', 10)).toBe('This is a ...');
  });
});

describe('formatScore', () => {
  it('returns "vs" when scores are undefined', () => {
    expect(formatScore(undefined, undefined)).toBe('vs');
  });

  it('returns formatted score when both scores are defined', () => {
    expect(formatScore(2, 1)).toBe('2 - 1');
    expect(formatScore(0, 0)).toBe('0 - 0');
  });
});