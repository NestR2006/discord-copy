from fastapi import APIRouter, Depends, Response, HTTPException, WebSocket
from backend.schemas import userInterfaces
from ..deps import security, config
from ...db.database import users_collection, contacts_collection

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me")
async def get_user_information(token= Depends(security.access_token_required)):
    user = await users_collection.find_one({"username" : token.sub})
    
    return {
        "username": user["username"],
        "profilePicture" : user["profilePicture"],
        }

@router.patch("/change-user-info")
def change_user_info(token= Depends(security.access_token_required)):
    return {"status" : "ok"}

@router.post("/me/avatar")
def set_avatar(token= Depends(security.access_token_required)):
    return {"status" : "ok"}

@router.get("/search-additional-info")
async def search_user(username : str, token= Depends(security.access_token_required)):
    searched_user = await users_collection.find_one({"username" : username})
    searched_user_friends = await contacts_collection.find_one({"username" : username})
    
    friends = searched_user_friends["friends"]
    
    areFriends = token.sub in friends
    
    result = {
        "registrationDate" : searched_user["registrationDate"],
        "bannerColor" : searched_user["bannerColor"],
        "profilePicture": searched_user["profilePicture"],
        "friendsState" : areFriends
    }
    
    return {"status" : "ok", "information" : result}

@router.get("/avatar")
async def get_users_profile_picture(username, token = Depends(security.access_token_required)):
    user_info = await users_collection.find_one({"username" : username});
    
    if user_info:
        return {"profilePicture" : user_info["profilePicture"]}