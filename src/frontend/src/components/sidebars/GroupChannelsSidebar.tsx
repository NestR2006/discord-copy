import { Link, useParams } from "react-router-dom";

interface GroupChatsList {
    channels: string[];
    groupName: string;
}

const GroupChannelsSidebar = ({ channels, groupName }: GroupChatsList) => {
    const { groupID } = useParams();

    return <div className="group-channels-sidebar">
        <div className="header">
            <h4>{groupName}</h4>
        </div>

        <div className="channels-list">
            {(channels ?? []).map((channel) => {
                return <Link to={`/group-chats/group/${groupID}/${channel}`}
                    className="channel-link">
                    <div className="channel-element">
                        <p>{channel}</p>
                    </div>
                </Link>
            })}
        </div>
    </div>
}

export default GroupChannelsSidebar;