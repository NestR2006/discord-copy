from fastapi import APIRouter, Depends
from ..deps import security
from ...db.database import groups_collection

router = APIRouter(prefix="/groups", tags=["groups"])

@router.get("/")
async def get_groups(token = Depends(security.access_token_required)):
    groups = groups_collection.find({"participants" : token["sub"]})
    
    for group in groups:
        group["_id"] = ""
    
    return {"stutus" : "ok", 
            "groups" : groups}

@router.get("/chanels")
async def get_group_chanels(group_id: str, token = Depends(security.access_token_required)):
    group = await groups_collection.find_one({"id" : group_id})
    chanels = []
    
    for chat in group["chats"]:
        chanels.append(chat["chat_name"])
    
    print(chanels)
    
    return {"status" : "ok", 
            "chanels" : chanels}