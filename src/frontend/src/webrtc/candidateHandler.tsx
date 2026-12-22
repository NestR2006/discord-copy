import { pc, pendingCandidates } from "./peer";

export async function handleCandidate(candidate: RTCIceCandidateInit) {
    if (pc?.remoteDescription) {
        await pc.addIceCandidate(candidate);
    } else {
        pendingCandidates.push(candidate);
    }
}