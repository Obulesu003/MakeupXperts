import { useState } from "react";
import styles from "./ReviewForm.module.css";

interface ReviewFormProps {
  bookingId: string;
  artistId: string;
  artistName: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ReviewForm({
  bookingId,
  artistId,
  artistName,
  onSuccess,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, artistId, rating, comment }),
      });

      if (!res.ok) throw new Error("Failed to submit review");
      onSuccess();
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h3>Rate your experience with {artistName}</h3>

      <div className={styles.starContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`Rate ${star} stars`}
            className={`${styles.starBtn} ${(hoveredRating || rating) >= star ? styles.filled : ""}`}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            onClick={() => setRating(star)}
          >
            ★
          </button>
        ))}
      </div>

      <div className={styles.ratingLabel}>
        {rating > 0 && (
          <span>
            {["Poor", "Fair", "Good", "Very Good", "Excellent"][rating - 1]}
          </span>
        )}
      </div>

      <textarea
        className={styles.textarea}
        placeholder="Share details of your own experience..."
        aria-label="Review comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={4}
      />

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <button type="button" onClick={onCancel} className={styles.cancelBtn}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={styles.submitBtn}
        >
          {isSubmitting ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </form>
  );
}
