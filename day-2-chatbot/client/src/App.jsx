

function App() {
  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f4f4f4"
      }}
    >
      <ChatBox />
    </div>
  );
}

export default App;


import { useState } from "react";
import axios from "axios";

const ChatBox = () => {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      role: "user",
      content: message
    };

    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/chat",
        {
          message
        }
      );

      const aiMessage = {
        role: "assistant",
        content: res.data.reply
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.log(error);
    }

    setMessage("");

    setLoading(false);
  };

  return (
    <div
      style={{
        width: "400px",
        background: "white",
        padding: "20px",
        borderRadius: "10px"
      }}
    >
      <h2>AI Chatbot</h2>

      <div
        style={{
          height: "400px",
          overflowY: "auto",
          marginBottom: "10px"
        }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              textAlign:
                msg.role === "user"
                  ? "right"
                  : "left",
              margin: "10px 0"
            }}
          >
            <span
              style={{
                background:
                  msg.role === "user"
                    ? "#007bff"
                    : "#e5e5ea",

                color:
                  msg.role === "user"
                    ? "white"
                    : "black",

                padding: "10px",
                borderRadius: "10px",
                display: "inline-block"
              }}
            >
              {msg.content}
            </span>
          </div>
        ))}

        {loading && <p>AI is typing...</p>}
      </div>

      <div style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          value={message}
          placeholder="Type message..."
          onChange={(e) =>
            setMessage(e.target.value)
          }
          style={{
            flex: 1,
            padding: "10px"
          }}
        />

        <button onClick={sendMessage}>
          Send
        </button>
      </div>
    </div>
  );
};

