import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { changeChannelMessageProps, deleteChannelMessageProps, GroupProps, Member, Message, notifyStatusProps, receivedMessageProps } from "../types";
import { useState } from "react";

interface channelHistoryResponse {
    history: Message[]
}

export const useGroupsActions = () => {
    let groupsList: GroupProps[] = [{ id: 1, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbWVAh11FMLtPBMML2fscSPd0pMJWRNj4UINpxWsTWqQ&s" }]
    const [text, setText] = useState("");

    const queryClient = useQueryClient()

    const { data } = useQuery({
        queryKey: ['groupsList'],
        queryFn: async () => {
            const response = await fetch("/groups/", {
                method: "GET",
                credentials: "include",
            });

            if (response.ok) {
                return await response.json();
            }
        }
    })

    const searchMessageHandler = () => {
        return;
    }

    const closeSearchHandler = () => {
        return;
    }

    const sendMessageHandler = async (message: string, groupID: string, channelID: string, senderUsername: string) => {
        if (message == "") {
            return;
        }

        const response = await fetch("/groups/send-message", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                "group_id": groupID,
                "channel_id": channelID,
                "message": message,
                "sender": senderUsername,
            })
        })

        if (response.ok) {
            setText("");

            const data = await response.json();

            queryClient.setQueryData(
                ["channelHistory", channelID],
                (oldData: channelHistoryResponse) => ({
                    ...oldData,
                    history: [
                        ...(oldData?.history ?? []),
                        {
                            from: senderUsername,
                            message: message,
                            id: data.message_id,
                            is_changed: 0,
                        }
                    ]
                })
            );
        }

        return message + groupID;
    }

    const receiveMessageHandler = (args: receivedMessageProps) => {
        queryClient.setQueryData(
            ["channelHistory", args.channel_id],
            (oldData: channelHistoryResponse) => ({
                ...oldData,
                history: [
                    ...(oldData?.history ?? []),
                    {
                        from: args.from,
                        message: args.message,
                        id: args.id,
                        is_changed: 0,
                    }
                ]
            })
        );
    }

    const deleteChannelMessageHandler = async (args: deleteChannelMessageProps) => {

        const response = await fetch("/groups/delete-message", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                "group_id": args.group_id,
                "channel_id": args.channel_id,
                "message_id": args.id,
            })
        })

        if (response.ok) {
            queryClient.setQueryData(
                ["channelHistory", args.channel_id],
                (oldData: channelHistoryResponse) => {
                    if (!oldData) return oldData;

                    return {
                        ...oldData,
                        history: oldData.history.filter(
                            (message) => message.id !== args.id
                        )
                    };
                }
            );
        }
    }

    const onUserMessageDeletedHandler = (args: deleteChannelMessageProps) => {
        queryClient.setQueryData(
            ["channelHistory", args.channel_id],
            (oldData: channelHistoryResponse) => {
                if (!oldData) return oldData;

                return {
                    ...oldData,
                    history: oldData.history.filter(
                        (message) => message.id !== args.id
                    )
                };
            }
        );
    }

    const changeChannelMessageHandler = async (args: changeChannelMessageProps) => {
        const response = await fetch("/groups/change-message", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(args)
        });

        if (response.ok) {
            queryClient.setQueryData(
                ["channelHistory", args.channel_id],
                (oldData: channelHistoryResponse | undefined) => {
                    if (!oldData) return oldData;

                    return {
                        ...oldData,
                        history: oldData.history.map((message) =>
                            message.id === args.message_id
                                ? {
                                    ...message,
                                    message: args.new_message,
                                    is_changed: 1
                                }
                                : message
                        )
                    };
                }
            );
        }
    };

    const onUserMessageChangedHandler = async (args: changeChannelMessageProps) => {
        queryClient.setQueryData(
            ["channelHistory", args.channel_id],
            (oldData: channelHistoryResponse | undefined) => {
                if (!oldData) return oldData;

                return {
                    ...oldData,
                    history: oldData.history.map((message) =>
                        message.id === args.message_id
                            ? {
                                ...message,
                                message: args.new_message,
                                is_changed: 1
                            }
                            : message
                    )
                };
            }
        );
    }

    const onNotifyStatus = (args: notifyStatusProps) => {
        queryClient.setQueryData<{ group_members: Member[] }>(
            ["activeUsers", args.group_id],
            (old) =>
                old && {
                    ...old,
                    group_members: old.group_members.map((m) =>
                        m.username === args.username
                            ? { ...m, online: args.status }
                            : m
                    ),
                }
        );
    }

    if (data) {
        groupsList.push.apply(groupsList, data.groups);
    }

    return {
        groupsList,
        searchMessageHandler,
        closeSearchHandler,
        sendMessageHandler,
        text,
        setText,
        receiveMessageHandler,
        deleteChannelMessageHandler,
        onUserMessageDeletedHandler,
        changeChannelMessageHandler,
        onUserMessageChangedHandler,
        onNotifyStatus,
    }
}