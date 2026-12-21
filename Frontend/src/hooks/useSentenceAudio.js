import { useCallback, useEffect, useRef, useState } from 'react';

// Ruta del audio de cada frase (public/audio/sentence_<id>.mp3).
export const getSentenceAudioUrl = (id) => `/audio/sentence_${id}.mp3`;

/**
 * Reproductor único para las frases del dashboard.
 *
 * Solo suena una frase a la vez: al pulsar otra, la anterior se para.
 * Devuelve:
 *   - playingId: id de la frase que suena (o null).
 *   - progress:  0..1 de la frase que suena, para la onda del reproductor.
 *   - rate:      velocidad (0.75 o 1).
 *   - toggle(id): reproduce o pausa esa frase.
 *   - setRate(r): cambia la velocidad, también en mitad de la reproducción.
 */
export function useSentenceAudio() {
    const audioRef = useRef(null);
    const [playingId, setPlayingId] = useState(null);
    const [progress, setProgress] = useState(0);
    const [rate, setRateState] = useState(1);
    // Guardamos la velocidad en una ref para leerla al crear cada Audio.
    const rateRef = useRef(1);

    const stop = useCallback(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.pause();
            audio.ontimeupdate = null;
            audio.onended = null;
        }
        audioRef.current = null;
        setPlayingId(null);
        setProgress(0);
    }, []);

    // Al salir de la página, paramos el audio.
    useEffect(() => stop, [stop]);

    const toggle = useCallback(
        (id) => {
            if (id == null) return;

            // Misma frase sonando: pausa.
            if (playingId === id) {
                stop();
                return;
            }

            stop();

            const audio = new Audio(getSentenceAudioUrl(id));
            audio.playbackRate = rateRef.current;
            audio.ontimeupdate = () => {
                if (audio.duration > 0) {
                    setProgress(audio.currentTime / audio.duration);
                }
            };
            audio.onended = () => {
                audioRef.current = null;
                setPlayingId(null);
                setProgress(0);
            };

            audioRef.current = audio;
            setPlayingId(id);

            audio.play().catch((error) => {
                console.error('No se pudo reproducir el audio:', error);
                stop();
            });
        },
        [playingId, stop],
    );

    const setRate = useCallback((value) => {
        rateRef.current = value;
        setRateState(value);
        if (audioRef.current) {
            audioRef.current.playbackRate = value;
        }
    }, []);

    return { playingId, progress, rate, toggle, setRate };
}
