"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import styles from "./page.module.css";
import Toast from "@/components/Toast";


// Interfaces for our dynamic booking system
interface ServiceItem {
  id: string;
  name: string;
  price: number;
  duration?: string;
  description?: string;
  category: "standard" | "custom";
}

interface SelectedService extends ServiceItem {
  pax: number;
}

// Time slots (Keeping static for now, could be dynamic later)
const timeSlots = [
  { id: "morning", label: "Morning", time: "8:00 AM - 11:00 AM" },
  { id: "afternoon", label: "Afternoon", time: "12:00 PM - 3:00 PM" },
  { id: "evening", label: "Evening", time: "4:00 PM - 7:00 PM" },
];

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const artistParam = searchParams.get("artistId");
  // const serviceParam = searchParams.get("service"); // We will ignore single service param now in favor of multi-select

  const [step, setStep] = useState(1);
  const [loadingArtist, setLoadingArtist] = useState(true);
  const [artist, setArtist] = useState<any>(null);
  const [availableServices, setAvailableServices] = useState<ServiceItem[]>([]);
  
  // Selection State
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);
  
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [location, setLocation] = useState({
    address: "",
    locality: "",
    phone: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Fetch Artist Data
  useEffect(() => {
    if (artistParam) {
      fetchArtistDetails(artistParam);
    } else {
      setErrors({ global: "No artist selected. Please go back and select an artist." });
      setLoadingArtist(false);
    }
  }, [artistParam]);

  const fetchArtistDetails = async (id: string) => {
    try {
      const res = await fetch(`/api/artists/public/${id}`);
      if (res.ok) {
        const data = await res.json();
        setArtist(data);
        normalizeServices(data);
      } else {
        setErrors({ global: "Artist not found." });
      }
    } catch (error) {
      console.error("Error fetching artist:", error);
      setErrors({ global: "Failed to load artist details." });
    } finally {
      setLoadingArtist(false);
    }
  };

  const normalizeServices = (data: any) => {
    const services: ServiceItem[] = [];

    // Standard Services
    if (data.bridalPackage) services.push({ id: "bridal", name: "Bridal Makeup Package", price: data.bridalPackage, category: "standard", duration: "3-4 hours" });
    if (data.bridalHD) services.push({ id: "bridal_hd", name: "Bridal HD Makeup", price: data.bridalHD, category: "standard", duration: "2-3 hours" });
    if (data.bridalAirbrush) services.push({ id: "bridal_airbrush", name: "Bridal Airbrush Makeup", price: data.bridalAirbrush, category: "standard", duration: "2-3 hours" });
    if (data.partyPackage) services.push({ id: "party", name: "Party Makeup", price: data.partyPackage, category: "standard", duration: "1-2 hours" });
    if (data.guestMakeup) services.push({ id: "guest", name: "Guest Makeup", price: data.guestMakeup, category: "standard", duration: "1-1.5 hours" });

    // Custom Services
    if (data.customServices) {
      let custom = [];
      try {
        custom = typeof data.customServices === 'string' ? JSON.parse(data.customServices) : data.customServices;
      } catch (e) { custom = []; }

      custom.forEach((s: any, idx: number) => {
        services.push({
          id: `custom_${idx}`,
          name: s.name,
          price: Number(s.price),
          description: s.description,
          category: "custom",
          duration: "Variable"
        });
      });
    }

    setAvailableServices(services);
  };

  // Helper: Manage Selection
  const toggleService = (service: ServiceItem) => {
    const exists = selectedServices.find(s => s.id === service.id);
    if (exists) {
      setSelectedServices(prev => prev.filter(s => s.id !== service.id));
    } else {
      setSelectedServices(prev => [...prev, { ...service, pax: 1 }]);
    }
  };

  const updatePax = (id: string, delta: number) => {
    setSelectedServices(prev => prev.map(s => {
      if (s.id === id) {
        const newPax = Math.max(1, s.pax + delta);
        return { ...s, pax: newPax };
      }
      return s;
    }));
  };

  const calculateTotal = () => {
    return selectedServices.reduce((sum, s) => sum + (s.price * s.pax), 0);
  };

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (selectedServices.length === 0) {
        newErrors.package = "Please select at least one service";
      }
    }

    if (currentStep === 2) {
      if (!selectedDate) {
        newErrors.date = "Please select a date";
      } else {
        const selected = new Date(selectedDate);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0); // Reset time for accurate comparison
        if (selected < tomorrow) {
          newErrors.date = "Please select a future date (at least 24h notice)";
        }
      }
      if (!selectedSlot) {
        newErrors.slot = "Please select a time slot";
      }
    }

    if (currentStep === 3) {
      if (!location.address.trim()) {
        newErrors.address = "Address is required";
      } else if (location.address.trim().length < 10) {
        newErrors.address = "Please enter a complete address";
      }
      if (!location.locality.trim()) {
        newErrors.locality = "Locality is required";
      }
      if (!location.phone.trim()) {
        newErrors.phone = "Phone number is required";
      } else if (!/^[6-9]\d{9}$/.test(location.phone.replace(/\s/g, ""))) {
        newErrors.phone = "Please enter a valid 10-digit phone number";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Get tomorrow's date as minimum
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
      setErrors({});
    }
  };

  // Pre-load Razorpay script on mount
  useEffect(() => {
    const loadScript = async () => {
      if ((window as any).Razorpay) return; // Already loaded
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    };
    loadScript();
  }, []);

  const cancelBooking = async (id: string) => {
    try {
      await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
    } catch (e) {
      console.error("Failed to cancel abandoned booking:", e);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) return;

    setIsSubmitting(true);
    setErrors({ submit: "" });

    // Find slot details
    const slotDetails = timeSlots.find((s) => s.id === selectedSlot);
    const timeString = slotDetails
      ? `${slotDetails.label} (${slotDetails.time})`
      : selectedSlot;

    // Construct detailed notes with breakdown
    const serviceBreakdown = selectedServices.map(s => `${s.name} x ${s.pax}`).join(", ");
    const totalAmount = calculateTotal();

    let currentBookingId: string | null = null;

    try {
      // 1. Create Booking
      const bookingRes = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          artistId: artistParam,
          serviceType: "Multiple Services", // Generic title for DB compatibility
          eventDate: selectedDate,
          eventTime: timeString, 
          eventAddress: `${location.address}, ${location.locality}`,
          amount: totalAmount,
          notes: `Phone: ${location.phone} | Details: ${serviceBreakdown}`,
        }),
      });

      const bookingData = await bookingRes.json();

      if (!bookingRes.ok) {
        throw new Error(bookingData.error || "Failed to create booking");
      }

      currentBookingId = bookingData.id;

      // 2. Create Payment Order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bookingData.id, 
          amount: totalAmount,
        }),
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        // Cancel booking if order creation fails (e.g. key missing)
        if (currentBookingId) await cancelBooking(currentBookingId);
        throw new Error(orderData.error || "Failed to create payment order");
      }

      // 3. Check for Mock Mode
      if (orderData.keyId === "mock_key_id") {
        console.warn("⚠️ Mock Payment Mode: Bypassing Razorpay SDK");
        // Direct verification for mock
        const verifyRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: orderData.orderId,
            razorpay_payment_id: `pay_mock_${Date.now()}`,
            razorpay_signature: "mock_signature",
            bookingId: bookingData.id,
          }),
        });

        if (!verifyRes.ok) {
          setErrors({ submit: "Mock payment verification failed." });
          if (currentBookingId) await cancelBooking(currentBookingId);
          return;
        }

        setShowToast(true);
        setTimeout(() => {
          router.push("/customer/dashboard");
        }, 2000);
        return;
      }

      // 4. Initialize Razorpay Checkout (Real Mode)
      if (!(window as any).Razorpay) {
        if (currentBookingId) await cancelBooking(currentBookingId);
        throw new Error("Payment gateway failed to load. Please refresh and try again.");
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Makeup Xpert",
        description: `Payment to ${artist?.fullName || 'Artist'}`,
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            // Verify Payment
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: bookingData.id,
              }),
            });

            if (!verifyRes.ok) {
              setErrors({
                submit: "Payment verification failed. Please contact support.",
              });
              // Don't cancel here immediately, maybe manual check needed?
              // Or user can retry?
              // Actually, if verification fails, the payment might have been debited.
              // So we DO NOT cancel automatically here.
              return;
            }

            setShowToast(true);
            setTimeout(() => {
              router.push("/customer/dashboard"); 
            }, 2000);
          } catch (error) {
            console.error("Payment verification error:", error);
            setErrors({ submit: "Payment processing failed" });
          }
        },
        prefill: {
          name: session?.user?.name || "",
          email: session?.user?.email || "",
          contact: location.phone,
        },
        theme: {
          color: "#d4af37",
        },
        modal: {
            ondismiss: function() {
                setIsSubmitting(false);
                // User closed the popup without paying -> Cancel the temporary booking
                if (currentBookingId) cancelBooking(currentBookingId);
                setErrors({ submit: "Payment cancelled. Booking was not confirmed." });
            }
        }
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
    } catch (error: any) {
      console.error("Booking/Payment error:", error);
      // Clean up if we have a pending booking and it wasn't handled above
      if (currentBookingId && !error.message.includes("Payment gateway")) {
         // Avoid double cancel if we already did it
      }
      
      const msg = error.message || "Failed to process request. Please try again.";
      setErrors({
        submit: msg,
      });
      // Explicit alert because user might miss the text at bottom
      alert(`Booking Error: ${msg}\n\n(If this persists, please contact support)`);
      setIsSubmitting(false);
    }
  };

  const handleLocationChange = (field: string, value: string) => {
    setLocation({ ...location, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  if (loadingArtist && artistParam) {
    return <div className={styles.loading}>Loading artist details...</div>;
  }

  if (errors.global) {
    return (
      <div className={styles.bookingPage}>
         <div className={styles.container}>
            <h1>Oops!</h1>
            <p>{errors.global}</p>
            <Link href="/artists" className={styles.backButton}>Find other artists</Link>
         </div>
      </div>
    );
  }

  return (
    <div className={styles.bookingPage}>
      {/* Progress Bar */}
      <div className={styles.progressBar}>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
        <div className={styles.steps}>
          {["Services", "Date", "Location", "Pay"].map((label, i) => (
            <div
              key={i}
              className={`${styles.stepDot} ${step > i ? styles.completed : ""} ${step === i + 1 ? styles.active : ""}`}
            >
              <span className={styles.stepNumber}>{i + 1}</span>
              <span className={styles.stepLabel}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Service Selection */}
      {step === 1 && (
        <section className={styles.stepContent}>
          <h1 className={styles.stepTitle}>Select Services</h1>
          <p className={styles.stepSubtitle}>
            Booking for <strong style={{ color: "#d4af37" }}>{artist?.fullName}</strong>
          </p>
          {errors.package && <div className={styles.errorBanner}>{errors.package}</div>}

          <div className={styles.packageGrid}>
            {availableServices.length === 0 ? <p>This artist has no services listed available for booking online.</p> : 
             availableServices.map((pkg) => {
               const isSelected = selectedServices.find(s => s.id === pkg.id);
               return (
                <div
                  key={pkg.id}
                  className={`${styles.packageCard} ${isSelected ? styles.selected : ""}`}
                  onClick={() => toggleService(pkg)}
                  style={{ cursor: "pointer", position: "relative" }}
                >
                  <div className={styles.packageHeader}>
                    <h3 className={styles.packageName}>{pkg.name}</h3>
                    <span className={styles.packageDuration}>{pkg.duration}</span>
                  </div>
                  <div className={styles.packagePrice}>
                    <span className={styles.priceSymbol}>₹</span>
                    <span className={styles.priceValue}>
                      {pkg.price.toLocaleString()}
                    </span>
                  </div>
                  {pkg.description && (
                    <p style={{ fontSize: "0.85rem", color: "#aaa", margin: "0.5rem 0" }}>
                      {pkg.description}
                    </p>
                  )}
                  
                  {isSelected && (
                    <div className={styles.selectedBadge}>Selected</div>
                  )}

                  {/* Pax Counter - Only show if selected */}
                  {isSelected && (
                    <div 
                      className={styles.paxCounter} 
                      onClick={(e) => e.stopPropagation()} 
                      style={{ marginTop: "1rem", display: "flex", alignItems: "center", gap: "10px", background: "rgba(0,0,0,0.5)", padding: "5px", borderRadius: "4px" }}
                    >
                      <button 
                        onClick={() => updatePax(pkg.id, -1)}
                        style={{ background: "#444", border: "none", color: "white", width: "24px", height: "24px", borderRadius: "50%", cursor: "pointer" }}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: "bold", fontSize: "14px" }}>{isSelected.pax} Person(s)</span>
                      <button 
                        onClick={() => updatePax(pkg.id, 1)}
                        style={{ background: "#d4af37", border: "none", color: "black", width: "24px", height: "24px", borderRadius: "50%", cursor: "pointer" }}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className={styles.stepActions}>
            <div style={{ marginRight: "auto", fontWeight: "bold", fontSize: "1.2rem" }}>
                Total: ₹{calculateTotal().toLocaleString()}
            </div>
            <button
              className={styles.nextButton}
              disabled={selectedServices.length === 0}
              onClick={() => setStep(2)}
            >
              Continue
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Date & Time Selection */}
      {step === 2 && (
        <section className={styles.stepContent}>
          <h1 className={styles.stepTitle}>Choose Date & Time</h1>
          <p className={styles.stepSubtitle}>
            When do you need the service?
          </p>

          <div className={styles.dateTimeGrid}>
            <div className={styles.dateSection}>
              <label className={styles.fieldLabel}>Select Date</label>
              <input
                type="date"
                className={styles.dateInput}
                min={minDate}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker()}
              />
              {errors.date && <span style={{color: "tomato", fontSize: "0.8rem"}}>{errors.date}</span>}
            </div>

            <div className={styles.timeSection}>
              <label className={styles.fieldLabel}>Select Time Slot</label>
              <div className={styles.timeSlots}>
                {timeSlots.map((slot) => (
                  <button
                    key={slot.id}
                    className={`${styles.timeSlot} ${selectedSlot === slot.id ? styles.selected : ""}`}
                    onClick={() => setSelectedSlot(slot.id)}
                  >
                    <span className={styles.slotLabel}>{slot.label}</span>
                    <span className={styles.slotTime}>{slot.time}</span>
                  </button>
                ))}
              </div>
              {errors.slot && <span style={{color: "tomato", fontSize: "0.8rem"}}>{errors.slot}</span>}
            </div>
          </div>

          <div className={styles.stepActions}>
            <button className={styles.backButton} onClick={() => setStep(1)}>
              Back
            </button>
            <button
              className={styles.nextButton}
              disabled={!selectedDate || !selectedSlot}
              onClick={() => setStep(3)}
            >
              Continue
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Location */}
      {step === 3 && (
        <section className={styles.stepContent}>
          <h1 className={styles.stepTitle}>Service Location</h1>
          <p className={styles.stepSubtitle}>Where should {artist?.fullName} come?</p>

          <div className={styles.locationForm}>
            <div className={styles.formGroup}>
              <label className={styles.fieldLabel}>Phone Number</label>
              <input
                type="tel"
                className={styles.textInput}
                placeholder="Enter 10-digit mobile number"
                value={location.phone}
                maxLength={10}
                pattern="[0-9]*"
                inputMode="numeric"
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setLocation({ ...location, phone: val });
                }}
              />
               {errors.phone && <span style={{color: "tomato", fontSize: "0.8rem"}}>{errors.phone}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.fieldLabel}>Locality / Area</label>
              <input
                type="text"
                className={styles.textInput}
                placeholder="e.g., Koramangala, Indiranagar"
                value={location.locality}
                onChange={(e) =>
                  setLocation({ ...location, locality: e.target.value })
                }
              />
               {errors.locality && <span style={{color: "tomato", fontSize: "0.8rem"}}>{errors.locality}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.fieldLabel}>Full Address</label>
              <textarea
                className={styles.textArea}
                placeholder="Enter your complete address"
                rows={3}
                value={location.address}
                onChange={(e) =>
                  setLocation({ ...location, address: e.target.value })
                }
              />
               {errors.address && <span style={{color: "tomato", fontSize: "0.8rem"}}>{errors.address}</span>}
            </div>
          </div>

          <div className={styles.stepActions}>
            <button className={styles.backButton} onClick={() => setStep(2)}>
              Back
            </button>
            <button
              className={styles.nextButton}
              disabled={
                !location.phone || !location.locality || !location.address
              }
              onClick={() => setStep(4)}
            >
              Review Booking
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </section>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && (
        <section className={styles.stepContent}>
          <h1 className={styles.stepTitle}>Confirm Your Booking</h1>
          <p className={styles.stepSubtitle}>
            Review your details before confirming
          </p>

          <div className={styles.confirmationCard}>
            <div className={styles.confirmSection}>
              <h3>Selected Services</h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {selectedServices.map(s => (
                   <li key={s.id} className={styles.confirmValue} style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{s.name} x {s.pax}</span>
                      <span>₹{(s.price * s.pax).toLocaleString()}</span>
                   </li>
                ))}
              </ul>
            </div>

            <div className={styles.confirmSection}>
              <h3>Date & Time</h3>
              <p className={styles.confirmValue}>
                {new Date(selectedDate).toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <p className={styles.confirmSubvalue}>
                {timeSlots.find((s) => s.id === selectedSlot)?.time}
              </p>
            </div>

            <div className={styles.confirmSection}>
              <h3>Location</h3>
              <p className={styles.confirmValue}>{location.locality}</p>
              <p className={styles.confirmSubvalue}>{location.address}</p>
            </div>

            <div className={styles.confirmSection}>
              <h3>Contact</h3>
              <p className={styles.confirmValue}>{location.phone}</p>
            </div>

            <div className={styles.priceBreakdown}>
              <div className={`${styles.priceRow} ${styles.total}`}>
                <span>Total Amount</span>
                <span>₹{calculateTotal().toLocaleString()}</span>
              </div>
            </div>

            <div className={styles.trustBadges}>
              <div className={styles.badge}>
                <span>Verified Professional</span>
              </div>
              <div className={styles.badge}>
                <span>Satisfaction Guaranteed</span>
              </div>
            </div>
          </div>

          <div className={styles.stepActions}>
            <button className={styles.backButton} onClick={() => setStep(3)}>
              Back
            </button>
            <button className={styles.confirmButton} onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Processing..." : "Pay & Confirm Booking"}
            </button>
          </div>
          {errors.submit && <div style={{ color: "red", marginTop: "10px", textAlign: "center" }}>{errors.submit}</div>}
        </section>
      )}

      {/* Back to Home */}
      <div className={styles.backLink}>
        <Link href="/">← Back to Home</Link>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <Toast
          message="🎉 Booking confirmed! You will receive a confirmation SMS shortly."
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className={styles.loading}>Loading...</div>}>
      <BookingContent />
    </Suspense>
  );
}
