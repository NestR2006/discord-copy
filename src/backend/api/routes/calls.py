import secrets

from fastapi import APIRouter, Depends, HTTPException
from ..deps import security, events_receivers, rooms
from ...schemas.callSchemas import MutedSchema, OfferSchema, CandidateSchema, AnswerSchema, HangUpSchema

router = APIRouter(prefix="/call", tags=["calls"])

async def push(receiver: str, payload: dict) -> bool:
    socket = events_receivers.get(receiver)
    if socket is None:
        return False
    try:
        await socket.send_json(payload)
    except Exception:
        return False
    return True

ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

def generate_room_code() -> str:
    while True:
        raw = "".join(secrets.choice(ALPHABET) for _ in range(8))
        code = f"{raw[:4]}-{raw[4:]}"
        if code not in rooms:
            return code

def create_room(sender: str, receiver: str) -> str:
    receiver_socket = events_receivers.get(receiver)
    sender_socket = events_receivers.get(sender)
    
    if(sender_socket and receiver_socket):
        call_room_code = generate_room_code()
        rooms[call_room_code][receiver] = receiver_socket
        rooms[call_room_code][sender] = sender_socket
        return call_room_code
    
    return ""

@router.post("")
async def send_call_invite(deps: OfferSchema, token=Depends(security.access_token_required)):
    call_room = create_room(token.sub, deps.receiver)
    
    delivered = await push(deps.receiver, {
        "type": "Offer",
        "data": {
            "sender": token.sub,
            "room_code" : call_room,
            "offer": deps.offer.model_dump(),
        },
    })
    if not delivered:
        raise HTTPException(status_code=409, detail="user_offline")

    return {"status": "ok", 
            "room_code": call_room}


@router.post("/answer")
async def send_answer(deps: AnswerSchema, token=Depends(security.access_token_required)):
    await push(deps.receiver, {
        "type": "Answer",
        "data": {
            "sender": token.sub,
            "answer": deps.answer.model_dump(),
        },
    })
    return {"status": "ok"}


@router.post("/candidate")
async def send_candidate(deps: CandidateSchema, token=Depends(security.access_token_required)):
    for receiver in rooms[deps.room_code]:
        if(receiver == token.sub):
            continue
        await push(receiver, {
                "type": "Candidate",
                "data": {
                    "sender": token.sub,
                    "candidate": deps.candidate.model_dump(),
                },
            })
    return {"status": "ok"}


@router.post("/hangup")
async def send_hangup(deps: HangUpSchema, token=Depends(security.access_token_required)):
    for receiver in rooms[deps.room_code]:
        await push(receiver, {
                "type": "CallCancelled",
                "data": {"sender": token.sub},
            })
    return {"status": "ok"}

@router.post("/muted")
async def user_muted(deps : MutedSchema, token=Depends(security.access_token_required)):
    
    for receiver in rooms[deps.room_code]:
        if receiver == token.sub:
            continue
        await push(receiver, {
            "type": "Muted",
            "data": {
                "username" : deps.muted_username,
                "state" : deps.mute_state,
            }
        })
    
    return {"status" : "ok"}