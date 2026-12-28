
interface GroupChatsList {
    chanels: string[];
    groupName: string;
}

const GroupChanelsSidebar = ({ chanels, groupName }: GroupChatsList) => {
    return <div className="group-chanels-sidebar">
        <div className="header">
            <h4>{groupName}</h4>
        </div>
        <div className="chanels-list">
            {(chanels ?? []).map((chanel) => {
                return <div className="chanel-element">
                    <p>{chanel}</p>
                </div>
            })}
        </div>
    </div>
}

export default GroupChanelsSidebar;