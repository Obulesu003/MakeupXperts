"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import styles from "./Header.module.css"; // Reusing header styles or will inline for now to avoid mess

export default function NotificationBell() {
  const { data: session } = useSession();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (session) {
      fetchNotifications();
      // Poll every minute (optional, basic real-time simulation)
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [session]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/user/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      // Use warn to avoid Red Box overlay in dev mode for network hiccups
      console.warn("Unable to fetch notifications (retrying soon):", error);
    }
  };

  const markAsRead = async () => {
    if (unreadCount > 0) {
      try {
        await fetch("/api/user/notifications", { method: "PUT" });
        setUnreadCount(0);
        // Optimistically mark local as read
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      } catch (error) {
        console.error("Error marking read", error);
      }
    }
  };

  const toggleOpen = () => {
    if (!isOpen) {
      markAsRead();
    }
    setIsOpen(!isOpen);
  };

  if (!session) return null;

  return (
    <div
      className="relative"
      ref={dropdownRef}
      style={{ position: "relative" }}
    >
      <button
        onClick={toggleOpen}
        style={{
          background: "transparent",
          border: "none",
          color: "white",
          cursor: "pointer",
          position: "relative",
          padding: "8px",
          display: "flex",
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="currentColor"
          style={{ opacity: 0.8 }}
        >
          <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z" />
        </svg>
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: "4px",
              right: "4px",
              background: "#EF4444",
              color: "white",
              fontSize: "10px",
              fontWeight: "bold",
              borderRadius: "50%",
              width: "14px",
              height: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #000",
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            right: "-10px",
            width: "300px",
            background: "rgba(10, 10, 10, 0.95)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "12px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
            zIndex: 1000,
            marginTop: "10px",
            maxHeight: "400px",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: "14px",
                fontWeight: 600,
                color: "white",
              }}
            >
              Notifications
            </h3>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {notifications.length === 0 ? (
              <div
                style={{
                  padding: "20px",
                  textAlign: "center",
                  color: "rgba(255,255,255,0.5)",
                  fontSize: "13px",
                }}
              >
                No notifications yet
              </div>
            ) : (
              notifications.map((note) => (
                <Link
                  href={note.link || "#"}
                  key={note.id}
                  onClick={() => setIsOpen(false)}
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    textDecoration: "none",
                    background: note.isRead
                      ? "transparent"
                      : "rgba(201, 169, 98, 0.05)",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 4px 0",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "white",
                    }}
                  >
                    {note.title}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "12px",
                      color: "rgba(255,255,255,0.6)",
                    }}
                  >
                    {note.message}
                  </p>
                  <span
                    style={{
                      fontSize: "10px",
                      color: "rgba(255,255,255,0.3)",
                      marginTop: "4px",
                      display: "block",
                    }}
                  >
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
