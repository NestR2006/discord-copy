import { createPeer, pendingCandidates } from "./peer";

interface IncomingOffer {
    type: "offer";
    sender: string;
    offer: RTCSessionDescriptionInit;
}

export async function handleOffer(msg: IncomingOffer) {
    const pc = createPeer(msg.sender);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));

    await pc.setRemoteDescription(msg.offer);

    for (const c of pendingCandidates) await pc.addIceCandidate(c);
    pendingCandidates.length = 0;

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    const response = await fetch("/call/answer", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({
            "receiver": msg.sender,
            "answer": answer,
        })
    });

    if (!response.ok)
        console.log(response.body);
}