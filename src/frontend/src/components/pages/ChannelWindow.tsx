import { useParams } from "react-router-dom";
import СhannelHeader from "../elements/group-elements/ChannelHeader"
import { useGroupsActions } from "../../hooks/useGroupsActions";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

const GroupWindow = () => {
    const { groupID, channelID } = useParams();
    const { searchMessageHandler, closeSearchHandler } = useGroupsActions();

    const { data } = useQuery({
        queryKey: ["channelHistory", channelID],
        queryFn: async () => {
            const response = await fetch("/groups/channel-history", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    "group_id": groupID,
                    "channel_id": channelID,
                })
            });

            if (response.ok) {
                return await response.json();
            }
        }
    })

    useEffect(() => {
        console.log(data);
    }, [data])

    return <div className="group-window">
        <СhannelHeader channelName={channelID!} onSearchMessage={searchMessageHandler} onCloseSearch={closeSearchHandler} />
    </div>
}

export default GroupWindow;