export const ICE_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const remoteAudio = new Audio();
remoteAudio.autoplay = true;

export let pc: RTCPeerConnection | null = null;
export let remoteUserId: string | null = null;
export let localStream: MediaStream | null = null;
export const pendingCandidates: RTCIceCandidateInit[] = [];

let roomCode: string | null = null;
const outgoing: RTCIceCandidateInit[] = [];

let stateListener: ((s: RTCPeerConnectionState) => void) | null = null;
export const setStateListener = (fn: ((s: RTCPeerConnectionState) => void) | null) => {
  stateListener = fn;
};

const post = async (path: string, body: object) => {
  const response = await fetch(path ? `/call/${path}` : "/call", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`/call/${path}: ${response.status} ${await response.text()}`);
  }
  return response.json();
};

const sendCandidate = (candidate: RTCIceCandidateInit) =>
  post("candidate", { "room_code": roomCode, "candidate" : candidate, }).catch(console.error);

export const getRoomCode = () => roomCode;

export function setRoomCode(code: string) {
  roomCode = code;
  outgoing.splice(0).forEach(sendCandidate);
}

export const sendOffer = async (receiver: string, offer: RTCSessionDescriptionInit) => {
  const data = await post("", { receiver, offer });
  setRoomCode(data.room_code);
};

export const sendAnswer = (receiver: string, answer: RTCSessionDescriptionInit) =>
  post("answer", { receiver, answer });

export const sendHangUp = (room_code: string) => post("hangup", { "room_code" : room_code });

export function createPeer(peerId: string) {
  pc?.close();
  remoteUserId = peerId;
  pc = new RTCPeerConnection(ICE_CONFIG);

  pc.onicecandidate = ({ candidate }) => {
    if (!candidate) return;
    if (roomCode) sendCandidate(candidate.toJSON());
    else outgoing.push(candidate.toJSON());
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

export async function setMuted(username: string, muted: boolean) {
  localStream?.getAudioTracks().forEach((t) => {
    t.enabled = !muted;
  });

  await fetch("/call/muted", {
    method: "POST",
    credentials: "include",
    headers:{
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      "muted_username": username,
      "room_code": roomCode,
      "mute_state": muted,
    })
  })
}

export function closePeer() {
  localStream?.getTracks().forEach((t) => t.stop());
  localStream = null;
  pc?.close();
  pc = null;
  remoteUserId = null;
  remoteAudio.srcObject = null;
  pendingCandidates.length = 0;
  outgoing.length = 0;
  roomCode = null;
}