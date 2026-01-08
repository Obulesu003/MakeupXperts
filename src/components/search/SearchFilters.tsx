"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./SearchFilters.module.css";

export default function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState({
    city: searchParams.get("city") || "",
    service: searchParams.get("service") || "",
    date: searchParams.get("date") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
  });

  const [isOpen, setIsOpen] = useState(false); // Mobile toggle state

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (filters.city) params.set("city", filters.city);
    if (filters.service) params.set("service", filters.service);
    if (filters.date) params.set("date", filters.date);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);

    router.push(`/artists?${params.toString()}`);
  };

  return (
    <aside className={styles.filters}>
      <div className={styles.mobileHeader}>
        <h3>Filters</h3>
        <button 
          className={styles.toggleBtn}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "Hide Check" : "Show Filters"}
        </button>
      </div>

      <div className={`${styles.filterContent} ${isOpen ? styles.show : ""}`}>
        <div className={styles.group}>
        <label>Location</label>
        <div className={styles.autocompleteWrapper}>
          <input
            type="text"
            name="city"
            placeholder="Search Area (e.g. Koramangala)"
            value={filters.city}
            onChange={handleChange}
            autoComplete="off"
            list="bangalore-locations"
          />
          <datalist id="bangalore-locations">
            {[
            "BTM Layout", "Banashankari", "Banaswadi", "Bannerghatta Road", "Basavanagudi", "Bellandur",
            "Benson Town", "Bommanahalli", "Brigade Road", "CV Raman Nagar", "Commercial Street",
            "Cooke Town", "Cunningham Road", "Domlur", "Electronic City", "Frazer Town", "HBR Layout",
            "HRBR Layout", "HSR Layout", "Hebbal", "Hennur", "Horamavu", "Indiranagar", "JP Nagar",
            "Jakkur", "Jalahalli", "Jayanagar", "KR Puram", "Kalyan Nagar", "Kammanahalli", "Kengeri", 
            "Koramangala", "Kumaraswamy Layout", "Langford Town", "Lavelle Road", "MG Road", "Mahadevapura",
            "Majestic", "Malleshwaram", "Marathahalli", "Mathikere", "Mysore Road", "Nagarbhavi",
            "New BEL Road", "Old Airport Road", "Peenya", "RT Nagar", "Rajajinagar", "Rajarajeshwari Nagar",
            "Ramamurthy Nagar", "Richmond Town", "Sadashivnagar", "Sahakara Nagar", "Sanjaynagar",
            "Sarjapur Road", "Seshadripuram", "Shanthinagar", "Shivajinagar", "Ulsoor", "Vasanth Nagar",
            "Vidyaranyapura", "Vijayanagar", "Whitefield", "Wilson Garden", "Yelahanka", "Yeshwanthpur"
            ].map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        </div>
      </div>

      <div className={styles.group}>
        <label>Service Type</label>
        <select name="service" value={filters.service} onChange={handleChange}>
          <option value="">All Services</option>
          <option value="bridal">Bridal Makeup</option>
          <option value="party">Party Makeup</option>
          <option value="hd">HD Makeup</option>
          <option value="airbrush">Airbrush</option>
          <option value="mehndi">Mehndi Design</option>
          <option value="draping">Saree Draping</option>
          <option value="hair">Hairstyling</option>
        </select>
      </div>

      <div className={styles.group}>
        <label>Date (Check Availability)</label>
        <input
          type="date"
          name="date"
          value={filters.date}
          onChange={handleChange}
        />
      </div>

      <div className={styles.group}>
        <label>Price Range (₹)</label>
        <div className={styles.priceInputs}>
          <input
            type="number"
            name="minPrice"
            placeholder="Min"
            value={filters.minPrice}
            onChange={handleChange}
          />
          <span>-</span>
          <input
            type="number"
            name="maxPrice"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={handleChange}
          />
        </div>
      </div>

      <button className={styles.applyBtn} onClick={applyFilters}>
        Apply Filters
      </button>

      </div>
    </aside>
  );
}
