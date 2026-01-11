"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import dynamic from "next/dynamic";
import styles from "./Header.module.css";
const NotificationBell = dynamic(() => import("./NotificationBell"), { ssr: false });

const bangaloreLocations = [
  "Koramangala",
  "Indiranagar",
  "Whitefield",
  "HSR Layout",
  "BTM Layout",
  "JP Nagar",
  "Jayanagar",
  "Marathahalli",
  "Bellandur",
  "Electronic City",
  "Hebbal",
  "Yelahanka",
  "Malleswaram",
  "Rajajinagar",
  "Banashankari",
];

export default function Header() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    console.log("Header Session State:", {
      status,
      hasSession: !!session,
      role: session?.user?.role,
    });
  }, [session, status]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setIsScrolled(currentScrollY > 50);

      // Use functional update to check previous state if needed, or better, use a mutable ref for scroll tracking
      // But keeping it simple with functional updates for now to fix dependency loop
      setLastScrollY((prevLastScrollY) => {
        if (currentScrollY > prevLastScrollY && currentScrollY > 100) {
          setIsScrollingDown(true);
        } else {
          setIsScrollingDown(false);
        }
        return currentScrollY;
      });
    };

    // Throttle scroll event for better performance
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    document.body.style.overflow = !isMenuOpen ? "hidden" : "";
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    document.body.style.overflow = "";
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (selectedLocation) {
      params.set("location", selectedLocation);
    }
    router.push(`/artists?${params.toString()}`);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut({ callbackUrl: "/" });
  };

  const getDashboardLink = () => {
    if (!session) return "/login";
    if (session.user.role === "ADMIN") return "/admin";
    if (session.user.role === "ARTIST") return "/dashboard";
    return "/customer/dashboard";
  };

  const getUserInitials = () => {
    if (!session?.user?.name) return "U";
    return session.user.name.charAt(0).toUpperCase();
  };

  const handleBlur = (e: React.FocusEvent) => {
    // Only close if focus moves outside the dropdown container
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsProfileOpen(false);
    }
  };

  return (
    <>
      {/* Premium Top Bar */}
      <div
        className={`${styles.topBar} ${isScrollingDown ? styles.hidden : ""}`}
      >
        <div className={styles.topBarContainer}>
          <span className={styles.cityIndicator}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
            BANGALORE, INDIA
          </span>
          <span className={styles.tagline}>Elevate Your Beauty. Expertly.</span>
        </div>
      </div>

      {/* Premium Main Header */}
      <header
        className={`${styles.header} ${isScrolled ? styles.scrolled : ""} ${isScrollingDown ? styles.hidden : ""}`}
      >
        <div className={styles.container}>
          <Link href="/" className={styles.logo} onClick={closeMenu}>
            <Image
              src="/logo.png"
              alt="Makeup Xpert"
              width={85}
              height={85}
              style={{ objectFit: "contain" }}
              priority
            />
            <span className={styles.logoText}>Makeup Xpert</span>
          </Link>

          {/* Premium Search Bar */}
          <div className={styles.searchBar}>
            <div className={styles.searchField}>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="">All Locations</option>
                {bangaloreLocations.sort().map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>
            <button className={styles.searchButton} onClick={handleSearch}>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              Search
            </button>
          </div>

          <div className={styles.actions}>
            <Link href="/artists" className={styles.ctaButton}>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
              </svg>
              Find Artists
            </Link>

            <NotificationBell />

            {/* User Profile Dropdown */}
            {session ? (
              <div className={styles.profileDropdown} onBlur={handleBlur}>
                <button
                  className={styles.profileButton}
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                >
                  <div className={styles.avatar}>
                    {session.user.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        width={32}
                        height={32}
                        className={styles.avatarImage}
                      />
                    ) : (
                      getUserInitials()
                    )}
                  </div>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="currentColor"
                  >
                    <path d="M7 10l5 5 5-5z" />
                  </svg>
                </button>

                {isProfileOpen && (
                  <div className={styles.profileMenu}>
                    <div className={styles.profileHeader}>
                      <div className={styles.avatarLarge}>
                        {getUserInitials()}
                      </div>
                      <div className={styles.profileInfo}>
                        <p className={styles.profileName}>
                          {session.user.name}
                        </p>
                        <p className={styles.profileEmail}>
                          {session.user.email}
                        </p>
                        <span className={styles.roleBadge}>
                          {session.user.role}
                        </span>
                      </div>
                    </div>
                    <div className={styles.profileDivider}></div>
                    <Link
                      href={getDashboardLink()}
                      className={styles.profileMenuItem}
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        fill="currentColor"
                      >
                        <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
                      </svg>
                      Dashboard
                    </Link>
                    <Link
                      href={
                        session.user.role === "CUSTOMER"
                          ? "/customer/profile"
                          : (session.user as any).artistId
                            ? `/artists/${(session.user as any).artistId}`
                            : "/dashboard?tab=settings"
                      }
                      className={styles.profileMenuItem}
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        fill="currentColor"
                      >
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                      Profile
                    </Link>
                    <div className={styles.profileDivider}></div>
                    <button
                      className={styles.profileMenuItem}
                      onClick={handleSignOut}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        fill="currentColor"
                      >
                        <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
                      </svg>
                      {isSigningOut ? "Signing Out..." : "Sign Out"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className={styles.loginButton}>
                Login
              </Link>
            )}

            <button
              className={`${styles.menuButton} ${isMenuOpen ? styles.active : ""}`}
              onClick={toggleMenu}
              aria-label="Toggle menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div className={`${styles.menuOverlay} ${isMenuOpen ? styles.open : ""}`}>
        <div className={styles.menuContent}>
          <button className={styles.closeButton} onClick={closeMenu}>
            <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>

          <nav className={styles.mobileNav}>
            <Link href="/" onClick={closeMenu}>
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
              >
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
              </svg>
              Home
            </Link>
            <Link href="/artists" onClick={closeMenu}>
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
              >
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
              </svg>
              Find Artists
            </Link>
            <Link href="/about" onClick={closeMenu}>
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
              </svg>
              How It Works
            </Link>
            <Link href="/contact" onClick={closeMenu}>
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
              >
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
              Contact
            </Link>
            {session ? (
              <div className={styles.mobileAuthSection}>
                <div className={styles.mobileDivider}></div>
                <div className={styles.mobileUserProfile}>
                  <div className={styles.mobileUserAvatar}>
                    {session.user.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        width={40}
                        height={40}
                        className={styles.avatarImage}
                      />
                    ) : (
                      <div className={styles.avatarLarge}>
                        {getUserInitials()}
                      </div>
                    )}
                  </div>
                  <div className={styles.mobileUserInfo}>
                    <p className={styles.mobileUserName}>{session.user.name}</p>
                    <p className={styles.mobileUserEmail}>{session.user.email}</p>
                  </div>
                </div>
                
                <div className={styles.mobileUserLinks}>
                  <Link 
                    href={getDashboardLink()} 
                    className={styles.mobileUserLink}
                    onClick={closeMenu}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
                    </svg>
                    Dashboard
                  </Link>
                    <Link 
                    href={
                      session.user.role === "CUSTOMER"
                        ? "/customer/profile"
                        : (session.user as any).artistId
                          ? `/artists/${(session.user as any).artistId}`
                          : "/dashboard?tab=settings"
                    }
                    className={styles.mobileUserLink}
                    onClick={closeMenu}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                    My Profile
                  </Link>
                  <button 
                    className={styles.mobileSignOutBtn}
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                       <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
                    </svg>
                    {isSigningOut ? "Signing Out..." : "Sign Out"}
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.mobileAuthSection}>
                <div className={styles.mobileDivider}></div>
                <p className={styles.mobileAuthTitle}>Join Our Community</p>
                <div className={styles.mobileAuthGrid}>
                  <Link
                    href="/register/artist"
                    className={`${styles.mobileAuthBtn} ${styles.artistBtn}`}
                    onClick={closeMenu}
                  >
                    <span className={styles.btnIcon}>✨</span>
                    <span className={styles.btnText}>
                      <strong>Join as Artist</strong>
                      <small>Grow your business</small>
                    </span>
                  </Link>
                  
                  <Link
                    href="/register/customer"
                    className={`${styles.mobileAuthBtn} ${styles.customerBtn}`}
                    onClick={closeMenu}
                  >
                    <span className={styles.btnIcon}>💄</span>
                    <span className={styles.btnText}>
                      <strong>Join as Customer</strong>
                      <small>Book top artists</small>
                    </span>
                  </Link>
                </div>

                <Link href="/login" className={styles.mobileLoginLink} onClick={closeMenu}>
                  Already have an account? <strong>Login</strong>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}
