import { describe, test, expect } from 'vitest';
import { Temporal } from '@js-temporal/polyfill';
import { findNextSlideId, findSlide, findSlideOrFirst, indexOfSlide, pickNewest, SLIDE_SHOW_CONVERTER, type SlideShow } from './SlideShow';
import type { AppId } from '../identifier/AppId';
import type { Slide } from './Slide';
import { PLACEHOLDER_IMAGE } from './Image';
import { DEFAULT_THEME } from './Theme';

const VALID_SHOW_ID = 'show-2026-08-18-10-00-00-000_v2' as AppId;
const VALID_SLIDE_ID = 'slide-2026-08-18-10-00-00-000_v2' as AppId;
const VALID_IMAGE = PLACEHOLDER_IMAGE;
const VALID_TIME_PER_SLIDE = Temporal.Duration.from({ seconds: 10 });

const FULL_IMAGE_SLIDE: Slide = {
    slideId: VALID_SLIDE_ID,
    width: 1920, height: 1080, areas: [{ areaType: 'image', left: 0, top: 0, width: 100, height: 100, image: VALID_IMAGE }],
};

const MINIMAL_SLIDESHOW: SlideShow = {
    id: VALID_SHOW_ID,
    slides: [FULL_IMAGE_SLIDE],
    timePerSlide: VALID_TIME_PER_SLIDE,
    theme: DEFAULT_THEME,
};

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER.fromJson — null / invalid guards
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER.fromJson — null / invalid guards', () => {
    test('returns null for null', () => {
        expect(SLIDE_SHOW_CONVERTER.fromJson(null)).toBeNull();
    });

    test('returns null for undefined', () => {
        expect(SLIDE_SHOW_CONVERTER.fromJson(undefined)).toBeNull();
    });

    test('returns null when id is missing', () => {
        const json = { slides: [FULL_IMAGE_SLIDE] } as never;
        expect(SLIDE_SHOW_CONVERTER.fromJson(json)).toBeNull();
    });

    test('returns null when id has an invalid format', () => {
        const json = { id: 'not-a-valid-id', slides: [FULL_IMAGE_SLIDE] } as never;
        expect(SLIDE_SHOW_CONVERTER.fromJson(json)).toBeNull();
    });

    test('returns null when slides is null', () => {
        const json = { id: VALID_SHOW_ID, slides: null } as never;
        expect(SLIDE_SHOW_CONVERTER.fromJson(json)).toBeNull();
    });

    test('returns null when slides contains an invalid slide', () => {
        const badSlide = { width: 1920, height: 1080, areas: [] }; // missing slideId
        const json = { id: VALID_SHOW_ID, slides: [badSlide], timePerSlide: 'PT10S' } as never;
        expect(SLIDE_SHOW_CONVERTER.fromJson(json)).toBeNull();
    });
});

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER.fromJson — valid inputs
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER.fromJson — valid inputs', () => {
    const validJson = {
        id: VALID_SHOW_ID,
        slides: [{
            slideId: VALID_SLIDE_ID,
            width: 1920, height: 1080, areas: [{ areaType: 'image', left: 0, top: 0, width: 100, height: 100, image: VALID_IMAGE }],
        }],
        timePerSlide: 'PT10S',
    };

    test('returns a SlideShow for minimal valid JSON', () => {
        expect(SLIDE_SHOW_CONVERTER.fromJson(validJson)).not.toBeNull();
    });

    test('id matches the input', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson(validJson)!;
        expect(result.id).toBe(VALID_SHOW_ID);
    });

    test('slides array is populated correctly', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson(validJson)!;
        expect(result.slides).toHaveLength(1);
        expect(result.slides[0].areas[0].areaType).toBe('image');
        expect(result.slides[0].slideId).toBe(VALID_SLIDE_ID);
    });

    test('empty slides array is preserved', () => {
        const json = { id: VALID_SHOW_ID, slides: [], timePerSlide: 'PT10S' };
        const result = SLIDE_SHOW_CONVERTER.fromJson(json)!;
        expect(result.slides).toEqual([]);
    });
});

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER.toJson — null guards
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER.toJson — null guards', () => {
    test('returns null for null', () => {
        expect(SLIDE_SHOW_CONVERTER.toJson(null)).toBeNull();
    });

    test('returns null for undefined', () => {
        expect(SLIDE_SHOW_CONVERTER.toJson(undefined)).toBeNull();
    });
});

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER.toJson — valid inputs
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER.toJson — valid inputs', () => {
    test('serializes id correctly', () => {
        const result = SLIDE_SHOW_CONVERTER.toJson(MINIMAL_SLIDESHOW)!;
        expect(result.id).toBe(VALID_SHOW_ID);
    });

    test('serializes slides array', () => {
        const result = SLIDE_SHOW_CONVERTER.toJson(MINIMAL_SLIDESHOW)!;
        expect(Array.isArray(result.slides)).toBe(true);
        const slides = result.slides as unknown[];
        expect(slides).toHaveLength(1);
    });
});

