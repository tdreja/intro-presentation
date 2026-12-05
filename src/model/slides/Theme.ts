import type { DirectJsonConverter } from '../json/json.ts';

/**
 * Visual theme of a slideshow. Currently only a light and a dark default theme exist.
 */
export type Theme = 'default-light' | 'default-dark';

/**
 * Theme used when a slideshow has no (valid) theme, e.g. data from before themes were stored.
 */
export const DEFAULT_THEME: Theme = 'default-light';

export function isTheme(value: unknown): value is Theme {
    return value === 'default-light' || value === 'default-dark';
}

export function isDarkTheme(theme: Theme): boolean {
    return theme === 'default-dark';
}

/**
 * Imports/Exports a theme. Unknown values (including the former boolean "darkMode" field) fall back to the default theme.
 */
export const THEME_CONVERTER: DirectJsonConverter<Theme> = {
    fromJson(json: unknown | null | undefined): Theme | null {
        return isTheme(json) ? json : DEFAULT_THEME;
    },
    toJson(data: Theme | null | undefined): unknown | null {
        return isTheme(data) ? data : DEFAULT_THEME;
    },
};
