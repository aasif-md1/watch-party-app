import { useRef, useState } from "react";
import { Link2, Share2, Copy, UserPlus, X } from "lucide-react";
import { inviteLink } from "../roomInvite";
import "./roomInvite.css";

export function InviteActions({ roomId }) {
  const [notice, setNotice] = useState("");
  const link = inviteLink(roomId);
  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(label + " copied");
    } catch {
      setNotice("Select and copy manually.");
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: "Join my WatchParty room", url: link });
    } catch (error) {
      if (error.name !== "AbortError") copy(link, "Invite link");
    }
  };
  return (
    <div className="invite-options">
      <div className="invite-buttons">
        <button type="button" onClick={() => copy(link, "Invite link")}><Link2 size={17} />Copy invite link</button>
        <button type="button" onClick={() => copy(roomId, "Room ID")}><Copy size={15} />Copy ID</button>
        {navigator.share && <button type="button" aria-label="Share invitation" onClick={share}><Share2 size={17} /></button>}
      </div>
      <div role="status">{notice}</div>
      {notice.includes("manually") && <input aria-label="Invite link" readOnly value={link} onFocus={e => e.target.select()} />}
    </div>
  );
}

export default function RoomInvite({ roomId }) {
  const dialog = useRef(null);
  return (
    <>
      <button className="room-invite" type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        <UserPlus size={16} />Invite
      </button>
      <dialog ref={dialog} className="room-invite-dialog" aria-label="Invite friends">
        <div>
          <h2>Invite friends</h2>
          <button aria-label="Close invitation" onClick={() => dialog.current.close()}><X size={19} /></button>
        </div>
        <p>Send the link or share this room ID.</p>
        <code>{roomId}</code>
        <InviteActions roomId={roomId} />
      </dialog>
    </>
  );
}
