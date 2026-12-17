
import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

const rooms = new Map();

io.on("connection", (socket) => {
    console.log("User Connected:", socket.id);

    let currentRoom = null;
    let currentUser = null;

    socket.on("join", ({ roomId, userName }) => {

        // Leave previous room
        if (currentRoom) {
            socket.leave(currentRoom);

            const users = rooms.get(currentRoom);

            if (users) {
                users.delete(currentUser);

                io.to(currentRoom).emit(
                    "UserJoined",
                    Array.from(users)
                );

                if (users.size === 0) {
                    rooms.delete(currentRoom);
                }
            }
        }

        currentRoom = roomId;
        currentUser = userName;

        socket.join(roomId);

        if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
        }

        rooms.get(roomId).add(userName);

        io.to(roomId).emit(
            "UserJoined",
            Array.from(rooms.get(roomId))
        );

        console.log(`${userName} joined room ${roomId}`);
    });

    socket.on("disconnect", () => {
        console.log("User Disconnected:", socket.id);

        if (currentRoom) {
            const users = rooms.get(currentRoom);

            if (users) {
                users.delete(currentUser);

                io.to(currentRoom).emit(
                    "UserJoined",
                    Array.from(users)
                );

                if (users.size === 0) {
                    rooms.delete(currentRoom);
                }
            }
        }
    });
});

const port = process.env.PORT || 5000;

server.listen(port, () => {
    console.log(`Server running at port: ${port}`);
});