// ---------------------------------------------------------------------------
// Round-trip: fromJson ∘ toJson
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER round-trip', () => {
    test('SlideShow survives a full round-trip', () => {
        const json = SLIDE_SHOW_CONVERTER.toJson(MINIMAL_SLIDESHOW)!;
        const result = SLIDE_SHOW_CONVERTER.fromJson(json)!;
        expect(result).not.toBeNull();
        expect(result.id).toBe(MINIMAL_SLIDESHOW.id);
        expect(result.slides).toHaveLength(MINIMAL_SLIDESHOW.slides.length);
        expect(result.slides[0].slideId).toBe(MINIMAL_SLIDESHOW.slides[0].slideId);
        expect(result.slides[0].areas).toEqual(MINIMAL_SLIDESHOW.slides[0].areas);
    });

    test('SlideShow with empty slides array round-trips correctly', () => {
        const empty: SlideShow = { id: VALID_SHOW_ID, slides: [], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };
        const json = SLIDE_SHOW_CONVERTER.toJson(empty)!;
        const result = SLIDE_SHOW_CONVERTER.fromJson(json)!;
        expect(result).not.toBeNull();
        expect(result.id).toBe(VALID_SHOW_ID);
        expect(result.slides).toEqual([]);
    });
});

// ---------------------------------------------------------------------------
// findSlide
// ---------------------------------------------------------------------------

describe('findSlide', () => {
    const OTHER_SLIDE_ID = 'slide-2099-01-01-00-00-00-000_v2' as AppId;

    test('returns null when both arguments are undefined', () => {
        expect(findSlide()).toBeNull();
    });

    test('returns null when slideShow is null', () => {
        expect(findSlide(null, VALID_SLIDE_ID)).toBeNull();
    });

    test('returns null when slideId is null', () => {
        expect(findSlide(MINIMAL_SLIDESHOW, null)).toBeNull();
    });

    test('returns null when both arguments are null', () => {
        expect(findSlide(null, null)).toBeNull();
    });

    test('returns the matching slide', () => {
        expect(findSlide(MINIMAL_SLIDESHOW, VALID_SLIDE_ID)).toBe(FULL_IMAGE_SLIDE);
    });

    test('returns null when no slide matches the given id', () => {
        expect(findSlide(MINIMAL_SLIDESHOW, OTHER_SLIDE_ID)).toBeNull();
    });

    test('returns null when the slides array is empty', () => {
        const empty: SlideShow = { id: VALID_SHOW_ID, slides: [], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };
        expect(findSlide(empty, VALID_SLIDE_ID)).toBeNull();
    });
});

// ---------------------------------------------------------------------------
// Shared fixtures for multi-slide tests
// ---------------------------------------------------------------------------

const SLIDE_2_ID = 'slide-2026-08-18-10-00-00-001_v2' as AppId;
const SLIDE_3_ID = 'slide-2026-08-18-10-00-00-002_v2' as AppId;
const OTHER_SLIDE_ID = 'slide-2099-01-01-00-00-00-000_v2' as AppId;

const SLIDE_2: Slide = { slideId: SLIDE_2_ID, width: 1920, height: 1080, areas: [{ areaType: 'image', left: 0, top: 0, width: 100, height: 100, image: VALID_IMAGE }] };
const SLIDE_3: Slide = { slideId: SLIDE_3_ID, width: 1920, height: 1080, areas: [{ areaType: 'image', left: 0, top: 0, width: 100, height: 100, image: VALID_IMAGE }] };

