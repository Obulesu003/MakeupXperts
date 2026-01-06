
import { describe, it, expect } from 'vitest';
import { artistProfileSchema } from '@/lib/validations/artist';

describe('Artist Profile Validation', () => {
    it('should validate a correct profile', () => {
        const validProfile = {
            fullName: "Test Artist",
            phone: "9876543210",
            address: "123 Street",
            city: "Bangalore",
            area: "Koramangala",
            experience: 5,
            expertise: ["Bridal Makeup"],
            aadhaarNumber: "123456789012",
            profilePicture: "https://example.com/pic.jpg",
            aadhaarFrontUrl: "https://example.com/front.jpg",
            aadhaarBackUrl: "https://example.com/back.jpg",
            panCardUrl: "https://example.com/pan.jpg",
        };
        const result = artistProfileSchema.safeParse(validProfile);
        expect(result.success).toBe(true);
    });

    it('should reject invalid phone number', () => {
        const invalid = {
            fullName: "Test",
            phone: "123", // Too short
            address: "Street",
            city: "City",
            area: "Area",
            experience: 5,
            expertise: ["Bridal Makeup"],
            aadhaarNumber: "123456789012",
            profilePicture: "https://x.com/pic.jpg",
            aadhaarFrontUrl: "https://x.com/front.jpg",
            aadhaarBackUrl: "https://x.com/back.jpg",
            panCardUrl: "https://x.com/pan.jpg"
        };
        const result = artistProfileSchema.safeParse(invalid);
        if (result.success) {
            console.error("DEBUG: Validation SUCCEEDED unexpectedly for phone=123");
        } else {
             console.log("DEBUG: Validation Failed as expected. Errors:", result.error.errors);
        }
        expect(result.success).toBe(false);
        if (!result.success) {
            // Check if ANY error relates to phone
            const phoneError = result.error.errors.find(e => e.path.includes('phone'));
            expect(phoneError).toBeDefined();
        }
    });

    it('should reject invalid Aadhaar', () => {
        const invalid = {
            fullName: "Test",
            phone: "9876543210",
            address: "Street",
            city: "City",
            area: "Area",
            experience: 5,
            expertise: ["Bridal"],
            aadhaarNumber: "123", // Too short
            profilePicture: "https://x.com",
            aadhaarFrontUrl: "https://x.com",
            aadhaarBackUrl: "https://x.com",
            panCardUrl: "https://x.com"
        };
        const result = artistProfileSchema.safeParse(invalid);
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.errors[0].path).toContain('aadhaarNumber');
        }
    });
});
