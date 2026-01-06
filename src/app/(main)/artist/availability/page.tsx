"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import styles from "./page.module.css";

export default function ArtistAvailabilityPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session?.user.role !== "ARTIST") router.push("/");
  }, [status, session]);

  const handleUpdateAvailability = async (
    date: string,
    isAvailable: boolean,
  ) => {
    // API call to update
    try {
      await fetch("/api/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          isAvailable,
          startTime: "09:00",
          endTime: "20:00",
        }),
      });
      // Refresh logic would go here
    } catch (error) {
      console.error("Failed to update availability");
    }
  };

  if (status === "loading") return <div>Loading...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Manage Availability</h1>
        <button onClick={() => router.back()} className={styles.backButton}>
          Back
        </button>
      </header>

      <div className={styles.content}>
        <div className={styles.calendarSection}>
          <AvailabilityCalendar />
        </div>

        <div className={styles.instructions}>
          <h3>How it works</h3>
          <ul>
            <li>Select a date to manage availability</li>
            <li>Booked slots are automatically blocked</li>
            <li>You can block entire days for leave/holidays</li>
          </ul>

          <div className={styles.legend}>
            <div className={styles.legendItem}>
              <span className={styles.dotAvailable}></span> Available
            </div>
            <div className={styles.legendItem}>
              <span className={styles.dotBooked}></span> Booked
            </div>
            <div className={styles.legendItem}>
              <span className={styles.dotBlocked}></span> Blocked
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
