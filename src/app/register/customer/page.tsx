'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';
import { BANGALORE_LOCATIONS, OCCASIONS } from '@/lib/constants';

type Step = 1 | 2 | 3 | 4 | 5;

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    occasions: [] as string[],
    referralSource: '',
  });

  // OTP states
  const [emailOtp, setEmailOtp] = useState(['', '', '', '', '', '']);
  const [phoneOtp, setPhoneOtp] = useState(['', '', '', '', '', '']);
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const emailOtpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneOtpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend timer countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleOtpChange = (
    index: number,
    value: string,
    type: 'email' | 'phone'
  ) => {
    const otpArray = type === 'email' ? [...emailOtp] : [...phoneOtp];
    const setOtp = type === 'email' ? setEmailOtp : setPhoneOtp;
    const refs = type === 'email' ? emailOtpRefs : phoneOtpRefs;

    if (value.length <= 1) {
      otpArray[index] = value;
      setOtp(otpArray);

      // Auto-focus next input
      if (value && index < 5) {
        refs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent,
    type: 'email' | 'phone'
  ) => {
    const refs = type === 'email' ? emailOtpRefs : phoneOtpRefs;
    const otpArray = type === 'email' ? emailOtp : phoneOtp;

    if (e.key === 'Backspace' && !otpArray[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const sendOtp = async (type: 'EMAIL' | 'PHONE') => {
    setError('');
    setLoading(true);

    try {
      const identifier = type === 'EMAIL' ? formData.email : formData.phone;
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, type }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(data.message);
        setResendTimer(60);
      } else {
        setError(data.error || 'Failed to send OTP');
      }
    } catch {
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (type: 'EMAIL' | 'PHONE') => {
    setError('');
    setLoading(true);

    try {
      const identifier = type === 'EMAIL' ? formData.email : formData.phone;
      const otp = type === 'EMAIL' ? emailOtp.join('') : phoneOtp.join('');

      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, type, otp }),
      });

      const data = await res.json();

      if (data.success) {
        if (type === 'EMAIL') {
          setEmailVerified(true);
          setSuccess('Email verified successfully!');
          setTimeout(() => {
            setCurrentStep(3);
            setSuccess('');
          }, 1000);
        } else {
          setPhoneVerified(true);
          setSuccess('Phone verified successfully!');
          setTimeout(() => {
            setCurrentStep(5);
            setSuccess('');
          }, 1000);
        }
      } else {
        setError(data.error || 'Invalid OTP');
      }
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill all required fields');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    
    // Send email OTP and move to step 2
    await sendOtp('EMAIL');
    if (!error) {
      setCurrentStep(2);
    }
  };

  const handleStep3Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.phone || !formData.location) {
      setError('Please fill all required fields');
      return;
    }
    
    // Send phone OTP and move to step 4
    await sendOtp('PHONE');
    if (!error) {
      setCurrentStep(4);
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          fullName: formData.name,
          phone: formData.phone,
          location: formData.location,
          occasions: formData.occasions,
          referralSource: formData.referralSource,
          role: 'CUSTOMER',
          emailVerified: emailVerified,
          phoneVerified: phoneVerified,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/login?registered=true');
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleOccasion = (id: string) => {
    setFormData(prev => ({
      ...prev,
      occasions: prev.occasions.includes(id)
        ? prev.occasions.filter(o => o !== id)
        : [...prev.occasions, id]
    }));
  };

  const renderOtpInput = (type: 'email' | 'phone') => {
    const otp = type === 'email' ? emailOtp : phoneOtp;
    const refs = type === 'email' ? emailOtpRefs : phoneOtpRefs;

    return (
      <div className={styles.otpContainer}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={el => { refs.current[index] = el; }}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) => handleOtpChange(index, e.target.value.replace(/\D/g, ''), type)}
            onKeyDown={(e) => handleOtpKeyDown(index, e, type)}
            className={styles.otpInput}
            autoFocus={index === 0}
          />
        ))}
      </div>
    );
  };

  const renderProgressBar = () => (
    <div className={styles.progressBar}>
      {[1, 2, 3, 4, 5].map((step) => (
        <div
          key={step}
          className={`${styles.progressStep} ${currentStep >= step ? styles.active : ''} ${currentStep > step ? styles.completed : ''}`}
        >
          <div className={styles.progressDot}>
            {currentStep > step ? '✓' : step}
          </div>
          <span className={styles.progressLabel}>
            {step === 1 && 'Details'}
            {step === 2 && 'Email OTP'}
            {step === 3 && 'Phone'}
            {step === 4 && 'Phone OTP'}
            {step === 5 && 'Preferences'}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.backgroundGlow} />
      
      <div className={styles.content}>
        {/* Header */}
        <div className={styles.header}>
          <Link href="/register" className={styles.backLink}>
            ← Back
          </Link>
          <span className={styles.badge}>Customer Registration</span>
          <h1 className={styles.title}>Create Your Account</h1>
          <p className={styles.subtitle}>Join Bangalore&apos;s premier makeup artist platform</p>
        </div>

        {/* Progress Bar */}
        {renderProgressBar()}

        {/* Form Card */}
        <div className={styles.formCard}>
          {error && <div className={styles.error}>{error}</div>}
          {success && <div className={styles.success}>{success}</div>}

          {/* Step 1: Basic Details */}
          {currentStep === 1 && (
            <form onSubmit={handleStep1Submit} className={styles.stepContent}>
              <h2 className={styles.stepTitle}>Personal Information</h2>
              
              <div className={styles.formGroup}>
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Create Password *</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min. 8 characters"
                  minLength={8}
                  required
                />
                <span className={styles.hint}>Password must be at least 8 characters</span>
              </div>

              <button type="submit" className={styles.primaryBtn} disabled={loading}>
                {loading ? 'Sending OTP...' : 'Continue & Verify Email'}
              </button>
            </form>
          )}

          {/* Step 2: Email OTP Verification */}
          {currentStep === 2 && (
            <div className={styles.stepContent}>
              <div className={styles.otpIcon}>📧</div>
              <h2 className={styles.stepTitle}>Verify Your Email</h2>
              <p className={styles.otpSubtitle}>
                We&apos;ve sent a 6-digit code to<br />
                <strong>{formData.email}</strong>
              </p>

              {renderOtpInput('email')}

              <button
                onClick={() => verifyOtp('EMAIL')}
                className={styles.primaryBtn}
                disabled={loading || emailOtp.join('').length !== 6}
              >
                {loading ? 'Verifying...' : 'Verify Email'}
              </button>

              <p className={styles.resendText}>
                Didn&apos;t receive the code?{' '}
                {resendTimer > 0 ? (
                  <span>Resend in {resendTimer}s</span>
                ) : (
                  <button onClick={() => sendOtp('EMAIL')} className={styles.resendBtn} disabled={loading}>
                    Resend OTP
                  </button>
                )}
              </p>

              <button onClick={() => setCurrentStep(1)} className={styles.backBtn}>
                ← Change Email
              </button>
            </div>
          )}

          {/* Step 3: Phone & Location */}
          {currentStep === 3 && (
            <form onSubmit={handleStep3Submit} className={styles.stepContent}>
              <div className={styles.verifiedBadge}>✓ Email Verified</div>
              <h2 className={styles.stepTitle}>Contact & Location</h2>

              <div className={styles.formGroup}>
                <label>Phone Number *</label>
                <div className={styles.phoneInput}>
                  <span className={styles.countryCode}>+91</span>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="10-digit number"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Your Location in Bangalore *</label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                >
                  <option value="">Select your area</option>
                  {BANGALORE_LOCATIONS.sort().map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              <button type="submit" className={styles.primaryBtn} disabled={loading}>
                {loading ? 'Sending OTP...' : 'Continue & Verify Phone'}
              </button>
            </form>
          )}

          {/* Step 4: Phone OTP Verification */}
          {currentStep === 4 && (
            <div className={styles.stepContent}>
              <div className={styles.otpIcon}>📱</div>
              <h2 className={styles.stepTitle}>Verify Your Phone</h2>
              <p className={styles.otpSubtitle}>
                We&apos;ve sent a 6-digit code to<br />
                <strong>+91 {formData.phone}</strong>
              </p>

              {renderOtpInput('phone')}

              <button
                onClick={() => verifyOtp('PHONE')}
                className={styles.primaryBtn}
                disabled={loading || phoneOtp.join('').length !== 6}
              >
                {loading ? 'Verifying...' : 'Verify Phone'}
              </button>

              <p className={styles.resendText}>
                Didn&apos;t receive the code?{' '}
                {resendTimer > 0 ? (
                  <span>Resend in {resendTimer}s</span>
                ) : (
                  <button onClick={() => sendOtp('PHONE')} className={styles.resendBtn} disabled={loading}>
                    Resend OTP
                  </button>
                )}
              </p>

              <button onClick={() => setCurrentStep(3)} className={styles.backBtn}>
                ← Change Phone
              </button>
            </div>
          )}

          {/* Step 5: Preferences */}
          {currentStep === 5 && (
            <div className={styles.stepContent}>
              <div className={styles.verifiedBadge}>✓ Phone Verified</div>
              <h2 className={styles.stepTitle}>Your Preferences</h2>
              <p className={styles.stepHint}>Help us personalize your experience (optional)</p>

              <div className={styles.formGroup}>
                <label>Occasions you&apos;re interested in</label>
                <div className={styles.occasionGrid}>
                  {OCCASIONS.map(occasion => (
                    <button
                      key={occasion.id}
                      type="button"
                      className={`${styles.occasionCard} ${formData.occasions.includes(occasion.id) ? styles.selected : ''}`}
                      onClick={() => toggleOccasion(occasion.id)}
                    >
                      <span className={styles.occasionIcon}>{occasion.icon}</span>
                      <span>{occasion.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>How did you hear about us?</label>
                <select
                  value={formData.referralSource}
                  onChange={(e) => setFormData({ ...formData, referralSource: e.target.value })}
                >
                  <option value="">Select (optional)</option>
                  <option value="google">Google Search</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="friend">Friend / Family</option>
                  <option value="wedding_planner">Wedding Planner</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <button
                onClick={handleFinalSubmit}
                className={styles.primaryBtn}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Complete Registration'}
              </button>

              <button onClick={() => setCurrentStep(4)} className={styles.backBtn}>
                ← Back
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className={styles.footer}>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
