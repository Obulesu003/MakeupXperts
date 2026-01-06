"use client";

import { Icons } from "@/components/Icons";
import styles from "./RecentActivity.module.css";

interface ActivityItem {
  id: string;
  type: "booking" | "user" | "review" | "system";
  message: string;
  time: string;
}

interface RecentActivityProps {
  activities?: ActivityItem[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  // Mock data if undefined
  const activityList = activities || [
    {
      id: "1",
      type: "booking",
      message: "Sarah J. booked Anjali Rao",
      time: "2 mins ago",
    },
    {
      id: "2",
      type: "user",
      message: "New Artist application: Priya M.",
      time: "15 mins ago",
    },
    {
      id: "3",
      type: "review",
      message: "5-star review for Sarah Lee",
      time: "1 hour ago",
    },
    {
      id: "4",
      type: "user",
      message: "New Customer: Rahul K.",
      time: "2 hours ago",
    },
    {
      id: "5",
      type: "booking",
      message: "Booking #1234 confirmed",
      time: "3 hours ago",
    },
  ];

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Recent Activity</h3>
      <div className={styles.list}>
        {activityList.map((item) => (
          <div key={item.id} className={styles.item}>
            <div className={`${styles.iconWrapper} ${styles[item.type]}`}>
              {item.type === "booking" && <Icons.Calendar size={16} />}
              {item.type === "user" && <Icons.People size={16} />}
              {item.type === "review" && <Icons.Star size={16} />}
              {item.type === "system" && <Icons.Settings size={16} />}
            </div>
            <div className={styles.content}>
              <p className={styles.message}>{item.message}</p>
              <span className={styles.time}>{item.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