const TWO_SLIDE_SHOW: SlideShow = { id: VALID_SHOW_ID, slides: [FULL_IMAGE_SLIDE, SLIDE_2], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };
const THREE_SLIDE_SHOW: SlideShow = { id: VALID_SHOW_ID, slides: [FULL_IMAGE_SLIDE, SLIDE_2, SLIDE_3], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };

// ---------------------------------------------------------------------------
// indexOfSlide
// ---------------------------------------------------------------------------

describe('indexOfSlide', () => {
    test('returns -1 when both arguments are undefined', () => {
        expect(indexOfSlide()).toBe(-1);
    });

    test('returns -1 when slideShow is null', () => {
        expect(indexOfSlide(null, VALID_SLIDE_ID)).toBe(-1);
    });

    test('returns -1 when slideId is null', () => {
        expect(indexOfSlide(MINIMAL_SLIDESHOW, null)).toBe(-1);
    });

    test('returns -1 when slide is not found', () => {
        expect(indexOfSlide(MINIMAL_SLIDESHOW, OTHER_SLIDE_ID)).toBe(-1);
    });

    test('returns -1 for an empty slides array', () => {
        const empty: SlideShow = { id: VALID_SHOW_ID, slides: [], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };
        expect(indexOfSlide(empty, VALID_SLIDE_ID)).toBe(-1);
    });

    test('returns 0 for the only slide', () => {
        expect(indexOfSlide(MINIMAL_SLIDESHOW, VALID_SLIDE_ID)).toBe(0);
    });

    test('returns 0 for the first slide in a multi-slide show', () => {
        expect(indexOfSlide(TWO_SLIDE_SHOW, VALID_SLIDE_ID)).toBe(0);
    });

    test('returns 1 for the second slide in a multi-slide show', () => {
        expect(indexOfSlide(TWO_SLIDE_SHOW, SLIDE_2_ID)).toBe(1);
    });
});

// ---------------------------------------------------------------------------
// findNextSlideId
// ---------------------------------------------------------------------------

describe('findNextSlideId', () => {
    test('returns null when slideShow is undefined', () => {
        expect(findNextSlideId()).toBeNull();
    });

    test('returns null when slideShow is null', () => {
        expect(findNextSlideId(null, VALID_SLIDE_ID)).toBeNull();
    });

    test('returns null for an empty slides array', () => {
        const empty: SlideShow = { id: VALID_SHOW_ID, slides: [], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };
        expect(findNextSlideId(empty, VALID_SLIDE_ID)).toBeNull();
    });

    test('wraps to first slide when currentSlideId is null', () => {
        expect(findNextSlideId(MINIMAL_SLIDESHOW, null)).toBe(VALID_SLIDE_ID);
    });

    test('wraps to first slide when currentSlideId is not found', () => {
        expect(findNextSlideId(TWO_SLIDE_SHOW, OTHER_SLIDE_ID)).toBe(VALID_SLIDE_ID);
    });

    test('returns the second slide when current is the first', () => {
        expect(findNextSlideId(TWO_SLIDE_SHOW, VALID_SLIDE_ID)).toBe(SLIDE_2_ID);
    });

    test('wraps to first slide when current is the last', () => {
        expect(findNextSlideId(TWO_SLIDE_SHOW, SLIDE_2_ID)).toBe(VALID_SLIDE_ID);
    });

    test('returns the next slide for a middle slide in a three-slide show', () => {
        expect(findNextSlideId(THREE_SLIDE_SHOW, SLIDE_2_ID)).toBe(SLIDE_3_ID);
    });
});

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER.fromJson — timePerSlide
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER.fromJson — timePerSlide', () => {
    const baseJson = {
        id: VALID_SHOW_ID,
        slides: [{
            slideId: VALID_SLIDE_ID,
            width: 1920, height: 1080, areas: [{ areaType: 'image', left: 0, top: 0, width: 100, height: 100, image: VALID_IMAGE }],
        }],
    };

    test('returns null when timePerSlide is missing', () => {
        expect(SLIDE_SHOW_CONVERTER.fromJson(baseJson)).toBeNull();
    });

    test('returns null when timePerSlide is an invalid string', () => {
        const json = { ...baseJson, timePerSlide: 'not-a-duration' };
        expect(SLIDE_SHOW_CONVERTER.fromJson(json)).toBeNull();
    });

    test('parses a valid ISO 8601 duration string', () => {
        const json = { ...baseJson, timePerSlide: 'PT10S' };
        const result = SLIDE_SHOW_CONVERTER.fromJson(json)!;
        expect(result).not.toBeNull();
        expect(result.timePerSlide.seconds).toBe(10);
    });
});

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER.toJson — timePerSlide
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER.toJson — timePerSlide', () => {
    test('serializes timePerSlide to its ISO 8601 string', () => {
        const result = SLIDE_SHOW_CONVERTER.toJson(MINIMAL_SLIDESHOW)!;
        expect(result.timePerSlide).toBe('PT10S');
    });
});

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER round-trip — timePerSlide
// ---------------------------------------------------------------------------

