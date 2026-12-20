from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from ..deps import security, events, events_receivers
from ...db.database import users_collection, privateChats_collection
from ...schemas.messagesSchemas import Message, DeleteMessageSchema, ChangeMessageSchema
from uuid import uuid4

router = APIRouter(prefix="/chats", tags=["chats"])

@router.post("/create-chat")
async def create_chat(username: str, token= Depends(security.access_token_required)):
    founded_user = await users_collection.find_one({"username" : username})
    
    if not founded_user:
        raise HTTPException(status_code=402, detail="User was not found")
    
    participants = sorted([token.sub, founded_user["username"]])
    await privateChats_collection.insert_one({"participants" : participants,
                                              "messages" : []})

@router.get("/")
async def get_chats(token= Depends(security.access_token_required)):
    chats = await privateChats_collection.find( {"participants": token.sub} ).to_list(length=None)

    others = []
    for chat in chats:
        other = next((p for p in chat["participants"] if p != token.sub), None)
        if other:
            others.append(other)

    users = await users_collection.find(
        {"username": {"$in": others}},
        {"username": 1, "profilePicture": 1},
    ).to_list(length=None)
    users_names = {user["username"]: user for user in users}

    result = [
        {
            "username": name,
            "profilePictureLink": users_names.get(name, {}).get("profilePicture", ""),
        }
        for name in others
    ]

    return {"chats": result}

@router.post("/send-message")
async def send_message(message: Message, token = Depends(security.access_token_required)):
    receiverSocket = events_receivers.get(message.reciever)
    
    participants = sorted([token.sub, message.reciever])
    
    message_id = uuid4().time_mid
    
    usersChatHistory = await privateChats_collection.find_one({"participants" : participants})
    if not usersChatHistory:
        await privateChats_collection.insert_one(
            {"participants": participants, 
             "messages": [{"id" : message_id, "message": message.message, "from" : token.sub, "is_changed": 0}]})
        
        if receiverSocket:
            await receiverSocket.send_json({
                                "type" : events[3],
                                "data" : None,
                            })
        
    else:
        await privateChats_collection.update_one(
            {"participants": participants}, 
            {"$push": {"messages": 
                {"id" : message_id, "message": message.message, "from": token.sub, "is_changed": 0}}})
        
        if receiverSocket:
            await receiverSocket.send_json({
                                "type" : events[2],
                                "data": {
                                    "from" : token.sub,
                                    "when" : message.date,
                                    "message" : message.message,
                                    "id" : message_id,
                                }
                            })
    
    return {"status" : "sent", "ID" : message_id}

@router.delete("/delete-chat")
def delete_chat(token= Depends(security.access_token_required)):
    return {"status" : "ok"}

@router.get("/chat-history")
async def get_chat_history(second_participant : str, token= Depends(security.access_token_required)):
    sorted_participants = sorted([second_participant, token.sub])
    
    chat_history = await privateChats_collection.find_one({"participants" : sorted_participants})
    
    if not chat_history:
        return {"chatHistory" : []}
    
    clean_history_buf = chat_history["messages"]
    
    return {"chatHistory" : clean_history_buf}

@router.post("/change-message")
async def change_message(data: ChangeMessageSchema, token=Depends(security.access_token_required)):
    sorted_participants = sorted([data.co_owner, token.sub])

    await privateChats_collection.update_one(
        {"participants": sorted_participants, "messages.id": data.message_id},
        {"$set": {"messages.$.message": data.new_message, "messages.$.is_changed": 1}}
    )

    user_socket = events_receivers.get(data.co_owner)
    
    if(user_socket):
        await user_socket.send_json({
            "type": "MessageChanged",
            "data": {
                "messageID" : data.message_id,
                "new_message" : data.new_message,
                "from" : token.sub,
            }
        })
    
    return {"status": "ok"}

@router.delete("/delete-message")
async def delete_message(data : DeleteMessageSchema, token= Depends(security.access_token_required)):
    participant_list = sorted([data.co_owner, token.sub])
    
    await privateChats_collection.update_one({"participants" : participant_list},
                                      {"$pull" : {"messages" : {"id" : data.message_id}}})
    
    user_socket = events_receivers.get(data.co_owner)
    if user_socket:
        await user_socket.send_json({
                "type" : "MessageDeleted",
                "data" : {
                    "messageID" : data.message_id,
                    "from" : token.sub,
                }
        })
    return {"status" : "ok"}

