import { Pin, X, Users2, Hash } from "lucide-react";
import { useState } from "react";

interface chatHeaderProps {
    channelName: string,
    onSearchMessage: (argument: string) => void,
    onCloseSearch: () => void,
    onVisibilityChanged: (visibility: boolean) => void
}

const СhannelHeader = ({ channelName, onSearchMessage, onCloseSearch, onVisibilityChanged }: chatHeaderProps) => {
    const [messageSearchState, setSearchState] = useState(false);
    const [usersSidebarVisibility, setVisibility] = useState(true)

    const searchMessageHandler = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key == "Enter") {
            e.preventDefault();
            setSearchState(true);
            onSearchMessage(e.currentTarget.value);
        }
    }

    return (
        <section className="channel-header">
            <div className="label">
                <Hash size={18} className="hash-icon" />
                <span>{channelName}</span>
            </div>
            <div className="control-buttons-and-search">
                <span className="tooltip" data-tooltip="Pinned Messages">
                    <Pin size={20} className="control-button" id="pinned-messages" />
                </span>
                <span className="tooltip" data-tooltip={(usersSidebarVisibility ? "Hide members list" : "Show members list")}>
                    <Users2 size={20} className="control-button" onClick={() => {
                        setVisibility((prev) => !prev);
                        onVisibilityChanged(!usersSidebarVisibility);
                    }} />
                </span>
                <input type="text" placeholder={`Search`} className="search-field" onKeyDown={searchMessageHandler} />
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

export default СhannelHeader;