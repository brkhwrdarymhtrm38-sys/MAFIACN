
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

const rooms = {};

app.get("/", (req, res) => {
  res.send("MafiaCN Server Online");
});

function getCount(room) {
  return rooms[room]
    ? rooms[room].players.size
    : 0;
}

function sendCount(room) {
  io.to(room).emit("playersCount", getCount(room));
}

io.on("connection", socket => {
  socket.on("joinRoom", room => {
    if (typeof room !== "string" || !room.trim()) return;

    room = room.trim();
    rooms[room] ??= { players: new Map() };

    if (rooms[room].players.size >= 10) {
      socket.emit("roomFull");
      return;
    }

    socket.join(room);
    rooms[room].players.set(socket.id, {
      name: "بازیکن",
      test: false
    });

    socket.data.room = room;
    sendCount(room);
  });

  socket.on("addTestPlayer", () => {
    const room = socket.data.room;
    if (!room || !rooms[room]) return;

    const players = rooms[room].players;
    if (players.size >= 10) {
      socket.emit("roomFull");
      return;
    }

    const id = "TEST_" + Date.now() + "_" +
      Math.random().toString(36).slice(2);

    players.set(id, {
      name: "بازیکن تستی",
      test: true
    });

    sendCount(room);
  });

  socket.on("removeTestPlayer", () => {
    const room = socket.data.room;
    if (!room || !rooms[room]) return;

    const players = rooms[room].players;

    const testId = [...players.keys()].reverse()
      .find(id => players.get(id).test);

    if (testId) {
      players.delete(testId);
      sendCount(room);
    }
  });

  socket.on("disconnect", () => {
    const room = socket.data.room;
    if (!room || !rooms[room]) return;

    rooms[room].players.delete(socket.id);
    sendCount(room);

    if (rooms[room].players.size === 0) {
      delete rooms[room];
    }
  });
});

server.listen(process.env.PORT || 10000, "0.0.0.0");
