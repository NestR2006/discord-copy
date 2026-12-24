import { useCall } from "../webrtc/callContext";

interface muteStateProps {
    username: string;
    state: boolean;
}

export const useCallHandlers = () => {
    const { setMutedUsers } = useCall()

    const muteUser = (username: string) => {
        setMutedUsers((prev) => [...prev, username])
    }

    const unmuteUser = (username: string) => {
        setMutedUsers((prev) => prev.filter((member) => member !== username))
    }

    const changeMuteState = (data: muteStateProps) => {
        if (data.state) {
            muteUser(data.username);
        }
        else {
            unmuteUser(data.username);
        }
    }

    return {
        changeMuteState,
    }
}