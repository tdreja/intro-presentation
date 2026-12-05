import { createContext, useContext } from 'react';
import { Temporal } from '@js-temporal/polyfill';
import type { SlideShow } from '../../model/slides/SlideShow.ts';
import { FALLBACK_APP_ID } from '../../model/identifier/AppId.ts';
import { DEFAULT_SLIDE_HEIGHT, DEFAULT_SLIDE_WIDTH, type Slide } from '../../model/slides/Slide.ts';
import { PLACEHOLDER_IMAGE } from '../../model/slides/Image.ts';
import { DEFAULT_THEME } from '../../model/slides/Theme.ts';

export const PLACEHOLDER_SLIDE: Slide = {
    slideId: FALLBACK_APP_ID,
    width: DEFAULT_SLIDE_WIDTH,
    height: DEFAULT_SLIDE_HEIGHT,
    areas: [{ areaType: 'image', left: 0, top: 0, width: DEFAULT_SLIDE_WIDTH, height: DEFAULT_SLIDE_HEIGHT, image: PLACEHOLDER_IMAGE }],
};

export const FALLBACK_SLIDESHOW: SlideShow = {
    id: FALLBACK_APP_ID,
    slides: [
        PLACEHOLDER_SLIDE,
    ],
    timePerSlide: Temporal.Duration.from({ seconds: 10 }),
    theme: DEFAULT_THEME,
};

export type SlideShowState = [slideshow: SlideShow, setSlideShow: (slideShow: SlideShow) => void];

const noop: SlideShowState = [FALLBACK_SLIDESHOW, () => {}];
export const SlideShowContext = createContext<SlideShowState>(noop);

export const useSlideShow = () => useContext(SlideShowContext);
