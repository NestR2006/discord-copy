import { Phone, Video, Pin, UserPlus, X } from "lucide-react";
import { useState } from "react";

interface chatHeaderProps {
    username: string,
    profilePicture: string,
    onSearchMessage: (argument: string) => void,
    onCloseSearch: () => void,
    onShowUserMiniprofile: (username: string) => void,
    onVoiceCallClicked: () => void,
}

const СhatHeader = ({ username, profilePicture, onSearchMessage, onCloseSearch, onShowUserMiniprofile, onVoiceCallClicked }: chatHeaderProps) => {
    const [messageSearchState, setSearchState] = useState(false);

    const avatarStyle = profilePicture
        ? { backgroundImage: `url("${profilePicture}")` }
        : { backgroundImage: "none" };

    const searchMessageHandler = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key == "Enter") {
            e.preventDefault();
            setSearchState(true);
            onSearchMessage(e.currentTarget.value);
        }
    }

    return (
        <section className="chat-header">
            <div className="image-holder" style={avatarStyle} />
            <div className="label" onClick={() => { onShowUserMiniprofile(username); }}>{username}</div>
            <div className="control-buttons-and-search">
                <span className="tooltip" data-tooltip="Voice Call">
                    <Phone size={20} className="control-button" id="voice-call" onClick={onVoiceCallClicked} />
                </span>
                <span className="tooltip" data-tooltip="Video Call">
                    <Video size={20} className="control-button" id="video-call" />
                </span>
                <span className="tooltip" data-tooltip="Pinned Messages">
                    <Pin size={20} className="control-button" id="pinned-messages" />
                </span>
                <span className="tooltip" data-tooltip="Add to Chat">
                    <UserPlus size={20} className="control-button" />
                </span>
                <input type="text" placeholder={`Искать "${username}"`} className="search-field" onKeyDown={searchMessageHandler} />
                {messageSearchState ?
                    <button className="close-search"
                        onClick={() => {
                            setSearchState(false);
                            onCloseSearch();
                        }}>
                        <X fontSize={4} />
                    </button>
                    :
                    null
                }
            </div>
        </section>)
}

export default СhatHeader;