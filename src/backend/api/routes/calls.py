from fastapi import APIRouter, Depends, HTTPException
from ..deps import security, events_receivers
from ...schemas.callSchemas import OfferSchema, CandidateSchema, AnswerSchema, HangUpSchema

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


@router.post("")
async def send_call_invite(deps: OfferSchema, token=Depends(security.access_token_required)):
    delivered = await push(deps.receiver, {
        "type": "Offer",
        "data": {
            "sender": token.sub,
            "offer": deps.offer.model_dump(),
        },
    })
    if not delivered:
        raise HTTPException(status_code=409, detail="user_offline")
    return {"status": "ok"}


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
    await push(deps.receiver, {
        "type": "Candidate",
        "data": {
            "sender": token.sub,
            "candidate": deps.candidate.model_dump(),
        },
    })
    return {"status": "ok"}


@router.post("/hangup")
async def send_hangup(deps: HangUpSchema, token=Depends(security.access_token_required)):
    await push(deps.receiver, {
        "type": "CallCancelled",
        "data": {"sender": token.sub},
    })
    return {"status": "ok"}