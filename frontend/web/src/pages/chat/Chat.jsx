import React, { useContext, useState, useEffect, useRef } from "react";
import Navbar from "../../components/navbar/Navbar";
import io from "socket.io-client";
import { WebContext } from "../../context/Context"; // Assume WebContext provides user object
import axios from "axios"; // 👈 Import Axios for API calls

export default function Home() {
  const [socketStatus, setSocketStatus] = useState("Disconnected");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [messages, setMessages] = useState([]);
  
  // New States for Chat Selection
  const [conversations, setConversations] = useState([]);
  const [currentChat, setCurrentChat] = useState(null); // The selected conversation ID
  const [receiver, setReceiver] = useState(null); // The other user in the conversation

  // Get current user data from context
  const { user } = useContext(WebContext);
  // 🔴 Use the actual logged-in user ID
  const currentUserId = user?._id || "12345"; 

  const socketRef = useRef(null);
  const scrollRef = useRef(null);
  const API_BASE_URL = "http://localhost:4000"; // Assuming backend runs on 4000

  // ===================================
  // I. SOCKET.IO SETUP (CONNECTION & LISTENERS)
  // ===================================
  useEffect(() => {
    // 1. Establish connection
    const socket = io(API_BASE_URL);
    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketStatus("Connected");
      // Send the actual user ID to the server
      socket.emit("addUser", currentUserId);
    });

    socket.on("getOnlineUsers", (users) => {
      // The backend sends an array of online User IDs
      setOnlineUsers(users);
    });

    // 3. Listen for incoming real-time messages
    socket.on("receiveMessage", (message) => {
      // Only show the message if the user is currently in that conversation
      if (currentChat && message.conversationId === currentChat) {
        setMessages((prev) => [...prev, message]);
      }
      // TODO: Refresh conversations list to show new message/notification
    });

    socket.on("disconnect", () => {
      setSocketStatus("Disconnected");
      setOnlineUsers([]);
    });

    return () => socket.disconnect();
  }, [currentUserId, currentChat]); // Re-run if user or current chat changes

  // ===================================
  // II. MESSAGES AND CONVERSATIONS FETCHING
  // ===================================

  // Fetch all conversations for the current user
  useEffect(() => {
    const getConversations = async () => {
      try {
        // Fetch conversations where currentUserId is a participant
        const res = await axios.get(`${API_BASE_URL}/conversations/${currentUserId}`);
        setConversations(res.data);
      } catch (err) {
        console.error("Error fetching conversations:", err);
      }
    };
    if (currentUserId) {
        getConversations();
    }
  }, [currentUserId]);

  // Fetch messages for the selected conversation
  useEffect(() => {
    const getMessages = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/messages/message/${currentChat}`);
        setMessages(res.data);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };

    if (currentChat) {
      getMessages();
    }
  }, [currentChat]);

  // Scroll to the bottom of the chat window on new message
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  
  // ===================================
  // III. CHAT SELECTION AND SEND LOGIC
  // ===================================

  // Function to create or get a conversation when clicking on an online user
  const handleSelectUser = async (receiverId) => {
    try {
      // API call to create or find existing conversation between currentUserId and receiverId
      const res = await axios.post(`${API_BASE_URL}/conversations/conversation`, {
        senderId: currentUserId,
        receiverId: receiverId,
      });

      // Set the newly created/found conversation as the current chat
      setCurrentChat(res.data._id);
      
      // Find the receiver's ID in the participants array
      const otherParticipant = res.data.participants.find(p => p._id !== currentUserId);
      setReceiver(otherParticipant);

    } catch (err) {
      console.error("Error creating/getting conversation:", err);
    }
  };


  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !currentChat || !receiver) return;

    // 1. Prepare data for Database Persistence (API call)
    const messageData = {
      conversationId: currentChat,
      senderId: currentUserId,
      text: messageInput,
    };
    
    // 2. Prepare data for Real-Time Delivery (Socket.IO)
    const socketPayload = {
        ...messageData,
        receiverId: receiver._id, // The ID of the recipient user
    };


    try {
      // 🔴 API Call: Save message to MongoDB
      const res = await axios.post(`${API_BASE_URL}/messages/message`, messageData);
      
      // Update local state with the persisted message (includes timestamp)
      setMessages((prev) => [...prev, res.data]);

      // 3. Socket.IO Call: Send message to the receiver in real-time
      socketRef.current.emit("sendMessage", socketPayload);

      setMessageInput("");

    } catch (err) {
      console.error("Error sending or saving message:", err);
    }
  };


  return (
    <div className="min-h-screen bg-gray-100 mt-20 flex flex-col">
      <Navbar />
      
      {/* Main Chat Container */}
      <div className="flex flex-1 max-w-6xl mx-auto w-full py-8 px-4">
        
        {/* Left Panel: Conversations and Online Users */}
        <section className="w-1/4 pr-4 border-r border-gray-300">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Users & Chats</h2>
          
          <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2 text-green-700">Online Users ({onlineUsers.length})</h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                  {onlineUsers
                      .filter(u => u !== currentUserId) // Hide current user
                      .map((u, i) => (
                      <div 
                          key={i} 
                          className="p-3 bg-green-100 rounded-lg shadow-sm hover:bg-green-200 cursor-pointer transition-colors"
                          onClick={() => handleSelectUser(u)} // 👈 Select chat on click
                      >
                          <p className="font-semibold text-gray-800">User ID: **{u}**</p>
                          <span className="text-sm text-green-500">Click to Chat</span>
                      </div>
                  ))}
              </div>
          </div>
          
          <div>
              <h3 className="text-lg font-semibold mb-2 text-gray-700">Your Conversations</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                  {conversations.length === 0 && <p className="text-gray-500 text-sm">No recent conversations.</p>}
                  {conversations.map((c) => {
                      // Find the friend's info
                      const friend = c.participants.find(p => p._id !== currentUserId);
                      const isSelected = c._id === currentChat;
                      
                      return (
                          <div 
                              key={c._id} 
                              className={`p-3 rounded-lg shadow-sm cursor-pointer transition-colors ${isSelected ? 'bg-blue-200 border-l-4 border-blue-600' : 'bg-white hover:bg-gray-100'}`}
                              onClick={() => {
                                  setCurrentChat(c._id);
                                  setReceiver(friend);
                              }}
                          >
                              <p className="font-semibold text-gray-800">Chat with: **{friend?.email || `User ${friend?._id}`}**</p>
                              <p className="text-sm text-gray-600 truncate">Last Message: {c.lastMessage || "Start a chat!"}</p>
                          </div>
                      );
                  })}
              </div>
          </div>
        </section>

        {/* Right Panel: Chat Window */}
        <section className="w-3/4 pl-4 flex flex-col h-[70vh]">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
                {receiver ? `Chatting with: ${receiver.email || receiver._id}` : "Select a User or Conversation to Start"}
            </h2>
            
            {currentChat ? (
                <>
                    {/* Message Display Area */}
                    <div className="flex-1 bg-white p-4 rounded-xl shadow mb-4 overflow-y-auto space-y-3 border border-gray-200">
                        {messages.length === 0 && (
                            <p className="text-center text-gray-400 mt-10">Say hello to your friend!</p>
                        )}
                        {messages.map((m, index) => (
                            <div 
                                key={m._id || index} // Use _id if available (from DB)
                                className={`flex ${m.sender === currentUserId ? 'justify-end' : 'justify-start'}`}
                                ref={scrollRef} // Use the ref for auto-scrolling
                            >
                                <div className={`max-w-xs p-3 rounded-xl shadow-md ${m.sender === currentUserId ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                                    <p className="font-bold text-xs">
                                        {m.sender === currentUserId ? 'You' : `${receiver?.email || 'Friend'}`}
                                    </p>
                                    <p>{m.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    {/* Message Input */}
                    <form onSubmit={handleSendMessage} className="flex">
                        <input
                            type="text"
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            placeholder="Type your message..."
                            className="flex-1 p-3 border border-gray-300 rounded-l-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={!currentChat}
                        />
                        <button
                            type="submit"
                            className="px-6 py-3 bg-blue-600 text-white rounded-r-xl shadow hover:bg-blue-700 transition-all"
                            disabled={!messageInput.trim() || !currentChat}
                        >
                            Send
                        </button>
                    </form>
                </>
            ) : (
                <div className="flex-1 flex items-center justify-center bg-white rounded-xl shadow">
                    <p className="text-xl text-gray-500">Please select a chat to view messages.</p>
                </div>
            )}
        </section>
      </div>

      <footer className="py-6 text-center text-gray-600 text-sm mt-auto">
        © 2025 Real-Time Chat App. All rights reserved.
      </footer>
    </div>
  );
}