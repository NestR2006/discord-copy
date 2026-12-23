import "../../styles/CallWidget.css";
import { useState } from "react";
import { Video, ScreenShare, PhoneOff, Phone, Mic, MicOff } from "lucide-react";
import { closePeer, sendHangUp, setMuted } from "../../webrtc/peer";
import { acceptCall } from "../../webrtc/acceptCall";
import { useCall, idleCall } from "../../webrtc/callContext";

interface CallWidgetProps {
    senderProfilePicture: string,
    recieverProfilePicture: string,
}

const CallWidget = ({ senderProfilePicture, recieverProfilePicture }: CallWidgetProps) => {
    const { call, setCall } = useCall();
    const [muted, setMutedState] = useState(false);

    const toggleMute = () => {
        const next = !muted;
        setMuted(next);
        setMutedState(next);
    };

    const hangUp = () => {
        if (call.peerName) sendHangUp(call.peerName).catch(() => { });
        closePeer();
        setCall(idleCall);
    };

    const accept = async () => {
        if (!call.incoming) return;
        const { sender, offer } = call.incoming;
        setCall({ status: "connecting", peerName: sender, incoming: null });
        try {
            await acceptCall(sender, offer);
        } catch {
            closePeer();
            setCall(idleCall);
        }
    };

    return (
        <section className="call-widget-body">
            <div className="callers-images-layout">
                <div className="user-pfp-container" style={{ backgroundImage: `url(${senderProfilePicture})` }} />
                <div
                    className={`user-pfp-container ${call.status === "calling" ? "calling" : ""}`}
                    style={{ backgroundImage: `url(${recieverProfilePicture})` }}
                />
            </div>
            <div className="control-buttons">
                {call.status === "incoming" ? (
                    <>
                        <button className="control-button" id="accept-call" onClick={accept}>
                            <Phone fontSize={18} />
                        </button>
                        <button className="control-button" id="leave-call" onClick={hangUp}>
                            <PhoneOff fontSize={18} />
                        </button>
                    </>
                ) : (
                    <>
                        <button className="control-button" id="mute" onClick={toggleMute}>
                            {muted ? <MicOff fontSize={18} /> : <Mic fontSize={18} />}
                        </button>
                        <button className="control-button" id="video-call">
                            <Video fontSize={18} />
                        </button>
                        <button className="control-button" id="share-monitor">
                            <ScreenShare fontSize={18} />
                        </button>
                        <button className="control-button" id="leave-call" onClick={hangUp}>
                            <PhoneOff fontSize={18} />
                        </button>
                    </>
                )}
            </div>
        </section>
    );
};

export default CallWidget;