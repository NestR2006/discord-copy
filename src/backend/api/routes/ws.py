from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from ..deps import security, config
from uuid import uuid4
from ..deps import security, notifications, messages_transport, notifications, rooms, events_receivers
from ...db.database import users_collection
from ..utils import notify_status

router = APIRouter(prefix="/websocket", tags=[])
        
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
            
        
@router.websocket("/event")
async def send_event(websocket: WebSocket):
    token = websocket.cookies.get(config.JWT_ACCESS_COOKIE_NAME)
    if not token:
        await websocket.close(code=1008)
        return
        
    payload = security._decode_token(token)
        
    user = await users_collection.find_one({"username": payload.sub})
    if not user:
        await websocket.close(code=1008)
        return
        
    await websocket.accept()
    events_receivers[user["username"]] = websocket
    await notify_status(username=user["username"], status=True)
        
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        del events_receivers[user["username"]]
        await notify_status(username=user["username"], status=False)
        
        