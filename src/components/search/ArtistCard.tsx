import Link from "next/link";
import { Icons } from "@/components/Icons";
import styles from "./ArtistCard.module.css";

interface ArtistCardProps {
  id: string;
  name: string;
  city: string;
  area: string | null;
  image: string | null;
  price: number | null;
  rating: number;
  reviews: number;
  expertise: string;
}

export default function ArtistCard({
  id,
  name,
  city,
  area,
  image,
  price,
  rating,
  reviews,
  expertise,
}: ArtistCardProps) {
  return (
    <Link href={`/artist/${id}`} className={styles.card}>
      <div className={styles.imageWrapper}>
        {image ? (
          <img src={image} alt={name} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>
            <Icons.User size={48} color="#9ca3af" />
          </div>
        )}
        <div className={styles.badge}>{expertise}</div>
      </div>

      <div className={styles.content}>
        <div className={styles.header}>
          <h3 className={styles.name}>{name}</h3>
          <div className={styles.rating}>
            <Icons.Star size={16} fill="#fbbf24" color="#fbbf24" />
            <span>{rating.toFixed(1)}</span>
            <span className={styles.reviews}>({reviews})</span>
          </div>
        </div>

        <p className={styles.location}>
          <Icons.MapPin size={14} />
          {area ? `${area}, ${city}` : city}
        </p>

        <div className={styles.footer}>
          <div>
            <p className={styles.priceLabel}>Starting from</p>
            <p className={styles.price}>
              ₹{price ? price.toLocaleString() : "On Request"}
            </p>
          </div>
          <button className={styles.bookBtn}>View Profile</button>
        </div>
      </div>
    </Link>
  );
}
