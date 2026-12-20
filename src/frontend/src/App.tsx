import "./App.css"

import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { usePrivateChatsList } from "./hooks/usePrivateChatsList";
import { useMessageHandler } from "./hooks/useMessageHandlers";
import { useFriendRequests } from "./hooks/useFriendRequests";

import Layout from './components/elements/Layout';
import PrivateMessagesPage from './components/pages/PrivateMessagesPage';
import PrivateChatWindow from './components/pages/PrivateChatWindow';
import FriendsPage from "./components/pages/FriendsPage";
import AddFriendPage from "./components/pages/AddFriendPage";
import FriendsList from "./components/elements/FriendsList";
import FriendsRequests from "./components/pages/FriendsRequests";
import UserMiniprofile from "./components/elements/UserMiniprofile";

function App() {
  const [userIsLoggined, setAuthState] = useState(false);

  const { privateChats, sendedMessageHandler, chatsListMutation } = usePrivateChatsList()
  const { changeMessageHandler, addNewMessageHandler, deleteMessageHandler } = useMessageHandler()
  const { friendsRequests, acceptFriendRequestHandler, declineFriendRequestHandler, addRequest } = useFriendRequests()
  const [incomingCallState, setIncomingCallState] = useState(false);

  const navigate = useNavigate()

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
    if (!userIsLoggined) return;

    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsHost = window.location.hostname;
    const wsPort = "8000";

    const serverSideEvent = new WebSocket(`${wsProtocol}//${wsHost}:${wsPort}/websocket/event`);
    serverSideEvent.onmessage = (e) => {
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
        case "IncomingCall":
          const callerUsername = messageInfo.username;
          setIncomingCallState(true);
          navigate(`/contacts/${callerUsername}`)
          break;
      }
    };

    chatsListMutation.mutate();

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
      <Routes>
        <Route path='/' element={<Layout data={data} userIsLoggined={userIsLoggined} setAuthState={() => {
          setAuthState(true);
        }} />}>
          <Route path='/group-chats/group:groupId' element={null} />
          <Route path='/contacts' element={<PrivateMessagesPage privateChats={privateChats} />} >
            <Route path="" element={<h1 className="start-label">Here is gonna start your history</h1>} />
            <Route path=':receiverParamUsername' element={<PrivateChatWindow
              username={data?.username}
              profilePictureLink={data?.profilePicture}
              onShowUserMiniprofile={showUserMiniprofileHandler}
              onMessageSended={sendedMessageHandler}
              someoneCalls={incomingCallState} />} />
            <Route path="friends" element={<FriendsPage friendsRequestsAvailable={friendsRequests.length != 0} />}>
              <Route index element={<FriendsList />} />
              <Route path="add-friend" element={<AddFriendPage />} />
              <Route path="friends-requests" element={<FriendsRequests requests={friendsRequests} onAccept={acceptFriendRequestHandler} onDecline={declineFriendRequestHandler} />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </section>
  );
}

export default App;