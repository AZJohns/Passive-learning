import { useCallback, useEffect, useState } from 'react';

/**
 * Lee un texto en inglés con la voz del navegador (Web Speech API).
 * Se usa para escuchar una parte de la frase, que no tiene mp3 propio.
 * supported es false si el navegador no tiene síntesis de voz.
 */
export function useSpeech() {
    const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    const [speaking, setSpeaking] = useState(false);

    const stop = useCallback(() => {
        window.speechSynthesis?.cancel();
        setSpeaking(false);
    }, []);

    // Al salir de la página se corta la voz.
    useEffect(() => stop, [stop]);

    const speak = useCallback(
        (text, rate = 1) => {
            if (!supported || !text) return;
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-GB';
            utterance.rate = rate;
            utterance.onend = () => setSpeaking(false);
            utterance.onerror = () => setSpeaking(false);
            setSpeaking(true);
            window.speechSynthesis.speak(utterance);
        },
        [supported],
    );

    return { supported, speaking, speak, stop };
}
