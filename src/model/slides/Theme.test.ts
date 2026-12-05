import { describe, test, expect } from 'vitest';
import { backgroundKindOf, isDarkTheme, isTheme, THEME_CONVERTER } from './Theme';

describe('isTheme', () => {
    test.each(['default-light', 'default-dark', 'christmas'])('accepts %s', (theme) => {
        expect(isTheme(theme)).toBe(true);
    });

    test.each([null, undefined, '', 'dark', 'snow', 42])('rejects %s', (value) => {
        expect(isTheme(value)).toBe(false);
    });
});

describe('isDarkTheme', () => {
    test('treats default-dark and christmas as dark', () => {
        expect(isDarkTheme('default-dark')).toBe(true);
        expect(isDarkTheme('christmas')).toBe(true);
    });

    test('treats default-light as light', () => {
        expect(isDarkTheme('default-light')).toBe(false);
    });
});

describe('backgroundKindOf', () => {
    test('uses snow for christmas', () => {
        expect(backgroundKindOf('christmas')).toBe('snow');
    });

    test('uses streaks for the default themes', () => {
        expect(backgroundKindOf('default-light')).toBe('streaks');
        expect(backgroundKindOf('default-dark')).toBe('streaks');
    });
});

describe('THEME_CONVERTER', () => {
    test('reads christmas', () => {
        expect(THEME_CONVERTER.fromJson('christmas')).toBe('christmas');
    });

    test('falls back to the default theme for unknown values', () => {
        expect(THEME_CONVERTER.fromJson('unknown')).toBe('default-light');
    });

    test('serializes christmas', () => {
        expect(THEME_CONVERTER.toJson('christmas')).toBe('christmas');
    });
});
