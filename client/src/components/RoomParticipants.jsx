import { useEffect, useRef, useState } from "react";
import { Ban, ChevronDown, Crown, User, UserMinus, Users, X } from "lucide-react";
import "./roomParticipants.css";

function ParticipantName({ name }) {
  return <bdi className="participant-name">{name}</bdi>;
}

function HostParticipants(props) {
  const { count } = props;
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = event => {
      if (!anchor.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss, true);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div className="participants-anchor" ref={anchor}>
      <button type="button" className="room-people room-people-trigger" aria-haspopup="dialog"
        aria-label={"Manage participants, " + count + " in room"} title="Manage participants"
        ref={trigger} aria-expanded={open} aria-controls={open ? "participants-panel" : undefined}
        onClick={() => setOpen(!open)}>
        <Users size={16} />
        <span className="room-people-label">Participants</span>
        <span className="room-people-count">{count}</span>
        <ChevronDown size={14} />
      </button>
      {open && <ParticipantsPanel {...props} close={close} />}
    </div>
  );
}

function ParticipantsPanel({ socket, roomId, username, users, count, close }) {
  const closeButton = useRef(null);
  const cancelButton = useRef(null);
  const previousButton = useRef(null);
  const [target, setTarget] = useState(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const selected = target && users.find(user => user.userId === target.userId);
  const block = target?.action === "block";

  function backToList(message = "") {
    setPending(false);
    setTarget(null);
    setNotice(message);
  }

  useEffect(() => {
    if (target) {
      cancelButton.current?.focus();
    } else {
      const previous = previousButton.current;
      (previous?.isConnected ? previous : closeButton.current)?.focus();
    }
  }, [target]);

  // The server's participant list is authoritative, including when someone
  // leaves on their own or reconnects while the confirmation is open.
  useEffect(() => {
    if (!target || pending) return;
    if (!selected) backToList(target.username + " is no longer in the room.");
    else if (selected.socketId !== target.socketId || selected.username !== target.username) {
      backToList("The participant changed. Please check the list again.");
    }
  }, [target, selected, pending]);

  function confirm(event, user, action) {
    previousButton.current = event.currentTarget;
    setNotice("");
    setTarget({ ...user, action });
  }

  async function moderate() {
    if (pending || !selected || selected.socketId !== target.socketId) return;
    if (!socket.connected) return setNotice("Reconnecting. Try again when you’re back online.");
    setNotice("");
    setPending(true);
    try {
      const result = await socket.timeout(8000).emitWithAck(block ? "block_user" : "kick_user", {
        roomId, targetUserId: target.userId, targetSocketId: target.socketId,
      });
      if (!result?.ok) return backToList("Couldn’t complete that action. Check the list again.");
      backToList(target.username + (block ? " is blocked for 15 minutes." : " was removed."));
    } catch {
      backToList("No confirmation received. Check your connection and the participant list.");
    }
  }

  return (
    <div className="participants-panel" id="participants-panel" role="dialog" aria-labelledby="participants-title"
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        if (target && !pending) backToList();
        else close();
      }}>
      <div className="participants-heading">
        <h2 id="participants-title">
          {target ? (block ? "Block for 15 minutes?" : "Remove participant?") :
            <>Participants <span className="room-people-count">{count}</span></>}
        </h2>
        <button type="button" className="participants-close" aria-label="Close participants"
          ref={closeButton} onClick={close}><X size={18} /></button>
      </div>

      <ul className="participants-list" hidden={!!target}>
        <li>
          <span className="participant-avatar own"><Crown size={17} /></span>
          <ParticipantName name={username} />
          <span className="participant-host">You · Host</span>
        </li>
        {users.map(user => (
          <li key={user.userId}>
            <span className="participant-avatar" aria-hidden="true">{Array.from(user.username)[0].toUpperCase()}</span>
            <ParticipantName name={user.username} />
            <div className="participant-actions">
              <button type="button" aria-label={"Remove " + user.username} onClick={e => confirm(e, user, "remove")}>
                <UserMinus size={14} /> Remove
              </button>
              <button type="button" className="participant-block" aria-label={"Block " + user.username + " for 15 minutes"}
                onClick={e => confirm(e, user, "block")}>
                <Ban size={14} /> Block
              </button>
            </div>
          </li>
        ))}
      </ul>

      {!target && !notice && !users.length && <p className="participants-empty">Use Invite to bring friends into this room.</p>}
      {target && <div className="participants-confirm">
        <p><strong><ParticipantName name={target.username} /></strong> will leave this room immediately.</p>
        <p>{block ? "They can rejoin after 15 minutes. New guests on the same network may also have to wait."
          : "They can rejoin with the invite in a new session."}</p>
        <div>
          <button type="button" ref={cancelButton} disabled={pending} onClick={() => backToList()}>Cancel</button>
          <button type="button" className="participants-confirm-remove" disabled={pending || !selected}
            onClick={moderate}>{block ? (pending ? "Blocking…" : "Block for 15 min") : (pending ? "Removing…" : "Remove")}</button>
        </div>
      </div>}
      <p role="status" className="participants-notice">{notice}</p>
    </div>
  );
}

export default function RoomParticipants({ socket, roomId, userId, hostId, username, users, count }) {
  const isHost = userId && userId === hostId;
  return (
    <>
      {isHost ? (
        <HostParticipants socket={socket} roomId={roomId} username={username} count={count}
          users={users.filter(user => user.userId !== hostId && !user.isHost)} />
      ) : (
        <span className="room-people" title="Participants in this room">
          <Users size={15} /> {count}
        </span>
      )}
      <span className="room-nickname">
        {isHost ? <Crown size={15} /> : <User size={15} />}
        <ParticipantName name={username} />
        {isHost && <span className="participant-host">Host</span>}
      </span>
    </>
  );
}
