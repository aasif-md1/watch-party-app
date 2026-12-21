const { randomBytes } = require("node:crypto");
const { memberId, validRoomId, nickname, clientAddress, limiter,
  moderationKeys, blockParticipant, blockedUntil } = require("./roomAccess");
const allowCreate = limiter(12, 60000);
const allowLookup = limiter(90, 60000);
const allowJoin = limiter(90, 60000);
const allowRelay = limiter(40, 60000);
const allowGuestGrant = limiter(30, 10 * 60000);
const allowGlobalGrant = limiter(100, 60000);
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();
require("dotenv").config({ path: require("node:path").join(__dirname, ".env.local") });
const turn = require("./turn");
const getTurnServers = turn.createTurnService(process.env);

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception in Server:", err);
});
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection in Server:", reason);
});

const app = express();
app.use(cors());

app.get("/", (req, res) => {
  res.send("Watch Party Server is running!");
});

const server = http.createServer(app);
const production = process.env.RENDER === "true" || process.env.NODE_ENV === "production";
const allowedOrigins = [
  "https://watchparty.website",
  "https://www.watchparty.website",
  ...(process.env.CLIENT_ORIGINS || "").split(",").map(value => value.trim()).filter(Boolean),
];

const io = new Server(server, {
  // Socket.IO's CORS option covers polling. Check WebSocket handshakes too.
  allowRequest: (request, done) => done(null, !production || allowedOrigins.includes(request.headers.origin)),
  cors: {
    origin: production ? allowedOrigins : "*",
    methods: ["GET", "POST"],
  },
  maxHttpBufferSize: 65536,
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ["websocket", "polling"],
});

// Store room state in memory:
// Map<roomId, {
//   roomType: 'youtube' | 'screenshare',
//   hostId: string,
//   users: Map<userId, { userId, username, socketId, joinedAt }>,
//   removed: Set<userId>,
//   blocks: Map<privateKey, { until, peers? }>,
//   videoUrl: string,
//   playing: boolean,
//   seekTime: number,
//   lastUpdated: number,
//   presenterId: string | null,
//   presenterUserId: string | null,
//   isScreenSharing: boolean,
//   messages: Array<{ id, room, author, message, time, isSystem }>
// }>
const rooms = new Map();

// Map<socketId, { roomId, userId }>
const socketUserMap = new Map();

// Store cleanup timers — rooms are deleted 10 min after the last user leaves
const roomCleanupTimers = new Map();

// Grace period timer for brief presenter disconnects (7 seconds)
const presenterGraceTimers = new Map();

// Helper to broadcast room users and member count accurately
const broadcastRoomUsers = (roomId) => {
  const room = rooms.get(roomId);
  if (!room) return;

  const userList = Array.from(room.users.values()).map((u) => ({
    userId: u.userId,
    username: u.username,
    socketId: u.socketId,
    isHost: u.userId === room.hostId,
  }));

  io.to(roomId).emit("room_users_update", {
    count: userList.length,
    users: userList,
    hostId: room.hostId,
  });

  io.to(roomId).emit("member_count_update", userList.length);
};

function scheduleCleanup(roomId) {
  clearTimeout(roomCleanupTimers.get(roomId));
  const timer = setTimeout(() => {
    if (!rooms.get(roomId)?.users.size) rooms.delete(roomId);
    roomCleanupTimers.delete(roomId);
  }, 10 * 60 * 1000);
  timer.unref();
  roomCleanupTimers.set(roomId, timer);
}

function activeMember(socketId, roomId) {
  const mapping = socketUserMap.get(socketId);
  if (!mapping || mapping.roomId !== roomId) return null;
  const member = rooms.get(roomId)?.users.get(mapping.userId);
  return member?.socketId === socketId ? member : null;
}

