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
  // No mock data - use real data or empty
  const activityList = activities || [];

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
