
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

app.get("/", (req, res) => {
  res.send("MafiaCN Server Online");
});

const rooms = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("joinRoom", (room) => {
    if (!room || typeof room !== "string") return;

    rooms[room] ??= new Set();

    if (rooms[room].size >= 10) {
      socket.emit("roomFull");
      return;
    }

    socket.join(room);
    rooms[room].add(socket.id);

    io.to(room).emit("playersCount", rooms[room].size);
  });

  socket.on("disconnect", () => {
    for (const room in rooms) {
      rooms[room].delete(socket.id);

      if (rooms[room].size === 0) {
        delete rooms[room];
      } else {
        io.to(room).emit("playersCount", rooms[room].size);
      }
    }
  });
});

const PORT = process.env.PORT || 10000;

server.listen(PORT, "0.0.0.0", () => {
  console.log("MafiaCN Server Online:", PORT);
});
