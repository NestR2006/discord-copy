import { Outlet } from "react-router-dom";
import GroupsListSidebar from "../../components/sidebars/GroupsListSidebar";
import AuthorizationWindow from "../../components/pages/AuthorizationWindow";
import IncomingCallWidget from "./privateChat-elements/IncomingCallWidget";
import { useCall } from "../../webrtc/callContext";
import { useCallActions } from "../../hooks/useCallActions";

interface LayoutProps {
  data: object;
  userIsLoggined: boolean;
  setAuthState: React.Dispatch<React.SetStateAction<boolean>>;
}

function Layout({ data, userIsLoggined, setAuthState }: LayoutProps) {
  const { call } = useCall();
  const { accept, decline } = useCallActions();
  return (
    <section id='main-body'>
      {(data || userIsLoggined) ? (
        <>
          <GroupsListSidebar />
          {call.status === "incoming" && call.peerName ? (
            <IncomingCallWidget
              callMembers={[{ username: call.peerName, profilePicture: "" }]}
              onAcceptClicked={accept}
              onDeclineClicked={decline} />
          ) : null}
          <Outlet />
        </>
      ) : (
        <AuthorizationWindow onSuccessfulAuthorization={() => setAuthState(true)} />
      )}
    </section>
  );
}

export default Layout;