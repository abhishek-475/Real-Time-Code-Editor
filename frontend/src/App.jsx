
import { useState, useEffect } from 'react';
import './App.css';
import { io } from 'socket.io-client';

const socket = io("http://localhost:5000");

socket.on("connect", () => {
  console.log("Connected:", socket.id);
});

socket.on("connect_error", (error) => {
  console.log("Connection failed:", error.message);
});

const App = () => {
  const [joined, setJoinded] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [userName, setUserName] = useState("");
  const [users, setUsers] = useState([]);

  useEffect(() => {
    socket.on("UserJoined", (users) => {
      setUsers(users);
    });

    return () => {
      socket.off("UserJoined");
    };
  }, []);

  const joinRoom = () => {
    if (roomId.trim() && userName.trim()) {
      socket.emit("join", {
        roomId: roomId.trim(),
        userName: userName.trim()
      });

      setJoinded(true);
    }
  };

  if (!joined) {
    return (
      <div className='join-container'>
        <div className="join-form">
          <h1>Join Code Room</h1>

          <input
            type="text"
            placeholder='Room Id'
            onChange={e => setRoomId(e.target.value)}
          />

          <input
            type="text"
            placeholder='Your Name'
            onChange={e => setUserName(e.target.value)}
          />

          <button onClick={joinRoom}>
            Join Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Room: {roomId}</h1>

      <h2>Welcome {userName}</h2>

      <h3>Users in Room</h3>

      {users.map((user, index) => (
        <p key={index}>{user}</p>
      ))}
    </div>
  );
};

export default App;
