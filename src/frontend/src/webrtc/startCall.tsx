import { createPeer, attachMic, sendOffer } from "./peer";

export async function startCall(peerName: string) {
    const peer = createPeer(peerName);

    await attachMic(peer);
    await peer.setLocalDescription(await peer.createOffer());

    const res = await sendOffer(peerName, peer.localDescription!);
    if (!res.ok) throw new Error("call failed");
}