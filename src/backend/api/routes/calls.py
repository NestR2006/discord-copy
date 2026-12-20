from fastapi import APIRouter, Depends
from ..deps import security, events_receivers, events
from uuid import uuid4
from ...schemas.callSchemas import OfferSchema, CandidateSchema

router = APIRouter(prefix="/call", tags=["calls"])

@router.post("/")
async def send_call_invite(deps: OfferSchema, token = Depends(security.access_token_required)):
    recieverSocket = events_receivers.get(deps.receiver)
    
    if(recieverSocket):
        await recieverSocket.send_json({
            deps.offer,
        })
    
    return {"status" : "ok"}

@router.post("/candidate")
async def send_candidate(deps: CandidateSchema, token = Depends(security.access_token_required)):
    receiverSocket = events_receivers.get(deps.receiver)
    
    if(receiverSocket):
        receiverSocket.send_json({
            deps.candidate,
        })