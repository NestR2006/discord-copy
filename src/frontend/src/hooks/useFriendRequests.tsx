import { useState } from "react";
import type { requestData } from "../types";

export const useFriendRequests = () => {
    const [friendsRequests, addRequest] = useState<requestData[]>([]);

    const acceptFriendRequestHandler = async (senderUsername: string) => {
        const response = await fetch(`/contacts/accept-request?senderUsername=${senderUsername}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            }
        })

        if (response.ok) {
            addRequest(friendsRequests.filter((request) => { return request.username !== senderUsername }));
        }
    }

    const declineFriendRequestHandler = (senderUsername: string) => {
        addRequest(friendsRequests.filter((request) => { return request.username !== senderUsername }));
    }

    return {
        friendsRequests,
        acceptFriendRequestHandler,
        declineFriendRequestHandler,
        addRequest,
    }
}