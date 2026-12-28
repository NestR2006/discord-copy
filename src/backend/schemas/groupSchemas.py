from pydantic import BaseModel

class channelHistorySchema(BaseModel):
    group_id: str
    channel_id: str