import { createContext, useContext } from "react";

export type CallStatus = "idle" | "calling" | "incoming" | "connecting" | "connected";

export interface CallState {
    status: CallStatus;
    peerName: string | null;
    incoming: {
        sender: string;
        offer: RTCSessionDescriptionInit;
        room_code: string | null;
    } | null;
}

export const idleCall: CallState = {
    status: "idle",
    peerName: null,
    incoming: null
};

interface CallContextValue {
    call: CallState;
    setCall: React.Dispatch<React.SetStateAction<CallState>>;

    mutedUsers: string[];
    setMutedUsers: React.Dispatch<React.SetStateAction<string[]>>;
}

export const CallContext = createContext<CallContextValue | null>(null);

export const useCall = () => {
    const ctx = useContext(CallContext);
    if (!ctx) throw new Error("useCall вне CallContext.Provider");
    return ctx;
};