from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from ..deps import security, events_receivers, events
from ...db.database import groups_collection, users_collection
from bson import ObjectId
from ...schemas.groupSchemas import changeChannelMessageSchema, channelHistorySchema, channelMessageSchema, deleteChannelMessageSchema

router = APIRouter(prefix="/groups", tags=["groups"])

@router.get("/")
async def get_groups(token = Depends(security.access_token_required)):
    groups = groups_collection.find({
        "participants": token.sub
    })

    result = []

    async for group in groups:
        result.append({
            "id": str(group["_id"]),
            "image": group.get("group_image")
        })

    return {
        "status": "ok",
        "groups": result
    }

@router.get("/channels")
async def get_group_channels(group_id: str, token = Depends(security.access_token_required)):
    group = await groups_collection.find_one({"_id" : ObjectId(group_id)})
    channels = []
    
    for channel in group["channels"]:
        channels.append(channel["channel_name"])
    
    return {"status" : "ok", 
            "channels" : channels,
            "group_name" : group["group_name"]}
    
@router.post("/channel-history")
async def get_channel_history(deps: channelHistorySchema, token=Depends(security.access_token_required)):
    group = await groups_collection.find_one({"_id" : ObjectId(deps.group_id)})
    
    history = []
    
    for channel in group["channels"]:
        if channel["channel_name"] == deps.channel_id:
            history = channel["channel_history"]
    
    return {"status" : "ok",
            "history" : history}
    
@router.post("/send-message")
async def send_message_to_channel(deps : channelMessageSchema, token = Depends(security.access_token_required)):    
    message_id = uuid4().time_mid
    
    await groups_collection.update_one(
        {
            "_id": ObjectId(deps.group_id),
            "channels.channel_name": deps.channel_id
        },
        {
            "$push": {
                "channels.$.channel_history": {
                    "id": message_id,
                    "message": deps.message,
                    "from": deps.sender,
                    "is_changed": False
                }
            }
        }
    )
    
    group = await groups_collection.find_one({"_id" : ObjectId(deps.group_id)})
    
    for user in group["participants"]:
        if(user == deps.sender):
            continue
        
        socket = events_receivers.get(user)
        
        if(socket):
            await socket.send_json({
                "type" : events[6],
                "data": {
                    "from" : deps.sender,
                    "when" : "14:88",
                    "message" : deps.message,
                    "id" : message_id,
                    "group_id" : deps.group_id,
                    "channel_id" : deps.channel_id,
                }
            })
    
    return {"status" : "ok",
            "message_id" : message_id}
    
@router.post("/delete-message")
async def delete_channel_message(deps : deleteChannelMessageSchema, token = Depends(security.access_token_required)):
    groups_collection.update_one(
        {
            "_id": ObjectId(deps.group_id),
            "channels.channel_history.id" : deps.message_id
        },
        {"$pull" : {
            "channels.$[].channel_history" : {
                "id" : deps.message_id,
            }
        }}
    )
    
    group = await groups_collection.find_one({"_id" : ObjectId(deps.group_id)})
    
    for user in group["participants"]:
        if user == token.sub:
            continue
        
        socket = events_receivers.get(user)
        
        if(socket):
            await socket.send_json({
                "type" : events[7],
                "data" : {
                    "id": deps.message_id,
                    "group_id": deps.group_id,
                    "channel_id": deps.channel_id,
                }
            })
    
    return {"status" : "ok"}

@router.post("/change-message")
async def change_channel_message(deps : changeChannelMessageSchema, token = Depends(security.access_token_required)):
    await groups_collection.update_one(
        {
            "_id": ObjectId(deps.group_id),
            "channels.channel_history.id": deps.message_id
        },
        {
            "$set": {
                "channels.$.channel_history.$[message].is_changed": 1,
                "channels.$.channel_history.$[message].message": deps.new_message
            }
        },
        array_filters=[
            {"message.id": deps.message_id}
        ]
    )
    
    group = await groups_collection.find_one({"_id" : ObjectId(deps.group_id)})
        
    for user in group["participants"]:
        if user == token.sub:
            continue
            
        socket = events_receivers.get(user)
            
        if(socket):
            await socket.send_json({
                "type" : events[8],
                "data" : {
                    "message_id": deps.message_id,
                    "group_id": deps.group_id,
                    "channel_id": deps.channel_id,
                    "new_message": deps.new_message
                }
            })
    
    return {"status" : "ok"}

@router.post("/channel-members")
async def get_active_users(group_id: str, token = Depends(security.access_token_required)):
    group = await groups_collection.find_one({"_id" : ObjectId(group_id), "participants" : token.sub})
    group_members = []
    
    if not group:
        raise HTTPException(status_code=404, detail="Group doesn't exists")
    
    for user in group["participants"]:
        socket = events_receivers.get(user)
        user_info = await users_collection.find_one({"username" : user})
        
        if socket or user == token.sub:
            group_members.append({
                "username" : user,
                "profile_picture" : user_info["profilePicture"],
                "online": True,
            })
        else:
            group_members.append({
                "username" : user,
                "profile_picture" : user_info["profilePicture"],
                "online": False,
            })
    
    return {"status" : "ok",
            "group_members" : group_members}