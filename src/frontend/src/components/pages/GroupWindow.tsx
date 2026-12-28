import { Outlet, useParams } from "react-router-dom";
import GroupchannelsSidebar from "../sidebars/GroupChannelsSidebar"
import { useQuery } from "@tanstack/react-query"

import "../../styles/GroupWindow.css"

const GroupWindow = () => {
    const { groupID } = useParams();

    const { data } = useQuery({
        queryKey: ["groupInfo", groupID],
        queryFn: async () => {
            const response = await fetch(`/groups/channels?group_id=${groupID}`, {
                method: "GET",
                credentials: "include",
            });

            if (response.ok) {
                return await response.json();
            }
        }
    })

    console.log("DATA:", data);

    return <div className="group-window">
        <GroupchannelsSidebar channels={data?.channels} groupName={data?.group_name} />
        <Outlet />
    </div>
}

export default GroupWindow;