describe('SLIDE_SHOW_CONVERTER round-trip — timePerSlide', () => {
    test('timePerSlide survives a full round-trip', () => {
        const json = SLIDE_SHOW_CONVERTER.toJson(MINIMAL_SLIDESHOW)!;
        const result = SLIDE_SHOW_CONVERTER.fromJson(json)!;
        expect(result).not.toBeNull();
        expect(Temporal.Duration.compare(result.timePerSlide, VALID_TIME_PER_SLIDE)).toBe(0);
    });
});

// ---------------------------------------------------------------------------
// SLIDE_SHOW_CONVERTER — theme
// ---------------------------------------------------------------------------

const BASE_VALID_JSON = {
    id: VALID_SHOW_ID,
    slides: [{
        slideId: VALID_SLIDE_ID,
        width: 1920, height: 1080, areas: [{ areaType: 'image', left: 0, top: 0, width: 100, height: 100, image: VALID_IMAGE }],
    }],
    timePerSlide: 'PT10S',
};

describe('SLIDE_SHOW_CONVERTER.fromJson — theme', () => {
    test('reads theme: default-light', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson({ ...BASE_VALID_JSON, theme: 'default-light' })!;
        expect(result.theme).toBe('default-light');
    });

    test('reads theme: default-dark', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson({ ...BASE_VALID_JSON, theme: 'default-dark' })!;
        expect(result.theme).toBe('default-dark');
    });

    test('reads theme: christmas', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson({ ...BASE_VALID_JSON, theme: 'christmas' })!;
        expect(result.theme).toBe('christmas');
    });

    test('reads an unknown theme as default-light', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson({ ...BASE_VALID_JSON, theme: 'unknown' })!;
        expect(result.theme).toBe('default-light');
    });

    test('reads absent theme as default-light', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson(BASE_VALID_JSON)!;
        expect(result.theme).toBe('default-light');
    });

    test('ignores the legacy darkMode field', () => {
        const result = SLIDE_SHOW_CONVERTER.fromJson({ ...BASE_VALID_JSON, darkMode: true })!;
        expect(result.theme).toBe('default-light');
    });
});

describe('SLIDE_SHOW_CONVERTER.toJson — theme', () => {
    test('serializes theme: default-light', () => {
        const show: SlideShow = { ...MINIMAL_SLIDESHOW, theme: 'default-light' };
        expect(SLIDE_SHOW_CONVERTER.toJson(show)!.theme).toBe('default-light');
    });

    test('serializes theme: default-dark', () => {
        const show: SlideShow = { ...MINIMAL_SLIDESHOW, theme: 'default-dark' };
        expect(SLIDE_SHOW_CONVERTER.toJson(show)!.theme).toBe('default-dark');
    });

    test('serializes theme: christmas', () => {
        const show: SlideShow = { ...MINIMAL_SLIDESHOW, theme: 'christmas' };
        expect(SLIDE_SHOW_CONVERTER.toJson(show)!.theme).toBe('christmas');
    });

    test('serializes an invalid theme as default-light', () => {
        const show = { ...MINIMAL_SLIDESHOW, theme: 'invalid' } as unknown as SlideShow;
        expect(SLIDE_SHOW_CONVERTER.toJson(show)!.theme).toBe('default-light');
    });
});

