import { Link } from "react-router-dom";

interface GroupChatsList {
    channels: string[];
    groupName: string;
}

const GroupchannelsSidebar = ({ channels, groupName }: GroupChatsList) => {
    return <div className="group-channels-sidebar">
        <div className="header">
            <h4>{groupName}</h4>
        </div>

        <div className="channels-list">
            {(channels ?? []).map((channel) => {
                return <Link to="/">
                    <div className="channel-element">
                        <p>{channel}</p>
                    </div>
                </Link>
            })}
        </div>
    </div>
}

export default GroupchannelsSidebar;