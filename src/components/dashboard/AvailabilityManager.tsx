"use client";

import { useState, useEffect } from "react";
import styles from "./AvailabilityManager.module.css";
import Toast from "@/components/Toast";
import { Icons } from "@/components/Icons";

const TIME_SLOTS = [
  { id: "ALL", label: "Full Day" },
  { id: "MORNING", label: "Morning" },
  { id: "AFTERNOON", label: "Afternoon" },
  { id: "EVENING", label: "Evening" },
];

interface AvailabilityManagerProps {
  initialBlocks?: any[];
}

export default function AvailabilityManager({ initialBlocks }: AvailabilityManagerProps) {
  const [blocks, setBlocks] = useState<any[]>(initialBlocks || []);
  const [loading, setLoading] = useState(!initialBlocks);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("ALL");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (!initialBlocks) fetchAvailability();
  }, [initialBlocks]);

  const fetchAvailability = async () => {
    try {
      const res = await fetch("/api/artist/availability");
      if (res.ok) {
        const data = await res.json();
        // Handle both array (legacy) and object (new) response formats
        const blocksData = Array.isArray(data) ? data : (data.blocks || []);
        setBlocks(Array.isArray(blocksData) ? blocksData : []);
      }
    } catch (error) {
      console.error("Error fetching availability:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;

    try {
      const res = await fetch("/api/artist/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, slot }),
      });

      if (res.ok) {
        setToastMessage("Date successfully blocked");
        setShowToast(true);
        fetchAvailability();
        setDate("");
        setSlot("ALL");
      }
    } catch (error) {
      console.error("Error adding block");
      setToastMessage("Failed to block date");
      setShowToast(true);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card clicks if we add them later
    if (
      !confirm(
        "Are you sure you want to unblock this date? Customers will be able to book you.",
      )
    )
      return;

    try {
      const res = await fetch(`/api/artist/availability?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBlocks((prev) => prev.filter((b) => b.id !== id));
        setToastMessage("Date unblocked");
        setShowToast(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className={styles.container}>
      <div className={styles.contentGrid}>
        {/* Form Section */}
        <aside className={styles.formCard}>
          <div className={styles.cardTitle}>
            <Icons.Calendar size={20} />
            <span>Block New Date</span>
          </div>

          <form onSubmit={handleAddBlock}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Select Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker()}
                className={styles.input}
                min={today}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Unavailable Time</label>
              <div className={styles.slotGrid}>
                {TIME_SLOTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`${styles.slotPill} ${slot === s.id ? styles.active : ""}`}
                    onClick={() => setSlot(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className={styles.addButton} disabled={!date}>
              <Icons.Close
                size={18}
                style={{
                  display: "inline",
                  verticalAlign: "middle",
                  marginRight: 8,
                }}
              />
              Block Date
            </button>
          </form>
        </aside>

        {/* List Section */}
        <div className={styles.listSection}>
          <div className={styles.cardTitle}>
            <span>Blocked Dates ({blocks.length})</span>
          </div>

          {loading ? (
            <div className={styles.loadingSkeleton}>
              {[1, 2, 3].map((i) => (
                <div key={i} className={styles.skel} />
              ))}
            </div>
          ) : (
            <div className={styles.blocksList}>
              {blocks.length === 0 ? (
                <div className={styles.emptyState}>
                  <Icons.Calendar
                    size={48}
                    style={{ opacity: 0.3, marginBottom: "1rem" }}
                  />
                  <p>Your calendar is completely open.</p>
                  <p style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}>
                    Add a block to mark yourself unavailable.
                  </p>
                </div>
              ) : (
                blocks.map((block) => {
                  const blockDate = new Date(block.date);
                  return (
                    <div key={block.id} className={styles.blockCard}>
                      <div className={styles.blockStatus}>
                        <span className={styles.blockDateLarge}>
                          {blockDate.getDate()}
                        </span>
                        <span className={styles.blockMonth}>
                          {blockDate.toLocaleDateString(undefined, {
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <span className={styles.slotBadge}>
                        {block.slot === "ALL" ? "FULL DAY" : block.slot}
                      </span>

                      <button
                        onClick={(e) => handleDelete(block.id, e)}
                        className={styles.deleteBtn}
                        title="Unblock Date"
                      >
                        <Icons.Close size={16} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {showToast && (
        <Toast message={toastMessage} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
