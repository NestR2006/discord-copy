from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import uuid
from collections import defaultdict

router = APIRouter(prefix="/call", tags=["/call"])

rooms: dict[str, dict[str, WebSocket]] = defaultdict(dict)

@router.websocket("/ws/{room}")
async def signaling(ws: WebSocket, room: str):
    await ws.accept()
    my_id = uuid.uuid4().hex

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