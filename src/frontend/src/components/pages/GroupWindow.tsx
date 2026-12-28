import { Outlet } from "react-router-dom";
import GroupChanelsSidebar from "../elements/group-elements/GroupChanelsSidebar"
import { useQuery } from "@tanstack/react-query"

import "../../styles/GroupWindow.css"

interface GroupWindowProps {
    groupID: string;
    groupName: string;
}

const GroupWindow = ({ groupID, groupName }: GroupWindowProps) => {
    console.log("GROUP WINDOW MOUNTED");

    const { data } = useQuery({
        queryKey: ["chanelsList", groupID],
        queryFn: async () => {
            const response = await fetch(`/groups/chanels?group_id=${groupID}`, {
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
        <GroupChanelsSidebar chanels={data?.chanels} groupName={groupName} />
        <Outlet />
    </div>
}

export default GroupWindow;