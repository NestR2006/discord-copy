import { createPeer, attachMic, flushPending, sendAnswer } from "./peer";

export async function acceptCall(sender: string, offer: RTCSessionDescriptionInit) {
    const peer = createPeer(sender);
    await attachMic(peer);
    await peer.setRemoteDescription(offer);
    await flushPending();
    await peer.setLocalDescription(await peer.createAnswer());
    await sendAnswer(sender, peer.localDescription!);
}