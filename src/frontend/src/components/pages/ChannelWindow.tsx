import { useParams } from "react-router-dom";
import СhannelHeader from "../elements/group-elements/ChannelHeader"
import { useGroupsActions } from "../../hooks/useGroupsActions";
import { useQuery } from "@tanstack/react-query";
import type { Message } from "../../types";
import MessageELement from "../elements/MessageElement";
import { Gift, Grid3x3, Plus, Smile, Sticker } from "lucide-react";
import { useRef, useState } from "react";
import ChannelMembersSidebar from "../sidebars/ChannelMembersSidebar";

interface GroupWindowProps {
    senderUsername: string;
}

const GroupWindow = ({ senderUsername }: GroupWindowProps) => {
    const { groupID, channelID } = useParams();
    const [membersVisibility, setVisibility] = useState(true);
    const {
        searchMessageHandler,
        closeSearchHandler,
        sendMessageHandler,
        text,
        setText,
        deleteChannelMessageHandler,
        changeChannelMessageHandler
    } = useGroupsActions();

    const textAreaRef = useRef<HTMLTextAreaElement>(null);
    const parentRef = useRef<HTMLDivElement>(null);

    const TextAreaHandler = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setText(e.target.value);

        const el = textAreaRef.current;
        const parent = parentRef.current;
        if (el && parent) {
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
            parent.style.height = "auto"
        }
    }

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

    const onMembersSidebarVisibilityChangedHandler = (visibility: boolean) => {
        setVisibility(visibility);
    }

    const chatHistory = data?.history ?? [];

    return <div className="group-window">
        <СhannelHeader channelName={channelID!}
            onSearchMessage={searchMessageHandler}
            onCloseSearch={closeSearchHandler}
            onVisibilityChanged={onMembersSidebarVisibilityChangedHandler} />
        <div className="container">
            <div className="layout">
                <div className="messages-container">
                    {chatHistory.map((message: Message) => {
                        return <MessageELement username={message.from}
                            id={message.id}
                            message={message.message}
                            imageLink=""
                            isChanged={message.is_changed}
                            canBeChanged={true}
                            onDeleteMessage={() => { deleteChannelMessageHandler({ id: message.id, group_id: groupID!, channel_id: channelID! }) }}
                            onChangeMessage={(messageID: number, newMessage: string) => { changeChannelMessageHandler({ message_id: messageID, group_id: groupID!, channel_id: channelID!, new_message: newMessage }) }}
                            isHighlighted={false} />
                    })}
                </div>
                <div className="message-input-field" ref={parentRef}>
                    <Plus fontSize={18} className="input-field-button" />
                    <textarea rows={1} placeholder={`Написать`} ref={textAreaRef} className="message-textarea" value={text} onChange={TextAreaHandler} onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendMessageHandler(text, groupID!, channelID!, senderUsername);
                        }
                    }} />
                    <Gift fontSize={18} className="input-field-button" />
                    <Sticker fontSize={18} className="input-field-button" />
                    <Smile fontSize={18} className="input-field-button" />
                    <Grid3x3 fontSize={18} className="input-field-button" />
                </div>
            </div>
            {membersVisibility ?
                <ChannelMembersSidebar /> :
                undefined
            }
        </div>
    </div>
}

export default GroupWindow;