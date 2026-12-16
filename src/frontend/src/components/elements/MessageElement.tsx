import { Pencil, Smile, Trash2 } from "lucide-react";
import { useState, useEffect } from "react"

interface MessageElementProps {
    message: string,
    username: string,
    imageLink: string,
    id: number,
    isChanged: number,
    canBeChanged: boolean,
    isHighlighted: boolean,
    onDeleteMessage: (messageID: number) => void,
    onChangeMessage: (messageID: number, newMessage: string) => void,
}

const MessageELement = ({ message, username, imageLink, id, isChanged, canBeChanged, isHighlighted, onDeleteMessage, onChangeMessage }: MessageElementProps) => {
    const [showMoreOptions, setState] = useState(false);
    const [changeMessage, setChangeMessageState] = useState(false);
    const [fieldValue, setValue] = useState(message);
    const [messageIsChanged, setChangedState] = useState(false);

    const changeValueHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value);
    }

    useEffect(() => {
        setValue(message);
    }, [message]);

    const changeMessageHandler = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key == "Enter") {
            e.preventDefault();
            const buf = fieldValue.trimStart();
            if (message != buf && buf.length >= 1) {
                onChangeMessage(id, buf)
                setChangedState(true);
            }
            setChangeMessageState(false);
            setValue(buf);
        }
    }

    const avatarStyle = imageLink
        ? { backgroundImage: `url("${imageLink}")` }
        : { backgroundImage: "none" };


    return <div className={"message-block " + (changeMessage ? "active" : "") + (isHighlighted ? "highlighted" : "")}
        onMouseEnter={() => { setState(true) }}
        onMouseLeave={() => { setState(false) }}
        key={id}>
        <div className="image-holder" style={avatarStyle} />
        <div className="layout">
            <p className="user-name">{username}</p>
            {changeMessage ?
                <input type="text" value={fieldValue} className="change-message-field" onChange={changeValueHandler} onKeyDown={changeMessageHandler}></input> :
                <div className="message-layout">
                    <p className="message">{fieldValue}</p>
                    {messageIsChanged || isChanged ? <h6 className="message-changed-state">(Message is changed)</h6> : null}
                </div>}
        </div>
        {showMoreOptions && !changeMessage ?
            <div className="more-options">
                <button className="additional-actions" onClick={() => {
                    onDeleteMessage(id)
                }}>
                    <Trash2 fontSize={7} color="white" />
                </button>
                {canBeChanged ?
                    <button className="additional-actions" onClick={() => { setChangeMessageState(true); }}>
                        <Pencil fontSize={7} color="white" />
                    </button>
                    :
                    null
                }
                <button className="additional-actions">
                    <Smile fontSize={7} color="white" />
                </button>
            </div>
            :
            <h1></h1>
        }
    </div>
}

export default MessageELement;