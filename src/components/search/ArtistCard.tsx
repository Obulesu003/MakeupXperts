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
  // Split expertise into tags (max 2)
  const expertiseTags = expertise
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const displayTags = expertiseTags.slice(0, 2);
  const moreCount = expertiseTags.length - 2;

  return (
    <Link href={`/artists/${id}`} className={styles.card}>
      <div className={styles.imageWrapper}>
        {image ? (
          <img src={image} alt={name} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>
            <Icons.User size={40} className={styles.placeholderIcon} />
          </div>
        )}
        <div className={styles.overlay} />
        
        {/* Badges Container */}
        <div className={styles.badgesContainer}>
           {displayTags.map((tag, i) => (
             <span key={i} className={styles.badge}>
               {tag}
             </span>
           ))}
           {moreCount > 0 && (
             <span className={styles.moreBadge}>+{moreCount}</span>
           )}
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.headerTop}>
             <h3 className={styles.name}>{name}</h3>
             <div className={styles.ratingBadge}>
                <Icons.Star size={12} fill="currentColor" />
                <span>{rating.toFixed(1)}</span>
             </div>
          </div>
          <p className={styles.location}>
            <Icons.MapPin size={12} />
            {area ? `${area}, ${city}` : city}
          </p>
        </div>

        <div className={styles.divider} />

        <div className={styles.footer}>
          <div className={styles.priceContainer}>
            <span className={styles.priceLabel}>Starts from</span>
            <span className={styles.price}>
              {price ? `₹${price.toLocaleString()}` : "Ask Price"}
            </span>
          </div>
          <div className={styles.actionIcon}>
             <Icons.ArrowRight size={20} />
          </div>
        </div>
      </div>
    </Link>
  );
}
