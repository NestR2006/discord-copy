import "../../styles/privateChat.css"

import { Plus, Gift, Sticker, Smile, Grid3x3 } from "lucide-react";

import ChatHeader from "../elements/privateChat-elements/ChatHeader";
import MessageELement from "../elements/MessageElement";
import MessageSearchResultElement from "../elements/MessagesSearchResultElement";
import CallWidget from "../elements/privateChat-elements/CallWidget";

import { useRef, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePrivateChatHandlers } from "../../hooks/usePrivateChatHandlers";

import type { Message } from "../../types";

import { closePeer } from "../../webrtc/peer";
import { startCall } from "../../webrtc/startCall";
import { useCall, idleCall } from "../../webrtc/callContext";

interface PrivateChatWindowProps {
    username: string,
    profilePictureLink: string,
    onShowUserMiniprofile: (recieverUsername: string) => void,
    onMessageSended: (reciever: string, profilePicture: string) => void,
}

const PrivateChatWindow = ({ username, profilePictureLink, onShowUserMiniprofile, onMessageSended }: PrivateChatWindowProps) => {
    const [recieverProfilePictureLink, setRecieverProfilePictureLink] = useState("");

    const [searchMessagesState, setSearchMessagesState] = useState(false);
    const [searchResult, setSearchResult] = useState<Message[]>([])
    const [highlightedMessageID, setMessage] = useState<number | null>()

    const { sendMessageHandler,
        deleteMessageHandler,
        changeMessageHandler,
        receiverUsername,
        text,
        setText } = usePrivateChatHandlers(username)

    const setUserProfilePicture = async (username: string) => {
        const response = await fetch(`/users/avatar?username=${username}`)
        const buf = await response.json();
        setRecieverProfilePictureLink(buf.profilePicture)
    }

    useEffect(() => {
        setUserProfilePicture(receiverUsername);
    }, [receiverUsername]);

    const textAreaRef = useRef<HTMLTextAreaElement>(null);
    const parentRef = useRef<HTMLDivElement>(null);

    const { data } = useQuery({
        queryKey: ["chatHistory", receiverUsername],
        queryFn: async () => {
            const response = await fetch(`/chats/chat-history?second_participant=${receiverUsername}`, {
                method: "GET",
                credentials: "include",
            })

            return await response.json();
        }
    })

    const privateChatMessages: Message[] = data?.chatHistory ?? [];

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

    const searchMessageHandler = (searchArgument: string) => {
        if (searchArgument == "") return;
        let buf: Message[] = [];

        privateChatMessages.map((messageElement) => {
            if (messageElement.message.includes(searchArgument, 0)) {
                buf.push(messageElement)
            }
        })

        setSearchResult(buf);
        setSearchMessagesState(true);
    }

    const searchResultSelectedHandler = (messageID: number) => {
        setMessage(messageID)
    }

    async function onCallClick() {
        if (call.status !== "idle") return;

        setCall({ status: "calling", peerName: receiverUsername, incoming: null });
        try {
            await startCall(receiverUsername);
        } catch {
            closePeer();
            setCall(idleCall);
        }
    }


    const { call, setCall } = useCall();
    const showCallWidget = call.peerName === receiverUsername && call.status !== "idle";

    return <section className="private-chat" style={{ "--header-part-size": (showCallWidget ? "150px" : "50px") } as React.CSSProperties}>
        {showCallWidget ?
            <CallWidget
                caller={{
                    username: username,
                    profilePicture: profilePictureLink,
                }}
                callMembers={[{
                    username: receiverUsername,
                    profilePicture: recieverProfilePictureLink,
                }]} />
            :
            <ChatHeader username={receiverUsername!}
                profilePicture={recieverProfilePictureLink}
                onSearchMessage={searchMessageHandler}
                onCloseSearch={() => { setSearchMessagesState(false) }}
                onShowUserMiniprofile={onShowUserMiniprofile}
                onVoiceCallClicked={onCallClick} />
        }
        <div className="chat-layout">
            <div className="messages-layout">
                <div className="messages-container">
                    {privateChatMessages?.map((message: Message) => {
                        return <MessageELement username={message.from}
                            id={message.id}
                            message={message.message}
                            imageLink={username == message.from ? profilePictureLink : recieverProfilePictureLink}
                            isChanged={message.is_changed}
                            canBeChanged={message.from == username}
                            onDeleteMessage={deleteMessageHandler}
                            onChangeMessage={changeMessageHandler}
                            isHighlighted={message.id == highlightedMessageID} />
                    })}
                </div>
                <div className="message-input-field" ref={parentRef}>
                    <Plus fontSize={18} className="input-field-button" />
                    <textarea rows={1} placeholder={`Написать ${receiverUsername}`} ref={textAreaRef} className="message-textarea" value={text} onChange={TextAreaHandler} onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendMessageHandler(text);
                            onMessageSended(receiverUsername, recieverProfilePictureLink)
                        }
                    }} />
                    <Gift fontSize={18} className="input-field-button" />
                    <Sticker fontSize={18} className="input-field-button" />
                    <Smile fontSize={18} className="input-field-button" />
                    <Grid3x3 fontSize={18} className="input-field-button" />
                </div>
            </div>
            {searchMessagesState ?
                <div className="message-search-container">
                    <h3 className="counter">{`${searchResult.length} results`}</h3>
                    <div className="search-result-container">
                        {searchResult.map((message: Message) => {
                            return <MessageSearchResultElement username={message.from}
                                id={message.id}
                                message={message.message}
                                imageLink={username == message.from ? profilePictureLink : recieverProfilePictureLink}
                                isChanged={message.is_changed}
                                onSearchResultSelected={searchResultSelectedHandler} />
                        })}
                    </div>
                </div>
                :
                null
            }
        </div>
    </section>
}

export default PrivateChatWindow;