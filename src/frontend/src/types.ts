export interface ChatElementProps {
    image: string,
    className: string,
    onCLick: (ChatID: number) => void,
    id: number,
}

export interface PrivateMessageElementProps {
    id: number;
    username: string;
    profilePicture: string;
    onChatSelected: (chatID: number) => void;
    isActive: boolean;
}

export interface ChatProps {
    id: number;
    username: string;   
    profilePicture: string;
}

export interface MessageStructure {
    from: string,
    message: string
}

export interface SendMessageStructure {
    recieverUsername: string,
    senderUsername: string,
    message: string,
}

export interface RegistrationFormBody{
    username: string
    email: string
    password: string
}

export interface FriendInterface {
    username: string,
    profilePicture: string,
}

export interface FriendsListInterface{
    friends: FriendInterface[]
}

export interface requestData {
    profilePicture: string;
    username: string;
}

export interface FriendRequestProps {
    requestSenderData: requestData
    onAccept: (senderUsername: string) => void;
    onDecline: (senderUsername: string) => void;
}

export interface Message {
  from: string;
  message: string;
  id: number;
  is_changed: number;
};

export interface PrivateChatProps{
    username: string,
    profilePictureLink: string,
}

export interface ChatHistoryResponse {
    chatHistory: Message[];
}

export type SignalMessage =
  | { type: 'offer'; sdp: RTCSessionDescriptionInit }
  | { type: 'answer'; sdp: RTCSessionDescriptionInit }
  | { type: 'candidate'; candidate: RTCIceCandidateInit }
  | { type: 'hangup' };

export interface callingStateInfoProps {
  callMembers: string[],
  callingState: true | false,
  offer: null,
}

export interface callMemberProps {
    username: string;
    profilePicture: string;
}

export interface GroupProps {
    id: number;
    image: string;
}

export interface receivedMessageProps {
    from: string,
    when: string,
    message: string,
    id: string,
    group_id: string,
    channel_id: string,
}

export interface deleteChannelMessageProps {
    id: number,
    group_id: string,
    channel_id: string,
}

export interface changeChannelMessageProps{
    group_id: string,
    channel_id: string,
    new_message: string,
    message_id: number,
}

export interface notifyStatusProps{
    username : string,
    status : boolean,
    group_id: string,
}

export interface Member {
    username: string;
    profile_picture: string;
    online: boolean;
}