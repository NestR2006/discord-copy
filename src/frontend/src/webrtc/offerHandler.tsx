import { createPeer, pendingCandidates } from "./peer";

interface IncomingOffer {
    sender: string;
    offer: RTCSessionDescriptionInit;
}

export async function handleOffer({ sender, offer }: IncomingOffer) {
    const pc = createPeer(sender);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));

    await pc.setRemoteDescription(offer);

    for (const c of pendingCandidates) await pc.addIceCandidate(c);
    pendingCandidates.length = 0;

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    const response = await fetch("/call/answer", {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            "receiver": sender,
            "answer": answer,
        })
    });

    if (!response.ok)
        console.log(response.body);
}