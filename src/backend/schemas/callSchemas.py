from typing import Literal, Optional
from pydantic import BaseModel

class SessionDescription(BaseModel):
    type: Literal['offer', 'answer']
    sdp: str

class OfferSchema(BaseModel):
    receiver: str
    offer: SessionDescription

class AnswerSchema(BaseModel):
    receiver: str
    answer: SessionDescription

class IceCandidateSchema(BaseModel):
    candidate: str
    sdpMid: Optional[str] = None
    sdpMLineIndex: Optional[int] = None
    usernameFragment: Optional[str] = None

class CandidateSchema(BaseModel):
    receiver: str
    candidate: IceCandidateSchema