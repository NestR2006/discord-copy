import "./App.css"

import { useState, useEffect, useMemo } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { usePrivateChatsList } from "./hooks/usePrivateChatsList";
import { useMessageHandler } from "./hooks/useMessageHandlers";
import { useFriendRequests } from "./hooks/useFriendRequests";
import { useGroupsActions } from "./hooks/useGroupsActions";

import Layout from './components/elements/Layout';
import PrivateMessagesPage from './components/pages/PrivateMessagesPage';
import PrivateChatWindow from './components/pages/PrivateChatWindow';
import FriendsPage from "./components/pages/FriendsPage";
import AddFriendPage from "./components/pages/AddFriendPage";
import FriendsList from "./components/elements/friend-elements/FriendsList";
import FriendsRequests from "./components/pages/FriendsRequests";
import UserMiniprofile from "./components/elements/UserMiniprofile";
// import GroupWindow from "./components/pages/GroupWindow";
import GroupPage from "./components/pages/GroupPage";

import { handleCandidate } from "./webrtc/candidateHandler";
import { handleAnswer } from "./webrtc/answerHandler";
import { closePeer, setStateListener } from "./webrtc/peer";
import { CallContext, idleCall, type CallState } from "./webrtc/callContext";
import ChannelWindow from "./components/pages/ChannelWindow";

function App() {
  const [userIsLoggined, setAuthState] = useState(false);

  const { privateChats, sendedMessageHandler, chatsListMutation } = usePrivateChatsList()
  const { changeMessageHandler, addNewMessageHandler, deleteMessageHandler } = useMessageHandler()
  const { friendsRequests, acceptFriendRequestHandler, declineFriendRequestHandler, addRequest } = useFriendRequests()
  const { receiveMessageHandler, onUserMessageDeletedHandler, onUserMessageChangedHandler, onNotifyStatus } = useGroupsActions()

  const [mutedUsers, setMutedUsers] = useState<string[]>([]);
  const [call, setCall,] = useState<CallState>(idleCall);
  const callValue = useMemo(
    () => ({ call, setCall, mutedUsers, setMutedUsers }),
    [call, mutedUsers]
  );

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [miniprofileShowingStateAndInfo, setShowingState] = useState({
    state: false,
    username: ""
  });

  const { data } = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await fetch("/users/me", { credentials: "include" });
      if (response.ok) {
        setAuthState(true);
        return await response.json();
      }
    }
  });

  useEffect(() => {
    setStateListener((s) => {
      if (s === "connected") setCall((c) => ({ ...c, status: "connected" }));
      if (s === "failed") {
        closePeer();
        setCall(idleCall);
      }
    });
    return () => setStateListener(null);
  }, []);

  useEffect(() => {
    if (!userIsLoggined) return;

    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsHost = window.location.hostname;
    const wsPort = "8000";

    const serverSideEvent = new WebSocket(`${wsProtocol}//${wsHost}:${wsPort}/websocket/event`);
    serverSideEvent.onmessage = async (e) => {
      const eventInfo = JSON.parse(e.data);
      const messageInfo = eventInfo.data ? eventInfo.data : undefined;
      switch (eventInfo.type) {
        case "MessageChanged":
          changeMessageHandler(messageInfo.messageID, messageInfo.from, messageInfo.new_message);
          break;
        case "MessageDeleted":
          deleteMessageHandler(messageInfo.messageID, messageInfo.from);
          break;
        case "NewMessage":
          addNewMessageHandler(messageInfo.from, messageInfo.message, messageInfo.id);
          break;
        case "NewChat":
          chatsListMutation.mutate();
          break;
        case "FriendRequest":
          addRequest((prev) => {
            return [...prev, eventInfo.data]
          });
          break;
        case "Offer":
          setCall((c) =>
            c.status === "idle"
              ? {
                status: "incoming",
                peerName: messageInfo.sender,
                incoming: {
                  sender: messageInfo.sender,
                  offer: messageInfo.offer,
                  room_code: messageInfo.room_code
                },
              }
              : c
          );
          navigate(`/contacts/${messageInfo.sender}`);
          break;
        case "Answer":
          await handleAnswer(messageInfo.answer);
          break;
        case "Candidate":
          await handleCandidate(messageInfo.candidate);
          break;
        case "Muted":
          if (messageInfo.state) {
            setMutedUsers((prev) => [...prev, messageInfo.username])
          }
          else {
            setMutedUsers((prev) => prev.filter((member) => member !== messageInfo.username));
          }
          break;
        case "CallCancelled":
        case "CallRejected":
          closePeer();
          setCall(idleCall);
          break;

        case "NewChannelMessage":
          receiveMessageHandler(messageInfo);
          break;
        case "ChannelMessageChanged":
          onUserMessageChangedHandler(messageInfo);
          break;
        case "ChannelMessageDeleted":
          onUserMessageDeletedHandler(messageInfo);
          break;
        case "NotifyStatus":
          onNotifyStatus(messageInfo);
          break;
      }
    };

    chatsListMutation.mutate();

    return () => serverSideEvent.close();
  }, [userIsLoggined])

  const showUserMiniprofileHandler = (username: string) => {
    setShowingState({
      state: true,
      username: username
    });
  }

  return (
    <section id="App">
      {miniprofileShowingStateAndInfo.state ?
        <UserMiniprofile
          username={miniprofileShowingStateAndInfo.username}
          onClose={() => {
            setShowingState({
              state: false,
              username: ""
            });
          }} /> :
        null
      }
      <CallContext.Provider value={callValue}>
        <Routes>
          <Route path='/'
            element={
              <Layout
                data={data}
                userIsLoggined={userIsLoggined}
                setAuthState={() => {
                  setAuthState(true);
                  queryClient.refetchQueries({ queryKey: ["user"] });
                }} />}>
            <Route path='/group-chats/group/:groupID' element={<GroupPage />}>
              <Route path=":channelID" element={<ChannelWindow senderUsername={data?.username} />} />
            </Route>
            <Route path='/contacts' element={<PrivateMessagesPage privateChats={privateChats} />} >
              <Route path="" element={<h1 className="start-label">Here is gonna start your history</h1>} />
              <Route path=':receiverParamUsername' element={<PrivateChatWindow
                username={data?.username}
                profilePictureLink={data?.profilePicture}
                onShowUserMiniprofile={showUserMiniprofileHandler}
                onMessageSended={sendedMessageHandler} />} />
              <Route path="friends" element={<FriendsPage friendsRequestsAvailable={friendsRequests.length != 0} />}>
                <Route index element={<FriendsList />} />
                <Route path="add-friend" element={<AddFriendPage />} />
                <Route path="friends-requests" element={<FriendsRequests requests={friendsRequests} onAccept={acceptFriendRequestHandler} onDecline={declineFriendRequestHandler} />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </CallContext.Provider>
    </section>
  );
}

export default App;