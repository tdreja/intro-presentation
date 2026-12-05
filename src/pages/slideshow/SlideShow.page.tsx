import { useEffect, type ReactElement } from 'react';
import { useCurrentSlide } from '../../communication/context/CurrentSlide.context.ts';
import { useSlideShow } from '../../communication/context/Slideshow.context.ts';
import { useCountdown } from '../../communication/context/Countdown.context.ts';
import { findNextSlideId } from '../../model/slides/SlideShow.ts';
import { SlideTransition } from './SlideTransition.component.tsx';
import { SlideShowBottomNav } from './SlideShowBottomNav.tsx';
import { SlideShowBackground } from './SlideShowBackground.component.tsx';
import { useI18n } from '../../i18n/I18N.ts';

type Props = {
    onOpenEditor: () => void
};

export const SlideShowPage = ({ onOpenEditor }: Props): ReactElement => {
    const [currentSlide, setCurrentSlideId] = useCurrentSlide();
    const [slideshow] = useSlideShow();
    const [countdown] = useCountdown();
    const labels = useI18n().slideShow;

    useEffect(() => {
        const ms = slideshow.timePerSlide.total('milliseconds');
        const timer = setTimeout(() => {
            console.log('Switching to next slide');
            setCurrentSlideId(findNextSlideId(slideshow, currentSlide?.slideId));
        }, ms);
        return () => clearTimeout(timer);
    }, [slideshow, currentSlide, setCurrentSlideId]);

    const renderSlide = (): ReactElement => {
        if (!currentSlide) {
            return (
                <div className="d-flex justify-content-center align-items-center w-100 h-100 text-muted fs-4">
                    {labels.noSlideSelected}
                </div>
            );
        }
        return <SlideTransition slide={currentSlide} theme={slideshow.theme} />;
    };

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }} className="position-relative">
            <SlideShowBackground theme={slideshow.theme} />
            <div className="flex-grow-1 overflow-hidden position-relative">
                {renderSlide()}
                <button
                    type="button"
                    className="btn btn-secondary editor-toggle position-absolute end-0 bottom-0 m-3"
                    onClick={onOpenEditor}
                    aria-label={labels.tooltipEditSlideshow}
                    title={labels.tooltipEditSlideshow}
                >
                    &#9998;
                </button>
            </div>
            <SlideShowBottomNav
                slideShow={slideshow}
                currentSlideId={currentSlide?.slideId}
                countdown={countdown}
                onNextSlide={() => setCurrentSlideId(findNextSlideId(slideshow, currentSlide?.slideId))}
            />
        </div>
    );
};
