import { useEffect, useRef, useState } from "react";
import { ChevronDown, Crown, User, UserMinus, Users, X } from "lucide-react";
import "./roomParticipants.css";

function ParticipantName({ name }) {
  return <bdi className="participant-name">{name}</bdi>;
}

function HostParticipants({ socket, roomId, username, users, count }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const cancelButton = useRef(null);
  const previousButton = useRef(null);
  const [target, setTarget] = useState(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const selected = target && users.find(user => user.userId === target.userId);

  function backToList(message = "") {
    setPending(false);
    setTarget(null);
    setNotice(message);
  }

  useEffect(() => {
    if (!dialog.current.open) return;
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
    if (!target) return;
    if (!selected) backToList(target.username + " is no longer in the room.");
    else if (selected.socketId !== target.socketId || selected.username !== target.username) {
      backToList("The participant changed. Please check the list again.");
    }
  }, [target, selected]);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      setPending(false);
      setNotice("Removal wasn’t confirmed. Check your connection and try again.");
    }, 8000);
    return () => clearTimeout(timer);
  }, [pending]);

  function removeParticipant() {
    if (pending || !selected || selected.socketId !== target.socketId) return;
    if (!socket.connected) return setNotice("Reconnecting. Try again when you’re back online.");
    setNotice("");
    setPending(true);
    socket.emit("kick_user", { roomId, targetUserId: target.userId });
  }

  return (
    <>
      <button type="button" className="room-people room-people-trigger" aria-haspopup="dialog"
        aria-label={"Manage participants, " + count + " in room"} title="Manage participants"
        onClick={() => dialog.current.showModal()}>
        <Users size={16} />
        <span className="room-people-label">Participants</span>
        <span className="room-people-count">{count}</span>
        <ChevronDown size={14} />
      </button>
      <dialog ref={dialog} className="participants-dialog" aria-labelledby="participants-title"
        onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}
        onCancel={e => {
          if (target && !pending) {
            e.preventDefault();
            backToList();
          }
        }}
        onClose={() => { previousButton.current = null; backToList(); }}>
        <div className="participants-panel">
          <div className="participants-heading">
            <h2 id="participants-title">
              {target ? "Remove participant?" : <>Participants <span className="room-people-count">{count}</span></>}
            </h2>
            <button type="button" className="participants-close" aria-label="Close participants"
              ref={closeButton} onClick={() => dialog.current.close()}><X size={19} /></button>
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
                <button type="button" className="participant-remove" aria-label={"Remove " + user.username}
                  onClick={e => {
                    previousButton.current = e.currentTarget;
                    setNotice("");
                    setTarget(user);
                  }}>
                  <UserMinus size={15} /> Remove
                </button>
              </li>
            ))}
          </ul>

          {!target && !notice && !users.length && <p className="participants-empty">You’re the only one here. Use Invite to bring friends in.</p>}
          {target && <div className="participants-confirm">
            <p>Remove <strong><ParticipantName name={target.username} /></strong> from this room?</p>
            <p>This ends their current session. They can rejoin with the invite in a new session.</p>
            <div>
              <button type="button" ref={cancelButton} disabled={pending} onClick={() => backToList()}>Cancel</button>
              <button type="button" className="participants-confirm-remove" disabled={pending || !selected}
                onClick={removeParticipant}>{pending ? "Removing…" : "Remove"}</button>
            </div>
          </div>}
          <p role="status" className="participants-notice">{notice}</p>
        </div>
      </dialog>
    </>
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
