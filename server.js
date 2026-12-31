
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

const rooms = new Map();

app.get("/", (req, res) => {
  res.send("MafiaCN Server Online");
});

function getRoom(name) {
  if (!rooms.has(name)) {
    rooms.set(name, {
      players: new Map(),
      tests: []
    });
  }
  return rooms.get(name);
}

function updateRoom(name) {
  const room = rooms.get(name);
  if (!room) return;

  io.to(name).emit("playersCount", room.players.size);
}

io.on("connection", socket => {

  socket.on("joinRoom", async name => {
    if (typeof name !== "string" || !name.trim()) return;

    name = name.trim();

    const room = getRoom(name);

    if (room.players.size >= 10) {
      socket.emit("roomFull");
      return;
    }

    await socket.join(name);

    room.players.set(socket.id, {
      name: "بازیکن",
      test: false
    });

    socket.data.room = name;

    socket.emit("joinedRoom", true);
    updateRoom(name);
  });

  socket.on("addTestPlayer", () => {
    const name = socket.data.room;
    if (!name) return;

    const room = rooms.get(name);
    if (!room) return;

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
  });

  socket.on("removeTestPlayer", () => {
    const name = socket.data.room;
    if (!name) return;

    const room = rooms.get(name);
    if (!room) return;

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
