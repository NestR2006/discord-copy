import { createPeer, attachMic, sendOffer } from "./peer";

export async function startCall(peerName: string) {
    const peer = createPeer(peerName);

    await attachMic(peer);
    await peer.setLocalDescription(await peer.createOffer());

    await sendOffer(peerName, peer.localDescription!);
}