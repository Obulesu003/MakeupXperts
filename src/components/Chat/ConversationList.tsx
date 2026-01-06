import { useEffect, useState } from "react";
import styles from "./ConversationList.module.css";
import { useSession } from "next-auth/react";

interface Conversation {
  id: string;
  otherUser: {
    name: string;
    image: string | null;
  };
  lastMessage: {
    content: string;
    createdAt: string;
    isRead: boolean;
  } | null;
  updatedAt: string;
}

interface ConversationListProps {
  onSelectConversation: (id: string) => void;
  selectedId: string | null;
}

export default function ConversationList({
  onSelectConversation,
  selectedId,
}: ConversationListProps) {
  const { data: session } = useSession();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchConversations();
    }
  }, [session]);

  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/chat/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    return isToday
      ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  if (loading) {
    return <div className={styles.loading}>Loading conversations...</div>;
  }

  if (conversations.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No messages yet.</p>
        <p className={styles.subtext}>
          Start a conversation by booking an artist!
        </p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      <h2>Messages</h2>
      <div className={styles.scrollArea}>
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={`${styles.item} ${selectedId === conv.id ? styles.selected : ""}`}
            onClick={() => onSelectConversation(conv.id)}
          >
            <div className={styles.avatar}>
              {conv.otherUser.image ? (
                <img src={conv.otherUser.image} alt={conv.otherUser.name} />
              ) : (
                <div className={styles.placeholder}>
                  {conv.otherUser.name?.charAt(0) || "?"}
                </div>
              )}
            </div>
            <div className={styles.content}>
              <div className={styles.header}>
                <span className={styles.name}>{conv.otherUser.name}</span>
                <span className={styles.time}>
                  {conv.lastMessage
                    ? formatDate(conv.lastMessage.createdAt)
                    : ""}
                </span>
              </div>
              <p className={styles.preview}>
                {conv.lastMessage ? (
                  conv.lastMessage.content
                ) : (
                  <em>No messages yet</em>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
