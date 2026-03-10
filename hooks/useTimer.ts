import { useState, useRef, useCallback, useEffect } from 'react';

interface TimerOptions {
    initialSeconds: number;
    onHalf?: () => void;
    onEnd?: () => void;
}

export function useTimer({ initialSeconds, onHalf, onEnd }: TimerOptions) {
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
    const [isRunning, setIsRunning] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const halfFired = useRef(false);

    const start = useCallback(() => {
        setIsRunning(true);
        halfFired.current = false;
    }, []);

    const pause = useCallback(() => {
        setIsRunning(false);
    }, []);

    const reset = useCallback(() => {
        setIsRunning(false);
        setSecondsLeft(initialSeconds);
        halfFired.current = false;
    }, [initialSeconds]);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setSecondsLeft(prev => {
                    const next = prev - 1;

                    if (!halfFired.current && next <= Math.floor(initialSeconds / 2)) {
                        halfFired.current = true;
                        onHalf?.();
                    }

                    if (next <= 0) {
                        setIsRunning(false);
                        onEnd?.();
                        return 0;
                    }

                    return next;
                });
            }, 1000);
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isRunning, initialSeconds, onHalf, onEnd]);

    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    const progress = secondsLeft / initialSeconds;
    const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    return { secondsLeft, minutes, seconds, display, progress, isRunning, start, pause, reset };
}
