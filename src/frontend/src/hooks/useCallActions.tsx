import { useCall, idleCall } from "../webrtc/callContext";
import { acceptCall } from "../webrtc/acceptCall";
import { closePeer, sendHangUp, setRoomCode } from "../webrtc/peer";


export function useCallActions() {
    const { call, setCall } = useCall();

    const accept = async () => {
        if (!call.incoming) return;
        const { sender, offer, room_code } = call.incoming;
        if (room_code) {
            setRoomCode(room_code);
        }
        setCall({ status: "connecting", peerName: sender, incoming: null });
        try {
            await acceptCall(sender, offer);
        } catch {
            closePeer();
            setCall(idleCall);
        }
    };

    const decline = () => {
        if (call.peerName) sendHangUp(call.peerName).catch(() => { });
        closePeer();
        setCall(idleCall);
    };

    return { accept, decline };
}