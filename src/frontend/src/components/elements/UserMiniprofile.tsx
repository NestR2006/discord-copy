import { X, MoreHorizontal, MessageCircle, UserCheck2Icon } from "lucide-react";

import "../../styles/UserMiniprofile.css"
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

interface UserMiniprofileProps {
    username: string,
    onClose: () => void,
}

const UserMiniprofile = ({ username, onClose }: UserMiniprofileProps) => {

    const navigate = useNavigate();

    const [userInfo, setUserInfo] = useState({
        registrationDate: "",
        bannerColor: "",
        profilePicture: "",
        isUsersFriend: false,
    })

    const { data, isSuccess } = useQuery({
        queryKey: ["additionalUserInformation"],
        queryFn: async () => {
            const response = await fetch(`/users/search-additional-info?username=${username}`);
            const buf = await response.json();
            console.log(buf);
            return buf.information;
        }
    })

    useEffect(() => {
        if (isSuccess) {
            console.log(data);
            setUserInfo({
                registrationDate: data.registrationDate,
                bannerColor: data.bannerColor,
                profilePicture: data.profilePicture,
                isUsersFriend: data.friendsState,
            })
        }
        else return;
    }, [data])

    return <div className="miniprofile-background" onClick={onClose}>
        <div className="user-miniprofile" onClick={(e) => e.stopPropagation()}>
            <div className="banner-color" style={{ backgroundColor: `${userInfo.bannerColor}` }} />
            <button className="close-miniprofile" onClick={onClose}>
                <X fontSize={6} />
            </button>
            <div className="image-holder" style={{ backgroundImage: `url(${userInfo.profilePicture})` }} />
            <p className="nickname-label">{username}</p>
            <div className="buttons-label">
                {userInfo.isUsersFriend ?
                    <>
                        <button className="action" id="first-action"
                            onClick={() => {
                                navigate(`/contacts/${username}`)
                                onClose();
                            }}>
                            Message
                        </button>
                        <button className="action" id="second-action">
                            <UserCheck2Icon fontSize={4} />
                        </button>
                    </>
                    :
                    <>
                        <button className="action" id="add-to-friends">Add to friends</button>
                        <button className="action" id="second-action" onClick={() => {
                            navigate(`/contacts/${username}`)
                            onClose();
                        }}>
                            <MessageCircle fontSize={4} />
                        </button>
                    </>
                }
                <button className="action" id="more-options">
                    <MoreHorizontal fontSize={4} />
                </button>
            </div>
            <p className="registration-data">With us from {`${userInfo.registrationDate}`}</p>
        </div>
    </div>
}

export default UserMiniprofile; 