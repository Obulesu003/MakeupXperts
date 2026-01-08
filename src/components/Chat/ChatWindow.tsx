import { useEffect, useState, useRef } from "react";
import styles from "./ChatWindow.module.css";
import { useSession } from "next-auth/react";

interface Message {
  id: string;
  content: string;
  sender: {
    name: string;
    profilePicture: string | null;
  };
  senderId: string;
  createdAt: string;
  isRead: boolean;
}

interface ChatWindowProps {
  conversationId: string;
}

export default function ChatWindow({ conversationId }: ChatWindowProps) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch(
        `/api/chat/conversations/${conversationId}/messages`,
      );
      if (res.ok) {
        const data = await res.json();
        // Simple optimization: only update if length changes to avoid flicker
        // In a real app we'd merge or use a library
        setMessages(data);
        if (loading) setLoading(false);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    if (conversationId) {
      setTimeout(() => fetchMessages(), 0);
      // Poll for new messages every 5 seconds (simulating realtime)
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const tempId = Date.now().toString();
    const optimisticMessage: Message = {
      id: tempId,
      content: newMessage,
      sender: {
        name: session?.user?.name || "Me",
        profilePicture: null,
      },
      senderId: session?.user?.id || "",
      createdAt: new Date().toISOString(),
      isRead: false,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setNewMessage("");

    try {
      const res = await fetch(
        `/api/chat/conversations/${conversationId}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: optimisticMessage.content }),
        },
      );

      if (res.ok) {
        const savedMessage = await res.json();
        // Replace optimistic message with real one
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? savedMessage : m)),
        );
      } else {
        // Rollback on error
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        console.error("Failed to send");
      }
    } catch (error) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      console.error("Error sending message:", error);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading chat...</div>;
  }

  return (
    <div className={styles.window}>
      <div className={styles.messagesArea}>
        {messages.map((msg) => {
          const isMe = msg.senderId === session?.user?.id;
          return (
            <div
              key={msg.id}
              className={`${styles.messageWrapper} ${isMe ? styles.me : styles.them}`}
            >
              {!isMe && (
                <div className={styles.avatar}>
                  {msg.sender.profilePicture ? (
                    <img
                      src={msg.sender.profilePicture}
                      alt={msg.sender.name}
                    />
                  ) : (
                    <div className={styles.placeholder}>
                      {msg.sender.name.charAt(0)}
                    </div>
                  )}
                </div>
              )}
              <div className={styles.bubble}>
                <p>{msg.content}</p>
                <span className={styles.time}>
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form className={styles.inputArea} onSubmit={handleSendMessage}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className={styles.input}
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className={styles.sendButton}
        >
          ➤
        </button>
      </form>
    </div>
  );
}
