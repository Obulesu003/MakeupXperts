"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import ConversationList from "@/components/Chat/ConversationList";
import ChatWindow from "@/components/Chat/ChatWindow";
import styles from "./page.module.css";

export default function ChatPage() {
  const searchParams = useSearchParams();
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);

  useEffect(() => {
    const id = searchParams.get("id");
    if (id && id !== selectedConversationId) {
      setTimeout(() => setSelectedConversationId(id), 0);
    }
  }, [searchParams, selectedConversationId]);

  // In a mobile view, we might want to toggle between list and chat
  // For now, I'm building a split view that stacks on mobile

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div
          className={`${styles.sidebar} ${selectedConversationId ? styles.sidebarHiddenMobile : ""}`}
        >
          <ConversationList
            onSelectConversation={setSelectedConversationId}
            selectedId={selectedConversationId}
          />
        </div>
        <div
          className={`${styles.main} ${!selectedConversationId ? styles.mainHiddenMobile : ""}`}
        >
          {selectedConversationId ? (
            <>
              <div className={styles.mobileHeader}>
                <button
                  onClick={() => setSelectedConversationId(null)}
                  className={styles.backButton}
                >
                  ← Back
                </button>
              </div>
              <ChatWindow conversationId={selectedConversationId} />
            </>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.illustration}>💬</div>
              <h2>Select a conversation</h2>
              <p>Choose a chat from the left to view messages</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
