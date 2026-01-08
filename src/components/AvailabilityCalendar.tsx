"use client";

import { useState, useEffect } from "react";
import styles from "./AvailabilityCalendar.module.css";

interface Props {
  artistId?: string; // If provided, read-only mode for customers
  onSelectSlot?: (date: string, time: string) => void;
}

export default function AvailabilityCalendar({
  artistId,
  onSelectSlot,
}: Props) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [availability, setAvailability] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Constants
  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
  ).getDate();
  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1,
  ).getDay();
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
    "07:00 PM",
    "08:00 PM",
  ];

  useEffect(() => {
    fetchAvailability();
  }, [currentDate.getMonth(), artistId]);

  const fetchAvailability = async () => {
    try {
      const url = artistId
        ? `/api/availability?artistId=${artistId}`
        : `/api/availability`; // Fetch own if no ID

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setAvailability(data.availability || []);
        setBookings(data.bookings || []);
      }
    } catch (error) {
      console.error("Error fetching availability:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  const isDateBooked = (dateStr: string) => {
    // Check if fully booked (simplified logic for now)
    return false;
  };

  const isSlotBooked = (dateStr: string, slot: string) => {
    return bookings.some((b) => {
      const bDate = new Date(b.eventDate).toISOString().split("T")[0];
      return bDate === dateStr && b.eventTime === slot;
    });
  };

  const handleDateClick = (day: number) => {
    const date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day,
    );
    const dateStr = date.toISOString().split("T")[0];

    // Can't select past dates
    if (date < new Date(new Date().setHours(0, 0, 0, 0))) return;

    setSelectedDate(dateStr);
  };

  const renderCalendarDays = () => {
    const days = [];

    // Empty slots for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className={styles.emptyDay}></div>);
    }

    // Days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day,
      );
      const dateStr = date.toISOString().split("T")[0];
      const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));
      const isSelected = selectedDate === dateStr;

      // Check custom availability
      const customAvail = availability.find(
        (a) => new Date(a.date).toISOString().split("T")[0] === dateStr,
      );

      const isUnavailable = customAvail && !customAvail.isAvailable;

      days.push(
        <button
          key={day}
          type="button"
          className={`
            ${styles.day} 
            ${isPast ? styles.disabled : ""} 
            ${isSelected ? styles.selected : ""}
            ${isUnavailable ? styles.unavailable : ""}
          `}
          onClick={() => !isPast && !isUnavailable && handleDateClick(day)}
          disabled={isPast}
          aria-label={`${date.toDateString()}${isUnavailable ? ", unavailable" : ""}`}
          aria-selected={isSelected}
          aria-disabled={isUnavailable}
        >
          {day}
          {isUnavailable && <span className={styles.dot}></span>}
        </button>,
      );
    }

    return days;
  };

  return (
    <div className={styles.calendarContainer}>
      <div className={styles.header}>
        <button onClick={handlePrevMonth}>&lt;</button>
        <h3>
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <button onClick={handleNextMonth}>&gt;</button>
      </div>

      <div className={styles.weekdays}>
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>

      <div className={styles.daysGrid}>{renderCalendarDays()}</div>

      {selectedDate && (
        <div className={styles.slotsContainer}>
          <h4>Available Slots for {new Date(selectedDate).toDateString()}</h4>
          <div className={styles.slotsGrid}>
            {timeSlots.map((slot) => {
              const booked = isSlotBooked(selectedDate, slot);
              return (
                <button
                  key={slot}
                  className={`${styles.slot} ${booked ? styles.booked : ""}`}
                  disabled={booked}
                  onClick={() =>
                    onSelectSlot && onSelectSlot(selectedDate, slot)
                  }
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
