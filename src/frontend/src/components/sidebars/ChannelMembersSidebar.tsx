import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

export interface Member {
    username: string;
    profile_picture: string;
    online: boolean;
}

const ChannelMembersSidebar = () => {
    const { groupID } = useParams();


    const { data } = useQuery({
        queryKey: ["activeUsers", groupID],
        queryFn: async () => {
            const response = await fetch(`/groups/channel-members?group_id=${groupID}`, {
                method: "POST",
                credentials: "include",
            })

            if (response.ok) {
                return await response.json()
            }
        }
    });

    const group_members = data?.group_members ?? []

    console.log(group_members);

    const renderGroup = (title: string, list: Member[]) => (
        <>
            <div className="ms-title">{title} — {list.length}</div>
            {list.map((m) => (
                <div
                    className={"ms-item"}
                >
                    <img src={m.profile_picture} alt="" />
                    <span>{m.username}</span>
                </div>
            ))}
        </>
    );

    return (
        <div className="ms">
            {renderGroup("Online", group_members.filter((member: Member) => member.online))}
            {renderGroup("Offline", group_members.filter((member: Member) => !member.online))}
        </div>
    );
}

export default ChannelMembersSidebar;