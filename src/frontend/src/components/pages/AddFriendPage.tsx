import { useRef, useState } from "react";
import "../../styles/addFriendPage.css"
import { useQueryClient } from "@tanstack/react-query";

const AddFriendPage = () => {
    const userNameRef = useRef<HTMLInputElement>(null);
    const queryClient = useQueryClient();

    const [requestStatus, setStatus] = useState(false)

    const addFriendHandler = async () => {
        const dataBlock = {
            username: userNameRef.current?.value
        }

        const response = await fetch("/contacts/add-contacts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dataBlock),
            credentials: "include",
        })

        if (response.ok) {
            queryClient.invalidateQueries({ queryKey: ["friends"] });
            setStatus(true);
        }
    }

    return <div className="add-friend-page">
        <h2 className="title">Добавить в друзья</h2>
        <h4 className="sub-title">Вы можете добавить друзей по имени пользователя</h4>
        <div className="input-field">
            <input type="text" placeholder="Введите имя пользователя" maxLength={36} ref={userNameRef} />
            <button className="search-button" onClick={addFriendHandler}>Отправить запрос дружбы</button>
        </div>
        {requestStatus ? (
            <p className="request-status">Ваш запрос был отправлен</p>
        ) : null}
    </div>
}

export default AddFriendPage;