export const ICE_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const remoteAudio = new Audio();
remoteAudio.autoplay = true;

export let pc: RTCPeerConnection | null = null;
export let remoteUserId: string | null = null;
export let localStream: MediaStream | null = null;
export const pendingCandidates: RTCIceCandidateInit[] = [];

let stateListener: ((s: RTCPeerConnectionState) => void) | null = null;
export const setStateListener = (fn: ((s: RTCPeerConnectionState) => void) | null) => {
  stateListener = fn;
};

const post = (path: string, body: object) =>
  fetch(path ? `/call/${path}` : "/call", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

export const sendOffer = (receiver: string, offer: RTCSessionDescriptionInit) =>
  post("", { 
        "receiver" : receiver, 
        "offer" : offer, 
    });

export const sendAnswer = (receiver: string, answer: RTCSessionDescriptionInit) =>
  post("answer", { receiver, answer });

export const sendHangUp = (receiver: string) =>
  post("hangup", { receiver });

export function createPeer(peerId: string) {
  pc?.close();
  remoteUserId = peerId;
  pc = new RTCPeerConnection(ICE_CONFIG);

  pc.onicecandidate = ({ candidate }) => {
    if (candidate) {
      post("candidate", { receiver: peerId, candidate: candidate.toJSON() });
    }
  };

  pc.onconnectionstatechange = () => {
    if (pc) stateListener?.(pc.connectionState);
  };

  pc.ontrack = (e) => {
    remoteAudio.srcObject = e.streams[0];
    remoteAudio.play().catch(() => {});
  };

  return pc;
}

export async function attachMic(peer: RTCPeerConnection) {
  localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  localStream.getTracks().forEach((t) => peer.addTrack(t, localStream!));
}

export async function flushPending() {
  while (pendingCandidates.length) {
    await pc!.addIceCandidate(pendingCandidates.shift()!);
  }
}

export function setMuted(muted: boolean) {
  localStream?.getAudioTracks().forEach((t) => {
    t.enabled = !muted;
  });
}

export function closePeer() {
  localStream?.getTracks().forEach((t) => t.stop());
  localStream = null;
  pc?.close();
  pc = null;
  remoteUserId = null;
  remoteAudio.srcObject = null;
  pendingCandidates.length = 0;
}