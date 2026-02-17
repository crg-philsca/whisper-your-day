import { useRef, useState, useEffect } from 'react';

interface SplashScreenProps {
    onFinish: () => void;
    videoSrc?: string;
}

export function SplashScreen({ onFinish, videoSrc }: SplashScreenProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasError, setHasError] = useState(false);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        // Failsafe: if video doesn't play or end within 8 seconds, force finish
        const timer = setTimeout(() => {
            onFinish();
        }, 8000);

        return () => clearTimeout(timer);
    }, [onFinish]);

    const handleVideoEnd = () => {
        setIsVisible(false);
        // Wait for fade out transition (500ms) before unmounting
        setTimeout(onFinish, 500);
    };

    const handleVideoError = () => {
        console.error("Splash video failed to load");
        setHasError(true);
        onFinish();
    };

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-500 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
            {videoSrc && !hasError ? (
                <video
                    ref={videoRef}
                    src={videoSrc}
                    className="w-full h-full object-cover"
                    autoPlay
                    playsInline
                    onEnded={handleVideoEnd}
                    onError={handleVideoError}
                />
            ) : (
                <div className="text-white text-2xl font-bold animate-pulse">
                    Whisper Your Day
                </div>
            )}
        </div>
    );
}