describe('SLIDE_SHOW_CONVERTER round-trip — theme', () => {
    test('theme: default-light survives a round-trip', () => {
        const show: SlideShow = { ...MINIMAL_SLIDESHOW, theme: 'default-light' };
        const result = SLIDE_SHOW_CONVERTER.fromJson(SLIDE_SHOW_CONVERTER.toJson(show))!;
        expect(result.theme).toBe('default-light');
    });

    test('theme: default-dark survives a round-trip', () => {
        const show: SlideShow = { ...MINIMAL_SLIDESHOW, theme: 'default-dark' };
        const result = SLIDE_SHOW_CONVERTER.fromJson(SLIDE_SHOW_CONVERTER.toJson(show))!;
        expect(result.theme).toBe('default-dark');
    });

    test('theme: christmas survives a round-trip', () => {
        const show: SlideShow = { ...MINIMAL_SLIDESHOW, theme: 'christmas' };
        const result = SLIDE_SHOW_CONVERTER.fromJson(SLIDE_SHOW_CONVERTER.toJson(show))!;
        expect(result.theme).toBe('christmas');
    });
});

// ---------------------------------------------------------------------------
// pickNewest
// ---------------------------------------------------------------------------

const OLDER_SHOW_ID = 'show-2026-01-01-00-00-00-000_v2' as AppId;
const NEWER_SHOW_ID = 'show-2026-12-31-23-59-59-999_v2' as AppId;

const OLDER_SLIDESHOW: SlideShow = { id: OLDER_SHOW_ID, slides: [FULL_IMAGE_SLIDE], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };
const NEWER_SLIDESHOW: SlideShow = { id: NEWER_SHOW_ID, slides: [FULL_IMAGE_SLIDE], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };

describe('pickNewest', () => {
    test('returns null when both arguments are undefined', () => {
        expect(pickNewest()).toBeNull();
    });

    test('returns null when both arguments are null', () => {
        expect(pickNewest(null, null)).toBeNull();
    });

    test('returns B when A is null', () => {
        expect(pickNewest(null, NEWER_SLIDESHOW)).toBe(NEWER_SLIDESHOW);
    });

    test('returns A when B is null', () => {
        expect(pickNewest(OLDER_SLIDESHOW, null)).toBe(OLDER_SLIDESHOW);
    });

    test('returns A when only A is provided', () => {
        expect(pickNewest(OLDER_SLIDESHOW)).toBe(OLDER_SLIDESHOW);
    });

    test('returns B when only B is provided', () => {
        expect(pickNewest(undefined, NEWER_SLIDESHOW)).toBe(NEWER_SLIDESHOW);
    });

    test('returns A when A has a newer id than B', () => {
        expect(pickNewest(NEWER_SLIDESHOW, OLDER_SLIDESHOW)).toBe(NEWER_SLIDESHOW);
    });

    test('returns B when B has a newer id than A', () => {
        expect(pickNewest(OLDER_SLIDESHOW, NEWER_SLIDESHOW)).toBe(NEWER_SLIDESHOW);
    });

    test('returns A when both ids are equal', () => {
        const sameIdShow: SlideShow = { id: OLDER_SHOW_ID, slides: [], timePerSlide: VALID_TIME_PER_SLIDE, theme: DEFAULT_THEME };
        expect(pickNewest(OLDER_SLIDESHOW, sameIdShow)).toBe(OLDER_SLIDESHOW);
    });
});

// ---------------------------------------------------------------------------
// findSlideOrFirst
// ---------------------------------------------------------------------------

describe('findSlideOrFirst', () => {
    const SECOND_SLIDE: Slide = { ...FULL_IMAGE_SLIDE, slideId: 'slide-2026-08-18-10-00-00-001_v2' as AppId };
    const TWO_SLIDES: SlideShow = { ...MINIMAL_SLIDESHOW, slides: [FULL_IMAGE_SLIDE, SECOND_SLIDE] };

    test('returns the slide with the given ID', () => {
        expect(findSlideOrFirst(TWO_SLIDES, SECOND_SLIDE.slideId)).toBe(SECOND_SLIDE);
    });

    test('returns the first slide for an unknown ID', () => {
        expect(findSlideOrFirst(TWO_SLIDES, 'slide-2020-01-01-00-00-00-000_v2' as AppId)).toBe(FULL_IMAGE_SLIDE);
    });

    test('returns the first slide without an ID', () => {
        expect(findSlideOrFirst(TWO_SLIDES, null)).toBe(FULL_IMAGE_SLIDE);
    });

    test('returns null for an empty or missing slideshow', () => {
        expect(findSlideOrFirst({ ...MINIMAL_SLIDESHOW, slides: [] }, VALID_SLIDE_ID)).toBeNull();
        expect(findSlideOrFirst(null, VALID_SLIDE_ID)).toBeNull();
    });
});
