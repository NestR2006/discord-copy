from fastapi import APIRouter, Depends
from ..deps import security
from ...db.database import groups_collection
from bson import ObjectId
from ...schemas.groupSchemas import channelHistorySchema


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
            history = channel["chat_history"]
    
    return {"status" : "ok",
            "history" : history}