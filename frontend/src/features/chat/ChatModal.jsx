import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "../../store/authStore";

export default function ChatModal({ job, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const ws = useRef(null);
  const user = useAuthStore((state) => state.user);
  
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    // Determine WS URL based on env or current host
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = import.meta.env.VITE_API_URL 
      ? new URL(import.meta.env.VITE_API_URL).host 
      : "localhost:8000";
      
    ws.current = new WebSocket(`${protocol}//${host}/ws/${job.id}`);
    
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "history") {
        setMessages(data.messages);
      } else if (data.type === "new_message") {
        setMessages((prev) => [...prev, data]);
      } else {
        setMessages((prev) => [...prev, data]);
      }
    };

    return () => {
      ws.current?.close();
    };
  }, [job.id]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim() || !ws.current) return;
    
    const message = {
      sender_id: user.id,
      sender_name: user.role === "customer" ? "Customer" : "Provider",
      text: input,
      timestamp: new Date().toISOString()
    };
    
    ws.current.send(JSON.stringify(message));
    setInput("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden h-[600px]">
        
        <div className="bg-brand-500 p-4 flex justify-between items-center text-white">
          <h2 className="font-bold">Chat - {job.problem_description}</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200 text-xl font-bold">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.length === 0 && (
            <div className="text-center text-sm text-gray-500 mt-4">No messages yet. Send a message to start!</div>
          )}
          {messages.map((msg, idx) => {
            const isMe = msg.sender_id === user.id;
            return (
              <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <span className="text-xs text-gray-400 mb-1">{msg.sender_name}</span>
                <div className={`px-4 py-2 rounded-2xl max-w-[80%] ${isMe ? 'bg-brand-500 text-white rounded-tr-none' : 'bg-gray-200 text-gray-900 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              </div>
            );
          })}
          <div ref={endOfMessagesRef} />
        </div>

        <form onSubmit={sendMessage} className="p-4 bg-white border-t border-gray-200 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-full border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <button 
            type="submit" 
            disabled={!input.trim()}
            className="rounded-full bg-brand-500 p-2 text-white shadow-sm hover:bg-brand-600 disabled:opacity-50 flex items-center justify-center h-10 w-10"
          >
            ➤
          </button>
        </form>
      </div>
    </div>
  );
}
