import { type CSSProperties, type ReactElement, useState } from 'react';
import { backgroundKindOf, type Theme } from '../../model/slides/Theme.ts';

const STREAK_COUNT = 14;
const SNOWFLAKE_COUNT = 60;

type Streak = {
    top: number
    length: number
    duration: number
    delay: number
    opacity: number
};

type Snowflake = {
    left: number
    size: number
    duration: number
    delay: number
    opacity: number
    drift: number
};

const randomBetween = (min: number, max: number): number => min + Math.random() * (max - min);

const createStreaks = (): Streak[] => Array.from({ length: STREAK_COUNT }, () => ({
    top: randomBetween(0, 100),
    length: randomBetween(80, 260),
    duration: randomBetween(6, 14),
    // Negative delays, so the streaks are already spread across the screen on the first frame
    delay: -randomBetween(0, 14),
    opacity: randomBetween(0.25, 0.7),
}));

const createSnowflakes = (): Snowflake[] => Array.from({ length: SNOWFLAKE_COUNT }, () => ({
    left: randomBetween(0, 100),
    size: randomBetween(3, 9),
    duration: randomBetween(8, 18),
    // Negative delays, so the snowflakes are already falling on the first frame
    delay: -randomBetween(0, 18),
    opacity: randomBetween(0.35, 0.9),
    drift: randomBetween(-40, 40),
}));

const StreakBackground = (): ReactElement => {
    // Picked once, so the streaks don't jump on every render
    const [streaks] = useState<Streak[]>(createStreaks);
    return (
        <div className="slideshow-streaks">
            {streaks.map((streak, index) => (
                <span
                    key={index}
                    className="slideshow-streak"
                    style={{
                        top: `${streak.top}%`,
                        width: `${streak.length}px`,
                        opacity: streak.opacity,
                        animationDuration: `${streak.duration}s`,
                        animationDelay: `${streak.delay}s`,
                    } as CSSProperties}
                />
            ))}
        </div>
    );
};

const SnowflakeBackground = (): ReactElement => {
    // Picked once, so the snowflakes don't jump on every render
    const [snowflakes] = useState<Snowflake[]>(createSnowflakes);
    return (
        <div className="slideshow-snowflakes">
            {snowflakes.map((snowflake, index) => (
                <span
                    key={index}
                    className="slideshow-snowflake"
                    style={{
                        'left': `${snowflake.left}%`,
                        'width': `${snowflake.size}px`,
                        'height': `${snowflake.size}px`,
                        'opacity': snowflake.opacity,
                        'animationDuration': `${snowflake.duration}s`,
                        'animationDelay': `${snowflake.delay}s`,
                        '--snow-drift': `${snowflake.drift}px`,
                    } as CSSProperties}
                />
            ))}
        </div>
    );
};

/**
 * Gradient with thin streaks flying across it (default themes) or snowflakes falling (Christmas theme),
 * drawn behind the slides (see .slideshow-background in custom-style.css).
 */
export const SlideShowBackground = ({ theme }: { theme: Theme }): ReactElement => (
    <div className="slideshow-background" aria-hidden="true">
        {backgroundKindOf(theme) === 'snow' ? <SnowflakeBackground /> : <StreakBackground />}
    </div>
);
