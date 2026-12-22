import { createPeer, attachMic, flushPending, sendAnswer } from "./peer";

export async function acceptCall(sender: string, offer: RTCSessionDescriptionInit) {
    const peer = createPeer(sender);
    await attachMic(peer);
    await peer.setRemoteDescription(offer);
    await flushPending();
    await peer.setLocalDescription(await peer.createAnswer());
    const res = await sendAnswer(sender, peer.localDescription!);
    if (!res.ok) throw new Error("answer failed");
}