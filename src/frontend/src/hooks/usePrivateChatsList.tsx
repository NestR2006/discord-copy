import { useState } from "react";
import type { PrivateChatProps } from "../types";
import { useMutation } from "@tanstack/react-query";

export const usePrivateChatsList = () => {
    const [privateChats, setPrivateChats] = useState<PrivateChatProps[]>([]);

    const sendedMessageHandler = (receiver: string, profilePicture: string) => {
        setPrivateChats((prev) =>
            prev.some((chat) => chat.username === receiver)
                ? prev
                : [...prev, {
                    username: receiver,
                    profilePictureLink: profilePicture,
                }]
        );
    };

    const chatsListMutation = useMutation({
        mutationKey: ["chatsList"],
        mutationFn: async () => {
            const response = await fetch("/chats/");
            const data = await response.json();
            setPrivateChats(data.chats);
        }
    })

    return {
        privateChats,
        sendedMessageHandler,
        chatsListMutation,
    };
};