import { useEffect, useState } from "react";

export function useIsSpeaking(stream: MediaStream | null, threshold = 0.03) {
    const [speaking, setSpeaking] = useState(false);

    useEffect(() => {
        if (!stream || stream.getAudioTracks().length === 0) return;

        const ctx = new AudioContext();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(analyser);
        ctx.resume().catch(() => { });

        const data = new Uint8Array(analyser.fftSize);
        let lastLoud = 0;

        const id = setInterval(() => {
            analyser.getByteTimeDomainData(data);
            const rms = Math.sqrt(
                data.reduce((s, v) => s + ((v - 128) / 128) ** 2, 0) / data.length
            );
            if (rms > threshold) lastLoud = Date.now();
            setSpeaking(Date.now() - lastLoud < 300);
        }, 100);

        return () => {
            clearInterval(id);
            ctx.close().catch(() => { });
            setSpeaking(false);
        };
    }, [stream, threshold]);

    return speaking;
}