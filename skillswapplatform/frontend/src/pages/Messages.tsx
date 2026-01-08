import * as React from "react";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../AuthContext";

interface Message {
  chatId: number;
  senderId: number;
  senderName: string;
  userMessage: string;
  timestamp: string;
}

function Messages() {
  const { matchId } = useParams<{ matchId: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    async function fetchMessages() {
      const token = localStorage.getItem("authToken");
      if (!token || !matchId) return;

      try {
        const response = await fetch(`http://localhost:3000/api/chat/matches/${matchId}/chat`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error("Failed to fetch messages");
        setMessages(data);
      } catch (err) {
        alert("Failed to fetch messages.");
      }
    }
    fetchMessages();
  }, [matchId]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!matchId || !newMessage || !user) return;
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:3000/api/chat/matches/${matchId}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ senderId: user.userId, userMessage: newMessage }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error("Failed to send message");
      setMessages([...messages, { chatId: data.chatId, senderId: user.userId, senderName: user.Display_name, userMessage: newMessage, timestamp: new Date().toISOString() }]);
      setNewMessage("");
    } catch (err) {
      alert("Failed to send message.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-4">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Chat</h2>
          <div className="h-96 overflow-y-auto space-y-2">
            {messages.map(msg => (
              <div
                key={msg.chatId}
                className={`p-2 rounded-lg ${msg.senderId === user?.userId ? "ml-auto bg-indigo-100" : "mr-auto bg-gray-100"} max-w-xs`}
              >
                <p className="text-sm text-gray-800">{msg.userMessage}</p>
                <p className="text-xs text-gray-500">{msg.senderName} - {new Date(msg.timestamp).toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="mt-4 flex gap-2">
            <input
              className="p-2 flex-1 rounded border border-gray-300 focus:outline-none focus:border-purple-500"
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
            />
            <button className="p-2 bg-purple-500 text-white rounded hover:bg-purple-600">Send</button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Messages;