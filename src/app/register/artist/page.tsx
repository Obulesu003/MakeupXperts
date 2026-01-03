'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { BANGALORE_LOCATIONS } from '@/lib/constants';

type FormData = {
  // Step 1: Basic Details
  fullName: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  certifiedBy: string;
  
  // Step 2: About Work
  experience: string;
  expertise: string[];
  
  // Step 3: Pricing
  bridalPackage: string;
  bridalAirbrush: string;
  bridalHD: string;
  partyPackage: string;
  partyAirbrush: string;
  partyHD: string;
  guestMakeup: string;
  bridalMehndi: string;
  
  // Step 4: Additional
  brandsUsed: string;
  offersCourses: boolean;
  ownsSalon: boolean;
  bio: string;
  instagram: string;
  facebook: string;
  youtube: string;
};

const initialFormData: FormData = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  city: 'bangalore',
  area: '',
  certifiedBy: '',
  experience: '',
  expertise: [],
  bridalPackage: '',
  bridalAirbrush: '',
  bridalHD: '',
  partyPackage: '',
  partyAirbrush: '',
  partyHD: '',
  guestMakeup: '',
  bridalMehndi: '',
  brandsUsed: '',
  offersCourses: false,
  ownsSalon: false,
  bio: '',
  instagram: '',
  facebook: '',
  youtube: '',
};


const bangaloreAreas = BANGALORE_LOCATIONS;

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isCustomArea, setIsCustomArea] = useState(false);
  
  const totalSteps = 4;

  const updateFormData = (field: keyof FormData, value: string | boolean | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAreaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (val === 'Other') {
          setIsCustomArea(true);
          updateFormData('area', '');
      } else {
          setIsCustomArea(false);
          updateFormData('area', val);
      }
  };
  const handleExpertiseChange = (exp: string) => {
    setFormData(prev => {
      const expertise = prev.expertise.includes(exp)
        ? prev.expertise.filter(e => e !== exp)
        : [...prev.expertise, exp];
      return { ...prev, expertise };
    });
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/artists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Registration failed');
      }

      router.push('/login?registered=true');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1>Temporary Fixed</h1>
    </div>
  );
}
