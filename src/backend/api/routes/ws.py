from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from ..deps import security, config, messages_transport
from uuid import uuid4
from ..deps import security, notifications, messages_transport, notifications, rooms
from ...db.database import users_collection

router = APIRouter(prefix="/websocket", tags=[])

events = ["MessageChanged", "MessageDeleted", "NewMessage", "NewChat", "FriendRequest"]

@router.websocket("/transport-message")
async def transport_message(websocket: WebSocket):
    raw_token = websocket.cookies.get(config.JWT_ACCESS_COOKIE_NAME)
    
    if not raw_token:
        await websocket.close(code=4401)
        return
    
    token = security._decode_token(raw_token)
    
    await websocket.accept()
    messages_transport[token.sub] = websocket
    
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        messages_transport.pop(token.sub, None)
        


@router.websocket("/ws/{room}")
async def signaling(ws: WebSocket, room: str):
    await ws.accept()
    my_id = uuid4().hex

    existing = list(rooms[room].keys())
    rooms[room][my_id] = ws
    await ws.send_json({"type": "peers", "id": my_id, "peers": existing})

    try:
        while True:
            msg = await ws.receive_json()
            target = rooms[room].get(msg.get("to"))
            if target:
                await target.send_json(
                    {"type": "signal", "from": my_id, "data": msg["data"]}
                )
    except WebSocketDisconnect:
        pass
    finally:
        rooms[room].pop(my_id, None)
        for other in list(rooms[room].values()):
            try:
                await other.send_json({"type": "peer-left", "id": my_id})
            except Exception:
                pass
        if not rooms[room]:
            rooms.pop(room, None)
            

@router.websocket("/contacts-notification")
async def send_notification(websocket: WebSocket):
    token = websocket.cookies.get(config.JWT_ACCESS_COOKIE_NAME)
    if not token:
        await websocket.close(code=1008)
        return
    
    payload = security._decode_token(token)
    
    user = await users_collection.find_one({"username": payload.sub})
    if not user:
        await websocket.close(code=401)
        return
    
    await websocket.accept()
    notifications[user["username"]] = websocket
    
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        del notifications[user["username"]]
        
@router.websocket("/event")
async def send_event(websocket: WebSocket):
    token = websocket.cookies.get(config.JWT_ACCESS_COOKIE_NAME)
    if not token:
        await websocket.close(code=1008)
        return
        
    payload = security._decode_token(token)
        
    user = await users_collection.find_one({"username": payload.sub})
    if not user:
        await websocket.close(code=401)
        return
        
    await websocket.accept()
    notifications[user["username"]] = websocket
        
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        del notifications[user["username"]]