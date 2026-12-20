import { useQueryClient } from "@tanstack/react-query";
import type { ChatHistoryResponse } from "../types";


export const useMessageHandler = () => {
    const queryClient = useQueryClient();

    const addNewMessageHandler = (from: string, message: string, id: number) => {
        queryClient.setQueryData(
            ["chatHistory", from],
            (oldData: ChatHistoryResponse) => {
                const newData = {
                    ...oldData,
                    chatHistory: [
                        ...oldData.chatHistory,
                        { from: from, message: message, id: id }
                    ]
                };

                return newData;
            }
        );
    }

    const deleteMessageHandler = (messageID: number, from: string) => {
        queryClient.setQueryData(
            ["chatHistory", from],
            (oldData: ChatHistoryResponse) => {
                return {
                    ...oldData,
                    chatHistory: oldData.chatHistory.filter(
                        (msg) => msg.id !== messageID
                    )
                };
            }
        );
    }

    const changeMessageHandler = (messageID: number, from: string, newMessage: string) => {
        queryClient.setQueryData(
            ["chatHistory", from],
            (oldData: ChatHistoryResponse) => {
                return {
                    ...oldData,
                    chatHistory: oldData.chatHistory.map(
                        (msg) => msg.id === messageID
                            ? { ...msg, message: newMessage, is_changed: 1 }
                            : msg
                    )
                };
            }
        );
    }

    return {
        addNewMessageHandler,
        deleteMessageHandler,
        changeMessageHandler,
    }
}