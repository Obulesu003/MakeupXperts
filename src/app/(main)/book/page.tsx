"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import styles from "./page.module.css";
import Toast from "@/components/Toast";

// Service packages with pricing
const packages = [
  {
    id: "bridal",
    name: "Bridal Makeup",
    price: 15000,
    duration: "3-4 hours",
    includes: [
      "HD/Airbrush Makeup",
      "Hairstyling",
      "Draping Assistance",
      "Touch-up Kit",
    ],
  },
  {
    id: "party",
    name: "Party Makeup",
    price: 3500,
    duration: "1-2 hours",
    includes: ["Party Makeup", "Basic Hairstyling"],
  },
  {
    id: "hd",
    name: "HD Makeup",
    price: 4500,
    duration: "1.5-2 hours",
    includes: ["HD Makeup", "Hairstyling"],
  },
  {
    id: "airbrush",
    name: "Airbrush Makeup",
    price: 5500,
    duration: "2 hours",
    includes: ["Airbrush Makeup", "Professional Hairstyling"],
  },
  {
    id: "hair",
    name: "Hair Styling",
    price: 2000,
    duration: "1 hour",
    includes: ["Any Hairstyle", "Hair Accessories"],
  },
  {
    id: "mehndi",
    name: "Mehndi",
    price: 3000,
    duration: "2-3 hours",
    includes: ["Bridal Mehndi (Both Hands)", "Feet Design"],
  },
];

// Time slots
const timeSlots = [
  { id: "morning", label: "Morning", time: "8:00 AM - 11:00 AM" },
  { id: "afternoon", label: "Afternoon", time: "12:00 PM - 3:00 PM" },
  { id: "evening", label: "Evening", time: "4:00 PM - 7:00 PM" },
];

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const serviceParam = searchParams.get("service");
  const artistParam = searchParams.get("artistId");

  const [step, setStep] = useState(1);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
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

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!selectedPackage) {
        newErrors.package = "Please select a package";
      }
    }

    if (currentStep === 2) {
      if (!selectedDate) {
        newErrors.date = "Please select a date";
      } else {
        const selected = new Date(selectedDate);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        if (selected < tomorrow) {
          newErrors.date = "Please select a future date";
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

  // Pre-select package from URL
  useEffect(() => {
    if (serviceParam) {
      const pkg = packages.find(
        (p) => p.name.toLowerCase() === serviceParam.toLowerCase(),
      );
      if (pkg) setSelectedPackage(pkg.id);
    }
  }, [serviceParam]);

  const selectedPkg = packages.find((p) => p.id === selectedPackage);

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

  // Load Razorpay script
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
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

    try {
      // 1. Create Booking
      const bookingRes = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          artistId: artistParam || "default-artist-id", // TODO: Get from artist selection
          serviceType: selectedPkg?.name,
          eventDate: selectedDate,
          eventTime: timeString, // Send readable time string
          eventAddress: `${location.address}, ${location.locality}`,
          amount: selectedPkg?.price,
          notes: `Phone: ${location.phone}`,
        }),
      });

      const bookingData = await bookingRes.json();

      if (!bookingRes.ok) {
        throw new Error(bookingData.error || "Failed to create booking");
      }

      // 2. Load Razorpay
      const isLoaded = await loadRazorpay();
      if (!isLoaded) {
        throw new Error("Razorpay SDK failed to load");
      }

      // 3. Create Payment Order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bookingData.id, // ID from the newly created booking
          amount: selectedPkg?.price,
        }),
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        throw new Error(orderData.error || "Failed to create payment order");
      }

      // 4. Check for Mock Mode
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
          return;
        }

        setShowToast(true);
        setTimeout(() => {
          router.push("/customer/dashboard");
        }, 2000);
        return;
      }

      // 5. Initialize Razorpay Checkout (Real Mode)
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Makeup Xpert",
        description: `Payment for ${selectedPkg?.name}`,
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

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok) {
              setErrors({
                submit: "Payment verification failed. Please contact support.",
              });
              return;
            }

            setShowToast(true);
            setTimeout(() => {
              router.push("/customer/dashboard"); // Redirect to dashboard instead of home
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
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error: any) {
      console.error("Booking/Payment error:", error);
      setErrors({
        submit: error.message || "Failed to process request. Please try again.",
      });
      setIsSubmitting(false);
    }
  };

  const handleLocationChange = (field: string, value: string) => {
    setLocation({ ...location, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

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
          {["Package", "Date & Time", "Location", "Confirm"].map((label, i) => (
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

      {/* Step 1: Package Selection */}
      {step === 1 && (
        <section className={styles.stepContent}>
          <h1 className={styles.stepTitle}>Select Your Package</h1>
          <p className={styles.stepSubtitle}>
            Choose the service that best fits your needs
          </p>

          <div className={styles.packageGrid}>
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`${styles.packageCard} ${selectedPackage === pkg.id ? styles.selected : ""}`}
                onClick={() => setSelectedPackage(pkg.id)}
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
                <ul className={styles.packageIncludes}>
                  {pkg.includes.map((item, i) => (
                    <li key={i}>
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        fill="currentColor"
                      >
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
                {selectedPackage === pkg.id && (
                  <div className={styles.selectedBadge}>Selected</div>
                )}
              </div>
            ))}
          </div>

          <div className={styles.stepActions}>
            <button
              className={styles.nextButton}
              disabled={!selectedPackage}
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
            Select your preferred appointment slot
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
          <p className={styles.stepSubtitle}>Where should the artist come?</p>

          <div className={styles.locationForm}>
            <div className={styles.formGroup}>
              <label className={styles.fieldLabel}>Phone Number</label>
              <input
                type="tel"
                className={styles.textInput}
                placeholder="Enter your phone number"
                value={location.phone}
                onChange={(e) =>
                  setLocation({ ...location, phone: e.target.value })
                }
              />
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
      {step === 4 && selectedPkg && (
        <section className={styles.stepContent}>
          <h1 className={styles.stepTitle}>Confirm Your Booking</h1>
          <p className={styles.stepSubtitle}>
            Review your details before confirming
          </p>

          <div className={styles.confirmationCard}>
            <div className={styles.confirmSection}>
              <h3>Service</h3>
              <p className={styles.confirmValue}>{selectedPkg.name}</p>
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
              <div className={styles.priceRow}>
                <span>Service Charge</span>
                <span>₹{selectedPkg.price.toLocaleString()}</span>
              </div>
              <div className={styles.priceRow}>
                <span>Convenience Fee</span>
                <span>₹0</span>
              </div>
              <div className={`${styles.priceRow} ${styles.total}`}>
                <span>Total</span>
                <span>₹{selectedPkg.price.toLocaleString()}</span>
              </div>
            </div>

            <div className={styles.trustBadges}>
              <div className={styles.badge}>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                >
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" />
                </svg>
                <span>Verified Professional</span>
              </div>
              <div className={styles.badge}>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="currentColor"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                <span>Satisfaction Guaranteed</span>
              </div>
            </div>
          </div>

          <div className={styles.stepActions}>
            <button className={styles.backButton} onClick={() => setStep(3)}>
              Back
            </button>
            <button className={styles.confirmButton} onClick={handleSubmit}>
              Confirm Booking
            </button>
          </div>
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
