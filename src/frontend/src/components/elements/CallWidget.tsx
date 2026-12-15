import "../../styles/CallWidget.css"
import { Video, ScreenShare, PhoneOff } from "lucide-react"
import type { SignalMessage } from "../../types"
import { useEffect, useRef } from "react";

interface CallWidgetProps {
    senderProfilePicture: string,
    recieverProfilePicture: string,
}

type OfferMsg = Extract<SignalMessage, { type: 'offer' }>;
type AnswerMsg = Extract<SignalMessage, { type: 'answer' }>;
type CandidateMsg = Extract<SignalMessage, { type: 'candidate' }>;

const CallWidget = ({ senderProfilePicture, recieverProfilePicture }: CallWidgetProps) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const pcRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    // const pendingRef = useRef<RTCIceCandidateInit[]>([]);

    useEffect(() => {
        wsRef.current = new WebSocket('ws://localhost:8080');
        makeCall();
    }, [])

    const makeCall = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true })
        localStreamRef.current = stream;
        pcRef.current = MakeRTCPeerConnection();

        if (localStreamRef) {
            localStreamRef.current?.getTracks().forEach((track) => { pcRef.current?.addTrack(track, localStreamRef.current!) })
        }

        pcRef.current.onicecandidate = (e) => {
            if (e.candidate) wsRef.current?.send(JSON.stringify({ type: 'candidate', candidate: e.candidate }));
        };

        pcRef.current.ontrack = (e) => {
            if (audioRef.current) audioRef.current.srcObject = e.streams[0];
        };

        pcRef.current.onconnectionstatechange = () => console.log('state:', pcRef.current?.connectionState);

        call();

        wsRef.current!.onmessage = async (event) => {
            const msg = JSON.parse(event.data);
            if (msg.type === 'offer') await handleOffer(pcRef.current!, wsRef.current!, msg);
            if (msg.type === 'answer') await handleAnswer(pcRef.current!, msg);
            if (msg.type === 'candidate') await handleCandidate(pcRef.current!, msg);
        };
    }

    const MakeRTCPeerConnection = () => {
        const pc = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
            ],
        });

        return pc;
    }

    async function call() {
        const offer = await pcRef.current?.createOffer();
        await pcRef.current?.setLocalDescription(offer);          // после этого начнут генерироваться ICE-кандидаты
        wsRef.current?.send(JSON.stringify({ type: 'offer', sdp: pcRef.current?.localDescription }));
    }

    async function handleOffer(pc: RTCPeerConnection, ws: WebSocket, msg: OfferMsg) {
        await pc.setRemoteDescription(msg.sdp);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify({ type: 'answer', sdp: pc.localDescription }));
    }

    async function handleAnswer(pc: RTCPeerConnection, msg: AnswerMsg) {
        await pc.setRemoteDescription(msg.sdp);
    }

    async function handleCandidate(pc: RTCPeerConnection, msg: CandidateMsg) {
        try {
            await pc.addIceCandidate(msg.candidate);
        } catch (e) {
            console.error('addIceCandidate error', e);
        }
    }

    return <section className="call-widget-body">
        <div className="callers-images-layout">
            <div className="user-pfp-container"
                style={{
                    backgroundImage: `url(${senderProfilePicture})`
                }} />
            <audio id="remoteVideo" autoPlay ref={audioRef} />
            <div className="user-pfp-container"
                style={{
                    backgroundImage: `url(${recieverProfilePicture})`
                }} />
        </div>
        <div className="control-buttons">
            <button className="control-button" id="video-call">
                <Video fontSize={18} />
            </button>
            <button className="control-button" id="share-monitor">
                <ScreenShare fontSize={18} />
            </button>
            <button className="control-button" id="leave-call">
                <PhoneOff fontSize={18} />
            </button>
        </div>
    </section>
}

export default CallWidget;