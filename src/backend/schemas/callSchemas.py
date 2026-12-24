from typing import Literal, Optional
from pydantic import BaseModel


class SessionDescription(BaseModel):
    type: Literal["offer", "answer"]
    sdp: str


class IceCandidate(BaseModel):
    candidate: str
    sdpMid: Optional[str] = None
    sdpMLineIndex: Optional[int] = None
    usernameFragment: Optional[str] = None


class OfferSchema(BaseModel):
    receiver: str
    offer: SessionDescription


class AnswerSchema(BaseModel):
    receiver: str
    answer: SessionDescription


class CandidateSchema(BaseModel):
    room_code: str
    candidate: IceCandidate


class HangUpSchema(BaseModel):
    room_code: str
    
class MutedSchema(BaseModel):
    muted_username: str
    room_code: str
    mute_state: bool