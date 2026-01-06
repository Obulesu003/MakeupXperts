import ArtistCard from "./ArtistCard";
import styles from "./ArtistGrid.module.css";
import SkeletonCard from "@/components/SkeletonCard";
import { Icons } from "@/components/Icons";

interface ArtistGridProps {
  artists: any[];
  loading: boolean;
}

export default function ArtistGrid({ artists, loading }: ArtistGridProps) {
  if (loading) {
    return (
      <div className={styles.grid}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (artists.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>
          <Icons.Search size={48} />
        </div>
        <h3>No artists found</h3>
        <p>Try adjusting your search criteria or date.</p>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {artists.map((artist) => (
        <ArtistCard key={artist.id} {...artist} />
      ))}
    </div>
  );
}
