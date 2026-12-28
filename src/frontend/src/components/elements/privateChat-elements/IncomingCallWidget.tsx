import { Phone, PhoneOff } from "lucide-react";
import "../../../styles/incomingCallWidget.css"
import type { callMemberProps } from "../../../types";



interface IncomingCallWidgetProps {
    callMembers: callMemberProps[],
    onDeclineClicked: () => void,
    onAcceptClicked: () => void,
}

const IncomingCallWidget = ({ callMembers, onDeclineClicked, onAcceptClicked }: IncomingCallWidgetProps) => {
    let members = "";
    callMembers.forEach((member) => members += member + " ")

    return <div className="call-widget">
        <p>{members}</p>
        <div className="buttons-layout">
            <button className="call-button accept" onClick={onAcceptClicked}>
                <Phone size={18} />
            </button>
            <button className="call-button decline" onClick={onDeclineClicked}>
                <PhoneOff size={18} />
            </button>
        </div>
    </div>
}

export default IncomingCallWidget;