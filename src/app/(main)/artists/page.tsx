"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SearchFilters from "@/components/search/SearchFilters";
import ArtistGrid from "@/components/search/ArtistGrid";
import styles from "./page.module.css";

function ArtistsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchArtists = async () => {
      setLoading(true);
      try {
        // Construct query string from current URL params
        const queryString = searchParams.toString();
        const res = await fetch(`/api/artists/search?${queryString}`);
        const data = await res.json();

        if (data.artists) {
          setArtists(data.artists);
          setTotal(data.pagination.total);
        }
      } catch (error) {
        console.error("Error fetching artists:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchArtists();
  }, [searchParams]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Find Makeup Artists</h1>
        <p>Book the best artists for your special day</p>
      </div>

      <div className={styles.layout}>
        {/* Sidebar Filters */}
        <div className={styles.sidebar}>
          <SearchFilters />
        </div>

        {/* Main Grid */}
        <div className={styles.main}>
          <div className={styles.resultsBar}>
            <span>{total} Artists found</span>
            <select
              className={styles.sortSelect}
              defaultValue={searchParams.get("sort") || "Recommended"}
              onChange={(e) => {
                const params = new URLSearchParams(searchParams.toString());
                params.set("sort", e.target.value);
                router.push(`/artists?${params.toString()}`);
              }}
            >
              <option value="Recommended">Recommended</option>
              <option value="PriceLowHigh">Price: Low to High</option>
              <option value="PriceHighLow">Price: High to Low</option>
              <option value="Rating">Rating</option>
            </select>
          </div>

          <ArtistGrid artists={artists} loading={loading} />
        </div>
      </div>
    </div>
  );
}

export default function ArtistsPage() {
  return (
    <Suspense fallback={<div>Loading search...</div>}>
      <ArtistsContent />
    </Suspense>
  );
}
