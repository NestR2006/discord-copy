import { NavLink, useParams } from "react-router-dom";
import "../../styles/GroupWindow.css"
import { useState } from "react";
import ServerActionsMenu from "../elements/group-elements/ServerActionsMenu";

interface GroupChatsList {
    channels: string[];
    groupName: string;
}

const GroupChannelsSidebar = ({ channels, groupName }: GroupChatsList) => {
    const { groupID } = useParams();
    const [showOptionsState, setState] = useState(false);

    return <div className="group-channels-sidebar">
        <button type="button" className="header" onClick={() => setState((prev) => !prev)}>
            <h4>{groupName}</h4>
            <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
        </button>

        <div className="channels-list">
            {/*<div className="channel-category">
                <span>Text Channels</span>
                <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
                <button type="button" className="category-add" title="Create Channel">+</button>
            </div>*/}

            {(channels ?? []).map((channel) => (
                <NavLink
                    key={channel}
                    to={`/group-chats/group/${groupID}/${channel}`}
                    className={({ isActive }) => "channel-link" + (isActive ? " active" : "")}
                >
                    <svg className="hash" viewBox="0 0 24 24">
                        <path d="M10 3 8 21M16 3l-2 18M4 9h17M3 15h17" />
                    </svg>
                    <span className="channel-name">{channel}</span>
                    <svg className="action" viewBox="0 0 24 24">
                        <title>Invite</title>
                        <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-6 7-6s7 2 7 6M19 7v6M16 10h6" />
                    </svg>
                    <svg className="action" viewBox="0 0 24 24">
                        <title>Channel Settings</title>
                        <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h10M18 18h2M16 4v4M8 10v4M16 16v4" />
                    </svg>
                </NavLink>
            ))}

            {/*<div className="channel-category">
                <span>Voice Channels</span>
                <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
                <button type="button" className="category-add" title="Create Channel">+</button>
            </div>*/}
        </div>
        {showOptionsState ?
            <ServerActionsMenu
                onAction={() => { }} /> :
            undefined}
    </div>
}

export default GroupChannelsSidebar;