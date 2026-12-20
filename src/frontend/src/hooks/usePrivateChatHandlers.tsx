import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import type { ChatHistoryResponse } from "../types";
import { useState } from "react";

export const usePrivateChatHandlers = (username: string) => {
    const { receiverParamUsername } = useParams();
    const receiverUsername = receiverParamUsername!;

    const [text, setText] = useState("");

    const queryClient = useQueryClient();

    const sendMessageHandler = async (text: string): Promise<boolean> => {
        const message = text.trim();
        if (!message) return false;

        const response = await fetch("/chats/send-message", {
            headers: { "Content-Type": "application/json" },
            method: "POST",
            credentials: "include",
            body: JSON.stringify({ reciever: receiverUsername, date: "14:88", message }),
        });
        if (!response.ok) return false;

        const data = await response.json();

        queryClient.setQueryData(
            ["chatHistory", receiverUsername],
            (oldData: ChatHistoryResponse | undefined) => {
                if (!oldData) return oldData;
                return {
                    ...oldData,
                    chatHistory: [
                        ...oldData.chatHistory,
                        { id: data.ID, from: username, message, is_changed: 0 },
                    ],
                };
            }
        );

        setText("")

        return true;
    };

    const deleteMessageHandler = async (messageID: number) => {
        const response = await fetch("/chats/delete-message", {
            credentials: "include",
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message_id: messageID, co_owner: receiverUsername }),
        });

        if (response.ok) {
            queryClient.setQueryData(
                ["chatHistory", receiverUsername],
                (oldData: ChatHistoryResponse | undefined) => {
                    if (!oldData) return oldData;
                    return {
                        ...oldData,
                        chatHistory: oldData.chatHistory.filter((msg) => msg.id !== messageID),
                    };
                }
            );
        }
    };

    const changeMessageHandler = async (messageID: number, newMessage: string) => {
        const response = await fetch("/chats/change-message", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                new_message: newMessage,
                co_owner: receiverUsername,
                message_id: messageID,
            }),
        });

        if (response.ok) {
            queryClient.setQueryData(
                ["chatHistory", receiverUsername],
                (oldData: ChatHistoryResponse | undefined) => {
                    if (!oldData) return oldData;
                    return {
                        ...oldData,
                        chatHistory: oldData.chatHistory.map((msg) =>
                            msg.id === messageID
                                ? { ...msg, message: newMessage, is_changed: 1 }
                                : msg
                        ),
                    };
                }
            );
        }
    };

    return {
        sendMessageHandler,
        changeMessageHandler,
        deleteMessageHandler,
        receiverUsername,
        text,
        setText,
    };
};