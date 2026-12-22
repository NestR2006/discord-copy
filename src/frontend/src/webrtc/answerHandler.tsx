import { pc, flushPending } from "./peer";

export async function handleAnswer(answer: RTCSessionDescriptionInit) {
    if (!pc || pc.signalingState !== "have-local-offer") return;
    await pc.setRemoteDescription(answer);
    await flushPending();
}