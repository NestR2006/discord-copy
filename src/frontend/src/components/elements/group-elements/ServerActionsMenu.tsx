import { useEffect, useRef, useState } from "react";
import {
    Bell, CalendarPlus, EyeOff, Flag, Gem, LogOut, Pencil, Settings, Shapes, Shield, UserPlus, type LucideIcon
} from "lucide-react";

export type ServerAction =
    | "boost" | "invite" | "settings" | "createEvent" | "appDirectory"
    | "notifications" | "privacy" | "editProfile" | "report" | "leave";

interface MenuItem {
    action: ServerAction;
    label: string;
    icon: LucideIcon;
    danger?: boolean;
}

const menuSections: MenuItem[][] = [
    [{ action: "boost", label: "Server Boost", icon: Gem }],
    [
        { action: "invite", label: "Invite to Server", icon: UserPlus },
        { action: "settings", label: "Server Settings", icon: Settings },
        { action: "createEvent", label: "Create Event", icon: CalendarPlus },
        { action: "appDirectory", label: "App Directory", icon: Shapes },
    ],
    [
        { action: "notifications", label: "Notification Settings", icon: Bell },
        { action: "privacy", label: "Privacy Settings", icon: Shield },
    ],
    [{ action: "editProfile", label: "Edit Server Profile", icon: Pencil }],
    [
        { action: "report", label: "Report Server", icon: Flag },
        { action: "leave", label: "Leave Server", icon: LogOut, danger: true },
    ],
];

interface ServerActionsMenuProps {
    onAction?: (action: ServerAction) => void;
}

const ServerActionsMenu = ({ onAction }: ServerActionsMenuProps) => {
    const [isOpen, setIsOpen] = useState(true);
    const [hideMuted, setHideMuted] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    return (
        isOpen ? <div className="server-actions"
            ref={containerRef}
            onMouseLeave={() => setIsOpen(false)}>
            <div className="server-actions-menu">
                {menuSections.map((section, index) => (
                    <div className="server-actions-menu-section" key={index}>
                        {section.map(({ action, label, icon: Icon, danger }) => (
                            <button type="button" key={action}
                                className={"server-actions-menu-item" + (danger ? " danger" : "")}
                                onClick={() => {
                                    setIsOpen(false);
                                    onAction?.(action);
                                }}>
                                <Icon />
                                <span>{label}</span>
                            </button>
                        ))}

                        {section[0].action === "editProfile" && (
                            <label className="server-actions-menu-item">
                                <EyeOff />
                                <span>Hide Muted Channels</span>
                                <input type="checkbox" checked={hideMuted}
                                    onChange={(event) => setHideMuted(event.target.checked)} />
                            </label>
                        )}
                    </div>
                ))}
            </div>
        </div> : undefined
    );
};

export default ServerActionsMenu;