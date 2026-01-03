'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './page.module.css';
import { Icons } from '@/components/Icons';
import SkeletonCard from '@/components/SkeletonCard';

// Filter options (kept static for now, could be dynamic)
const locations = [
  { value: '', label: 'All Areas' },
  { value: 'Koramangala', label: 'Koramangala' },
  { value: 'Indiranagar', label: 'Indiranagar' },
  { value: 'Whitefield', label: 'Whitefield' },
  { value: 'HSR Layout', label: 'HSR Layout' },
  { value: 'JP Nagar', label: 'JP Nagar' },
  { value: 'BTM Layout', label: 'BTM Layout' },
  // ... more
];

const services = [
  { value: '', label: 'All Services' },
  { value: 'Bridal Makeup', label: 'Bridal Makeup' },
  { value: 'Party Makeup', label: 'Party Makeup' },
  { value: 'HD Makeup', label: 'HD Makeup' },
  { value: 'Airbrush Makeup', label: 'Airbrush Makeup' },
  { value: 'Hair Styling', label: 'Hair Styling' },
  { value: 'Mehndi', label: 'Mehndi' },
];

export default function ArtistsPage() {
  const [artists, setArtists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    totalPages: 1,
    total: 0
  });

  const [filters, setFilters] = useState({
    location: '',
    service: '',
    priceRange: '',
    search: '',
    sortBy: 'featured',
  });

  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 500);
    return () => clearTimeout(timer);
  }, [filters.search]);

  // Reset pagination when filters change (except search which is handled by duplicate effect otherwise)
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
    setArtists([]); // Clear list on filter change
    setLoading(true);
    fetchArtists(1, true);
  }, [filters.location, filters.service, filters.sortBy, debouncedSearch]);


  const fetchArtists = async (page: number, replace: boolean = false) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        sort: filters.sortBy,
        location: filters.location,
        service: filters.service,
        search: debouncedSearch
      });

      const res = await fetch(`/api/artists?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        
        if (replace) {
          setArtists(data.artists);
        } else {
          setArtists(prev => [...prev, ...data.artists]);
        }
        
        setPagination(prev => ({
          ...prev,
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
          total: data.pagination.total
        }));
      }
    } catch (error) {
      console.error('Error fetching artists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    const nextPage = pagination.page + 1;
    fetchArtists(nextPage, false);
  };

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.container}>
          <span className={styles.label}>Discover</span>
          <h1 className={styles.title}>
            <span className={styles.outlined}>FIND YOUR</span>
            <span className={styles.filled}>PERFECT ARTIST</span>
          </h1>
          <p className={styles.subtitle}>
            Browse verified makeup professionals near you
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className={styles.main}>
        <div className={styles.container}>
          {/* Filters */}
          <div className={styles.filters}>
            <div className={styles.filterGroup}>
              <label>Area</label>
              <select 
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
              >
                {locations.map(location => (
                  <option key={location.value} value={location.value}>{location.label}</option>
                ))}
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Service</label>
              <select 
                value={filters.service}
                onChange={(e) => setFilters({...filters, service: e.target.value})}
              >
                {services.map(service => (
                  <option key={service.value} value={service.value}>{service.label}</option>
                ))}
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Search</label>
              <input 
                type="text" 
                placeholder="Search by name..." 
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />
            </div>
             <div className={styles.filterGroup}>
              <label>Sort By</label>
               <select 
                value={filters.sortBy}
                onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
              >
                <option value="featured">Featured</option>
                <option value="rating">Rating</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="experience">Experience</option>
              </select>
            </div>
          </div>

          {/* Results Info */}
          <div className={styles.resultsInfo}>
             {!loading && <span>{pagination.total} artists found</span>}
          </div>

          {/* Artists Grid */}
          <div className={styles.grid}>
             {loading && artists.length === 0 ? (
               // Initial Skeleton Loading
               Array.from({ length: 8 }).map((_, i) => (
                  <div key={i}><SkeletonCard /></div>
               ))
             ) : (
                artists.map((artist) => (
                  <Link 
                    key={artist.id} 
                    href={`/artists/${artist.id}`}
                    className={`${styles.card} ${artist.featured ? styles.featured : ''}`}
                  >
                    {artist.featured && <span className={styles.featuredBadge}>Featured</span>}
                    <div className={styles.cardImage}>
                      {artist.profilePicture ? (
                         <Image 
                           src={artist.profilePicture} 
                           alt={artist.fullName} 
                           className={styles.cardImg}
                           fill
                           sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                         />
                      ) : (
                        <div className={styles.placeholder}>
                          {artist.fullName.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className={styles.cardContent}>
                      <h3 className={styles.cardName}>{artist.fullName}</h3>
                      <div className={styles.cardRating}>
                        <span className={styles.stars}>★ {artist.avgRating.toFixed(1)}</span>
                        <span className={styles.reviews}>({artist.totalReviews} reviews)</span>
                      </div>
                      {artist.hasBooked && (
                        <div className={styles.bookedBadge}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width: 14, height: 14, marginRight: 4}}>
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                          Booked Before
                        </div>
                      )}
                      <div className={styles.cardMeta}>
                        <span className={styles.city}>{artist.city}</span>
                        <span className={styles.experience}>{artist.experience}+ years</span>
                      </div>
                      <div className={styles.cardExpertise}>
                        {artist.expertise.split(', ').slice(0, 2).map((exp: string) => (
                          <span key={exp} className={styles.tag}>{exp}</span>
                        ))}
                      </div>
                      <div className={styles.cardPrice}>
                        Starting at <strong>{artist.bridalPackage ? `₹${artist.bridalPackage.toLocaleString()}` : 'Ask'}</strong>
                      </div>
                      <span className={styles.viewProfile}>View Profile →</span>
                    </div>
                  </Link>
                ))
             )}
          </div>
          
           {artists.length === 0 && !loading && (
             <div className={styles.emptyState}>
               <p>No artists found matching your criteria.</p>
             </div>
           )}

          {/* Load More */}
          {pagination.page < pagination.totalPages && (
            <div className={styles.loadMore}>
              <button onClick={handleLoadMore} className={styles.btnOutline}>
                {loading ? 'Loading...' : 'Load More Artists'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
