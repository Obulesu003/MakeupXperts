
import { describe, it, expect } from 'vitest';
import { bookingSchema } from '@/lib/validations/booking';

describe('Validation Sanity Check', () => {
  it('should validate correct booking', () => {
    const valid = {
      artistId: '123',
      serviceType: 'Test',
      eventDate: new Date(),
      eventAddress: '123 Main St',
      amount: 1000
    };
    const res = bookingSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it('should reject invalid booking', () => {
    const invalid = { amount: -50 };
    const res = bookingSchema.safeParse(invalid);
    expect(res.success).toBe(false);
  });
});