io.on("connection", (socket) => {
  const address = clientAddress(socket);
  const allowChat = limiter(20, 10000);
  const allowEvents = limiter(300, 10000);
  const allowSignal = limiter(600, 10000);

  // All room actions must come from the current socket for a joined member.
  // Peer signaling additionally requires a live target in the same room.
  function authorize(event, data) {
    const roomId = event === "kick_user" || event === "block_user" ? data?.roomId : data?.room;
    const member = activeMember(socket.id, roomId);
    if (!member) return;
    const room = rooms.get(roomId);
    const signal = ["screen_share_offer", "screen_share_answer", "screen_ice_candidate",
      "video_chat_offer", "video_chat_answer", "video_chat_ice"].includes(event);
    if (signal) {
      if (!allowSignal(socket.id) || data.to === socket.id || !activeMember(data.to, roomId)) return;
      if (event === "screen_share_offer" && room.presenterId !== socket.id) return;
      if (event === "screen_share_answer" && room.presenterId !== data.to) return;
      if (event === "screen_ice_candidate" && ![socket.id, data.to].includes(room.presenterId)) return;
    } else if (!allowEvents(socket.id)) return;
    if (["send_message", "message_reaction", "video_live_reaction"].includes(event) && !allowChat(socket.id)) return;
    if (event === "stop_screen_share" && room.presenterId !== socket.id) return;
    if (event === "start_screen_share" && (room.roomType !== "screenshare" ||
        (room.presenterUserId && room.presenterUserId !== member.userId))) {
      socket.emit("share_busy", { presenterId: room.presenterId });
      return;
    }
    if (event === "video_chat_effect" && (typeof data.filter !== "string" ||
        !/^[a-z0-9.()% -]{1,128}$/.test(data.filter))) return;
    if (event === "video_live_reaction" && (typeof data.reaction !== "string" || data.reaction.length > 16)) return;
    data.username = member.username;
    data.userId = member.userId;
    return true;
  }

  function onRoomEvent(event, handler) {
    socket.on(event, data => {
      if (authorize(event, data)) handler(data);
    });
  }

  socket.on("get_turn_servers", async (data, reply) => {
    if (typeof reply !== "function") return;
    const { room, token } = data || {};
    const member = activeMember(socket.id, room);
    if (!member || rooms.get(room).users.size < 2 || !allowRelay(address)) return reply([]);
    const servers = token === undefined
      ? await getTurnServers.forGuest(member.userId, () => allowGuestGrant(address) && allowGlobalGrant("all"))
      : await getTurnServers(token);
    reply(activeMember(socket.id, room) === member && rooms.get(room).users.size >= 2 ? servers : []);
  });

  socket.on("lookup_room", (id, reply) => {
    if (typeof reply !== "function") return;
    if (!allowLookup(address)) return reply({ error: "rate" });
    const room = validRoomId(id) && rooms.get(id);
    reply(room ? { roomType: room.roomType } : null);
  });

  socket.on("create_room", (data, reply) => {
    if (typeof reply !== "function") return;
    if (!allowCreate(address) || rooms.size >= 5000) return reply({ error: "rate" });
    try {
      const roomId = randomBytes(16).toString("base64url");
      const hostId = memberId(roomId, data?.sessionToken);
      const roomType = data?.roomType;
      if (!hostId || !["youtube", "screenshare"].includes(roomType)) return reply(null);
      if (roomType === "youtube" && (typeof data.videoId !== "string" || !/^[\w-]{11}$/.test(data.videoId))) return reply(null);
      rooms.set(roomId, {
        roomType,
        hostId,
        removed: new Set(),
        blocks: new Map(),
        users: new Map(),
        videoUrl: roomType === "youtube" ? "https://www.youtube.com/watch?v=" + data.videoId : "",
        playing: false,
        seekTime: 0,
        lastUpdated: Date.now(),
        presenterId: null,
        presenterUserId: null,
        isScreenSharing: false,
        messages: [],
      });
      scheduleCleanup(roomId); // Also expire rooms whose creator never enters.
      reply({ roomId });
    } catch (err) {
      console.error("create_room error:", err);
    }
  });

  // ========================
  // ROOM JOIN / LEAVE
  // ========================

  let joinVersion = 0;
  socket.on("join_room", async (roomData) => {
    const version = ++joinVersion;
    try {
      const roomId = roomData?.roomId;
      if (!validRoomId(roomId)) return;
      const unavailable = reason => socket.emit("room_unavailable", { roomId, reason });
      if (!allowJoin(address)) return unavailable("rate");
      const currentRoom = rooms.get(roomId);
      const username = nickname(roomData.username);
      const userId = memberId(roomId, roomData.sessionToken);
      if (!currentRoom || currentRoom.roomType !== roomData.roomType || !userId) return unavailable("expired");
      if (!username) return unavailable("nickname");
      if (currentRoom.removed.has(userId)) return unavailable("removed");
      let uid;
      if (roomData.idToken !== undefined && process.env.FIREBASE_PROJECT_ID) {
        try {
          if (typeof roomData.idToken !== "string" || roomData.idToken.length > 8192) return unavailable("auth");
          uid = await turn.verifyUser(roomData.idToken, process.env.FIREBASE_PROJECT_ID);
        } catch {
          if (version === joinVersion) unavailable("auth");
          return;
        }
        // A newer join, leave, or moderation action can race verification.
        if (!socket.connected || version !== joinVersion) return;
        if (rooms.get(roomId) !== currentRoom) return unavailable("expired");
        if (currentRoom.removed.has(userId)) return unavailable("removed");
      }
      const member = { userId, username, socketId: socket.id, joinedAt: Date.now(),
        ...moderationKeys(roomId, roomData.browserToken, uid, socket) };
      const until = blockedUntil(currentRoom, member);
      if (until) return socket.emit("room_unavailable", { roomId, reason: "blocked", until });
      const previous = socketUserMap.get(socket.id);
      if (previous && (previous.roomId !== roomId || previous.userId !== userId)) leaveRoom();
      const existing = currentRoom.users.get(userId);
      if (existing && existing.socketId !== socket.id) {
        // A reconnect can arrive before the old socket times out.
        const old = io.sockets.sockets.get(existing.socketId);
        old?.leave(roomId);
        socketUserMap.delete(existing.socketId);
        old?.emit("room_unavailable", { roomId, reason: "replaced" });
      }
      socket.join(roomId);
      clearTimeout(roomCleanupTimers.get(roomId));
      roomCleanupTimers.delete(roomId);
      // Add or update user in room
      currentRoom.users.set(userId, member);
      socketUserMap.set(socket.id, { roomId, userId });

      // If presenter reconnected
      if (currentRoom.presenterUserId === userId) {
        currentRoom.presenterId = socket.id;
        if (presenterGraceTimers.has(roomId)) {
          clearTimeout(presenterGraceTimers.get(roomId));
          presenterGraceTimers.delete(roomId);
        }
      }

      // Send initial room state
      const publicState = {
        userId,
        roomType: currentRoom.roomType,
        videoUrl: currentRoom.videoUrl,
        playing: currentRoom.playing,
        seekTime: currentRoom.seekTime,
        lastUpdated: currentRoom.lastUpdated,
        presenterId: currentRoom.presenterId,
        isScreenSharing: currentRoom.isScreenSharing,
        hostId: currentRoom.hostId,
      };

      socket.emit("room_state", publicState);
      socket.emit("chat_history", currentRoom.messages);

      // Broadcast updated member count and user list to everyone
      broadcastRoomUsers(roomId);

    } catch (err) {
      console.error("join_room error:", err);
    }
  });

  // ========================
  // CHAT MESSAGES
  // ========================

  onRoomEvent("send_message", (data) => {
    try {
      if (!data || !data.room) return;
      const room = rooms.get(data.room);

      if (typeof data.message !== "string" || !data.message.trim()) return;
      const original = data.replyTo && room.messages.find(m => m.id === data.replyTo.id);
      const messageData = {
        id: randomBytes(12).toString("hex"),
        room: data.room,
        userId: data.userId,
        author: data.username,
        message: data.message.trim().slice(0, 500),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isSystem: false,
        replyTo: original ? { id: original.id, author: original.author, message: original.message.slice(0, 100) } : null,
        reactions: {},
      };

      room.messages.push(messageData);
      if (room.messages.length > 1000) room.messages.shift();

      io.to(data.room).emit("receive_message", messageData);
    } catch (err) {
      console.error("send_message error:", err);
    }
  });

  onRoomEvent("message_reaction", (data) => {
    try {
      if (!data || !data.room || !data.messageId || !data.reaction) return;
      const room = rooms.get(data.room);
      if (room && room.messages) {
        const msg = room.messages.find((m) => m.id === data.messageId);
        if (msg) {
          if (!msg.reactions) msg.reactions = {};
          const userKey = data.userId;
          const targetReaction = data.reaction;
          if (typeof targetReaction !== "string" || !/^[\p{Extended_Pictographic}\uFE0F]{1,3}$/u.test(targetReaction)) return;

          // WhatsApp rule: A user can only have ONE reaction per message
          let previousReaction = null;
          for (const [r, userList] of Object.entries(msg.reactions)) {
            if (Array.isArray(userList) && userList.includes(userKey)) {
              previousReaction = r;
              break;
            }
          }

          let wasAdded = false;

          if (previousReaction === targetReaction) {
            // User clicked the exact same reaction -> toggle off
            msg.reactions[targetReaction] = msg.reactions[targetReaction].filter((u) => u !== userKey);
            if (msg.reactions[targetReaction].length === 0) {
              delete msg.reactions[targetReaction];
            }
          } else {
            // Remove user from previous reaction if they had a different one
            if (previousReaction && msg.reactions[previousReaction]) {
              msg.reactions[previousReaction] = msg.reactions[previousReaction].filter((u) => u !== userKey);
              if (msg.reactions[previousReaction].length === 0) {
                delete msg.reactions[previousReaction];
              }
            }

            // Add new reaction
            if (!msg.reactions[targetReaction]) {
              msg.reactions[targetReaction] = [];
            }
            if (!msg.reactions[targetReaction].includes(userKey)) {
              msg.reactions[targetReaction].push(userKey);
              wasAdded = true;
            }
          }

          io.to(data.room).emit("message_reaction_update", {
            messageId: data.messageId,
            reactions: msg.reactions,
            reactionAdded: wasAdded ? targetReaction : null,
            userId: userKey,
          });
        }
      }
    } catch (err) {
      console.error("message_reaction error:", err);
    }
  });

  // ========================
  // HOST MODERATION
  // ========================

  function moderate(event, data, reply) {
    const acknowledge = ok => { if (typeof reply === "function") reply({ ok }); };
    if (!authorize(event, data)) return acknowledge(false);
    const { roomId, targetUserId, targetSocketId } = data;
    const room = rooms.get(roomId);
    const target = room.users.get(targetUserId);
    const block = event === "block_user";
    if (room.hostId !== data.userId || !target || targetUserId === room.hostId ||
        ((block || targetSocketId !== undefined) && target.socketId !== targetSocketId)) return acknowledge(false);

    // Remove revokes a single session. A block expires for every matching session.
    if (!block) room.removed.add(targetUserId);
    const targets = block ? blockParticipant(room, target) : [target];
    for (const targetUser of targets) {
      // If target user was screen sharing, stop it
      if (room.presenterId === targetUser.socketId || room.presenterUserId === targetUser.userId) {
        clearTimeout(presenterGraceTimers.get(roomId));
        presenterGraceTimers.delete(roomId);
        room.presenterId = null;
        room.presenterUserId = null;
        room.isScreenSharing = false;
        io.to(roomId).emit("screen_share_stopped", { presenterId: targetUser.socketId });
      }

      io.to(targetUser.socketId).emit("kicked_from_room", {
        roomId, reason: block ? "blocked" : "removed",
        until: block ? room.blocks.get(targetUser.userId).until : undefined,
      });
      io.sockets.sockets.get(targetUser.socketId)?.leave(roomId);
      room.users.delete(targetUser.userId);
      socketUserMap.delete(targetUser.socketId);
      io.to(roomId).emit("peer_video_chat_disabled", { peerId: targetUser.socketId });
    }

    const sysMsg = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      room: roomId,
      author: "System",
      message: `${target.username} was removed by the host.`,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isSystem: true,
    };
    room.messages.push(sysMsg);
    if (room.messages.length > 1000) room.messages.shift();
    io.to(roomId).emit("receive_message", sysMsg);
    acknowledge(true);
    broadcastRoomUsers(roomId);
  }
  socket.on("kick_user", (data, reply) => moderate("kick_user", data, reply));
  socket.on("block_user", (data, reply) => moderate("block_user", data, reply));

  // ========================
  // YOUTUBE VIDEO STATE SYNC
  // ========================

  for (const event of ["video_state_change", "sync_time", "video_seek"]) {
    onRoomEvent(event, data => {
      const room = rooms.get(data.room);
      const seekTime = event === "sync_time" ? data.time : data.seekTime;
      if (room?.roomType !== "youtube" || typeof data.playing !== "boolean" ||
          !Number.isFinite(seekTime) || seekTime < 0) return;
      room.playing = data.playing;
      room.seekTime = seekTime;
      room.lastUpdated = Date.now();
      if (event !== "sync_time") {
        socket.to(data.room).emit(event === "video_seek" ? event : "video_state_update",
          { room: data.room, seekTime, playing: data.playing });
      }
    });
  }

  // ========================
  // SCREEN SHARE SIGNALING
  // ========================

  onRoomEvent("start_screen_share", (data) => {
    try {
      if (!data || !data.room) return;
      const { room, userId } = data;
      if (rooms.has(room)) {
        const roomState = rooms.get(room);
        roomState.presenterId = socket.id;
        roomState.presenterUserId = userId || null;
        roomState.isScreenSharing = true;
        if (presenterGraceTimers.has(room)) {
          clearTimeout(presenterGraceTimers.get(room));
          presenterGraceTimers.delete(room);
        }
      }
      socket.to(room).emit("screen_share_started", { presenterId: socket.id });
    } catch (err) {
      console.error("start_screen_share error:", err);
    }
  });

  onRoomEvent("stop_screen_share", (data) => {
    try {
      if (!data || !data.room) return;
      const { room } = data;
      if (rooms.has(room)) {
        const roomState = rooms.get(room);
        roomState.presenterId = null;
        roomState.presenterUserId = null;
        roomState.isScreenSharing = false;
        if (presenterGraceTimers.has(room)) {
          clearTimeout(presenterGraceTimers.get(room));
          presenterGraceTimers.delete(room);
        }
      }
      socket.to(room).emit("screen_share_stopped", { presenterId: socket.id });
    } catch (err) {
      console.error("stop_screen_share error:", err);
    }
  });

  onRoomEvent("screen_share_offer", (data) => {
    try {
      if (!data || !data.to) return;
      const { to, offer, room } = data;
      io.to(to).emit("screen_share_offer", { from: socket.id, offer, room, session: data.session });
    } catch (err) {
      console.error("screen_share_offer error:", err);
    }
  });

  onRoomEvent("screen_share_answer", (data) => {
    try {
      if (!data || !data.to) return;
      const { to, answer, room } = data;
      io.to(to).emit("screen_share_answer", { from: socket.id, answer, room, session: data.session });
    } catch (err) {
      console.error("screen_share_answer error:", err);
    }
  });

  onRoomEvent("screen_ice_candidate", (data) => {
    try {
      if (!data || !data.to) return;
      const { to, candidate, room } = data;
      io.to(to).emit("screen_ice_candidate", { from: socket.id, candidate, room, session: data.session });
    } catch (err) {
      console.error("screen_ice_candidate error:", err);
    }
  });

  onRoomEvent("request_screen_share", (data) => {
    try {
      if (!data || !data.room) return;
      const { room } = data;
      if (rooms.has(room)) {
        const roomState = rooms.get(room);
        if (roomState.presenterId && roomState.isScreenSharing && socketUserMap.get(socket.id)?.roomId === room) {
          io.to(roomState.presenterId).emit("viewer_joined", { viewerId: socket.id, room, session: data.session });
        }
      }
    } catch (err) {
      console.error("request_screen_share error:", err);
    }
  });

  // ========================
  // VIDEO CHAT SIGNALING
  // ========================

  onRoomEvent("video_chat_offer", (data) => {
    try {
      if (!data || !data.to) return;
      const { to, offer, room, username } = data;
      io.to(to).emit("video_chat_offer", { from: socket.id, offer, room, username });
    } catch (err) {
      console.error("video_chat_offer error:", err);
    }
  });

  onRoomEvent("video_chat_answer", (data) => {
    try {
      if (!data || !data.to) return;
      const { to, answer, room, username } = data;
      io.to(to).emit("video_chat_answer", { from: socket.id, answer, room, username });
    } catch (err) {
      console.error("video_chat_answer error:", err);
    }
  });

  onRoomEvent("video_chat_ice", (data) => {
    try {
      if (!data || !data.to) return;
      const { to, candidate, room } = data;
      io.to(to).emit("video_chat_ice", { from: socket.id, candidate, room });
    } catch (err) {
      console.error("video_chat_ice error:", err);
    }
  });

  onRoomEvent("video_chat_enabled", (data) => {
    try {
      if (!data || !data.room) return;
      socket.to(data.room).emit("peer_video_chat_enabled", {
        peerId: socket.id,
        username: data.username,
      });
    } catch (err) {
      console.error("video_chat_enabled error:", err);
    }
  });

  onRoomEvent("video_chat_disabled", (data) => {
    try {
      if (!data || !data.room) return;
      socket.to(data.room).emit("peer_video_chat_disabled", {
        peerId: socket.id,
      });
    } catch (err) {
      console.error("video_chat_disabled error:", err);
    }
  });

  onRoomEvent("video_chat_effect", (data) => {
    try {
      if (!data || !data.room) return;
      socket.to(data.room).emit("video_chat_effect", {
        from: socket.id,
        filter: data.filter,
      });
    } catch (err) {
      console.error("video_chat_effect error:", err);
    }
  });

  onRoomEvent("video_live_reaction", (data) => {
    try {
      if (!data || !data.room || !data.reaction) return;
      socket.to(data.room).emit("video_live_reaction", {
        from: socket.id,
        reaction: data.reaction,
      });
    } catch (err) {
      console.error("video_live_reaction error:", err);
    }
  });

  // ========================
  // DISCONNECT & CLEANUP
  // ========================

  function leaveRoom() {
    try {
      const mapping = socketUserMap.get(socket.id);
      if (mapping) {
        const { roomId, userId } = mapping;
        socket.leave(roomId);
        socketUserMap.delete(socket.id);

        const room = rooms.get(roomId);
        if (room) {
          // Remove user from room users map if it matches this socket
          const existingUser = room.users.get(userId);
          if (existingUser && existingUser.socketId === socket.id) {
            room.users.delete(userId);
          }

          // If presenter disconnected, start 7-second grace timer
          if (room.presenterId === socket.id) {
            if (presenterGraceTimers.has(roomId)) {
              clearTimeout(presenterGraceTimers.get(roomId));
            }
            const pTimer = setTimeout(() => {
              const currentRoom = rooms.get(roomId);
              if (currentRoom && currentRoom.presenterId === socket.id) {
                currentRoom.presenterId = null;
                currentRoom.presenterUserId = null;
                currentRoom.isScreenSharing = false;
                io.to(roomId).emit("screen_share_stopped", { presenterId: socket.id });
              }
              presenterGraceTimers.delete(roomId);
            }, 7000);
            pTimer.unref();
            presenterGraceTimers.set(roomId, pTimer);
          }

          // Broadcast updated user list and accurate member count
          broadcastRoomUsers(roomId);

          if (!room.users.size) scheduleCleanup(roomId);
        }
      }
    } catch (err) {
      console.error("disconnect error:", err);
    }
  }
  socket.on("leave_room", roomId => {
    joinVersion++;
    if (socketUserMap.get(socket.id)?.roomId === roomId) leaveRoom();
  });
  socket.on("disconnect", leaveRoom);
});

if (require.main === module) {
  server.listen(process.env.PORT || 5000, () => {
    console.log("SERVER RUNNING ON PORT", server.address().port);
  });
}

module.exports = { server, io };
