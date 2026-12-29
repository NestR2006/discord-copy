from pydantic import BaseModel

class channelHistorySchema(BaseModel):
    group_id: str
    channel_id: str
    
class channelMessageSchema(BaseModel):
    group_id: str
    channel_id: str
    message: str
    sender: str
    
class deleteChannelMessageSchema(BaseModel):
    group_id: str
    channel_id: str
    message_id: int


class changeChannelMessageSchema(BaseModel):
    group_id: str
    channel_id: str
    new_message: str
    message_id: int