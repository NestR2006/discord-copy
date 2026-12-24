import "../../styles/CallWidget.css";
import { useState } from "react";
import { Video, ScreenShare, PhoneOff, Mic, MicOff } from "lucide-react";
import { closePeer, sendHangUp, setMuted, getRoomCode, localStream } from "../../webrtc/peer";
import { useCall, idleCall } from "../../webrtc/callContext";
import { useIsSpeaking } from "../../hooks/useIsSpeaking";

interface callMemberProps {
    username: string;
    profilePicture: string;
}

interface CallWidgetProps {
    caller: callMemberProps;
    callMembers: callMemberProps[];
}

const CallWidget = ({ caller, callMembers }: CallWidgetProps) => {
    const { call, setCall, mutedUsers } = useCall();
    const [muted, setMutedState] = useState(false);
    const isSpeaking = useIsSpeaking(localStream);

    const toggleMute = () => {
        const next = !muted;
        setMuted(caller.username, next);
        setMutedState(next);
    };

    const hangUp = () => {
        const code = call.incoming?.room_code ?? getRoomCode();
        if (code) sendHangUp(code).catch(console.error);
        closePeer();
        setCall(idleCall);
    };

    return (
        <section className="call-widget-body">
            <div className="callers-images-layout">
                <div
                    className={`user-pfp-container ${isSpeaking && !muted ? "speaking" : ""}`}
                    style={{ backgroundImage: `url(${caller.profilePicture})` }}
                >
                    {muted ? <div className="muted-widget">
                        <MicOff fontSize={8} />
                    </div> : null}
                </div>
                {callMembers.map((callMember) => {
                    return <div
                        className={`user-pfp-container ${call.status === "calling" ? "calling" : ""}`}
                        style={{ backgroundImage: `url(${callMember.profilePicture})` }}
                    >
                        {mutedUsers.includes(callMember.username) ? <div className="muted-widget">
                            <MicOff fontSize={8} />
                        </div> : null}
                    </div>
                })}
            </div>
            <div className="control-buttons">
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
            </div>
        </section>
    );
};

export default CallWidget;