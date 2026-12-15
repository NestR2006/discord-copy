from fastapi import APIRouter, Response, HTTPException
from backend.schemas import userInterfaces
from ..deps import security, config
from ...db.database import users_collection, contacts_collection
import bcrypt
from datetime import datetime

router = APIRouter(prefix="/auth", tags="auth")


def get_hash_password(password: str):
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


@router.post("/registration")
async def register_user(form : userInterfaces.RegistrationForm, response: Response):
    if(await users_collection.find_one({"email" : form.email})):
        raise HTTPException(status_code=401, detail="user already exists")
    
    token = security.create_access_token(uid="username")
    
    today = datetime.today().strftime('%Y-%m-%d')
    
    user_data = form.model_dump()
    user_data["password"] = get_hash_password(user_data["password"])
    user_data["profilePicture"] = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_khOE4aOAg7xfEbWtTl-l6IzjaNvqe9iPJTZg5DJoQQ&s=10"
    user_data["registrationDate"] = today
    user_data["bannerColor"] = "black"
    
    await users_collection.insert_one(user_data)
    
    response.set_cookie(config.JWT_ACCESS_COOKIE_NAME, token)
    return {"status" : "ok"}

@router.post("/login")
async def login_user(form: userInterfaces.LoginForm, response: Response):
    user = await users_collection.find_one({"email": form.email})

    if not user or not verify_password(form.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = security.create_access_token(uid=user["username"])
    response.set_cookie(config.JWT_ACCESS_COOKIE_NAME, token)
    return {"status": "ok", "username" : user["username"]}