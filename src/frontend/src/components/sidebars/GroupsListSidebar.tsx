import { useState } from "react"
import { Link } from "react-router-dom";
import "../../styles/chatListSidebar.css"

import ChatElement from "../elements/ChatElement"
import type { GroupProps } from "../../types";
import { useGroupsActions } from "../../hooks/useGroupsActions";


const GroupsListSidebar = () => {
    const [activeChatId, setActiveChat] = useState<number>(1);
    const { groupsList } = useGroupsActions();

    return (
        <section id="chats-sidebar">
            <ul className="groups-list">
                {groupsList.map((chat: GroupProps) => {
                    return <li>
                        <Link to={chat.id == 1 ? "/contacts" : `/group-chats/group/${chat.id}`}>
                            <ChatElement className={`${chat.id === 1 ? "discord-button" : ""} ${chat.id === activeChatId ? "active-group" : ""}`} id={chat.id} image={chat.image} onCLick={(chatId: number) => setActiveChat(chatId)} />
                        </Link>
                    </li>
                })}
                <button className="add-group">+</button>
            </ul>
        </section>);
}

export default GroupsListSidebar;