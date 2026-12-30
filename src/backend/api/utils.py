import asyncio
from fastapi import WebSocket
from ..db.database import groups_collection
from .deps import events_receivers, events

async def notify_status(username: str, status: bool):
    groups = groups_collection.find({"participants": username}, {"participants": 1})

    async for group in groups:

        for contact in group["participants"]:
            socket = events_receivers.get(contact)

            if socket and contact != username:
                try:
                    await socket.send_json({
                        "type": events[9],
                        "data": {
                            "username": username,
                            "status": status,
                            "group_id": str(group["_id"]),
                        },
                    })
                except Exception as e:
                    print(e)