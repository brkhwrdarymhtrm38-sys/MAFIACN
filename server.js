
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();

const ROLES = [
  "مافیا",
  "مافیا",
  "مافیا",
  "کارآگاه",
  "پزشک",
  "تکاور",
  "شهروند",
  "شهروند",
  "شهروند",
  "شهروند"
];

app.get("/", (req, res) => {
  res.send("MafiaCN Server Online");
});

function getRoom(name) {
  if (!rooms.has(name)) {
    rooms.set(name, {
      players: new Map(),
      tests: [],
      started: false
    });
  }

  return rooms.get(name);
}

function updateRoom(name) {
  const room = rooms.get(name);
  if (!room) return;

  const players = [...room.players.values()].map(player => ({
    name: player.name,
    test: player.test
  }));

  io.to(name).emit("playersCount", room.players.size);
  io.to(name).emit("playersUpdate", players);
}

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function startGame(name) {
  const room = rooms.get(name);

  if (!room || room.started || room.players.size !== 10) {
    return;
  }

  room.started = true;

  const playerIds = [...room.players.keys()];
  const roles = shuffle(ROLES);

  const publicPlayers = [];

  playerIds.forEach((id, index) => {
    const player = room.players.get(id);
    const role = roles[index];

    publicPlayers.push({
      name: player.name,
      test: player.test
    });

    // نقش فقط به بازیکن واقعی خودش ارسال می‌شود
    if (!player.test) {
      io.to(id).emit("yourRole", role);
    }
  });

  io.to(name).emit("gameStarted", {
    players: publicPlayers
  });

  console.log("Game started:", name);
}

io.on("connection", socket => {

  socket.on("joinRoom", name => {
    if (typeof name !== "string" || !name.trim()) return;

    name = name.trim();

    if (socket.data.room) return;

    const room = getRoom(name);

    if (room.started || room.players.size >= 10) {
      socket.emit("roomFull");
      return;
    }

    socket.join(name);

    room.players.set(socket.id, {
      name: "بازیکن " + (room.players.size + 1),
      test: false
    });

    socket.data.room = name;

    socket.emit("joinedRoom", true);

    updateRoom(name);

    if (room.players.size === 10) {
      startGame(name);
    }
  });

  socket.on("addTestPlayer", () => {
    const name = socket.data.room;
    if (!name) return;

    const room = rooms.get(name);
    if (!room || room.started) return;

    if (room.players.size >= 10) {
      socket.emit("roomFull");
      return;
    }

    const id = "TEST_" +
      Math.random().toString(36).slice(2);

    room.players.set(id, {
      name: "بازیکن تستی",
      test: true
    });

    room.tests.push(id);

    socket.emit("testPlayerAdded");

    updateRoom(name);

    if (room.players.size === 10) {
      startGame(name);
    }
  });

  socket.on("removeTestPlayer", () => {
    const name = socket.data.room;
    if (!name) return;

    const room = rooms.get(name);
    if (!room || room.started) return;

    const id = room.tests.pop();

    if (id) {
      room.players.delete(id);
      updateRoom(name);
    }
  });

  socket.on("disconnect", () => {
    const name = socket.data.room;
    if (!name) return;

    const room = rooms.get(name);
    if (!room) return;

    room.players.delete(socket.id);

    updateRoom(name);

    if (room.players.size === 0) {
      rooms.delete(name);
    }
  });

});

server.listen(process.env.PORT || 10000, "0.0.0.0", () => {
  console.log("MafiaCN Server Online");
});
