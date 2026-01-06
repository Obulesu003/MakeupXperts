
import { artistProfileSchema } from './src/lib/validations/artist';

console.log('--- TEST START ---');

const invalidPhone = {
            fullName: "Test",
            phone: "123", // Too short
            address: "Street",
            city: "City",
            area: "Area",
            experience: 5,
            expertise: ["Bridal"],
            aadhaarNumber: "123456789012",
            profilePicture: "https://x.com/pic.jpg",
            aadhaarFrontUrl: "https://x.com/front.jpg",
            aadhaarBackUrl: "https://x.com/back.jpg",
            panCardUrl: "https://x.com/pan.jpg"
};

const result = artistProfileSchema.safeParse(invalidPhone);
console.log('Valid for Invalid Phone?', result.success); 
if (!result.success) {
    console.log('Errors:', JSON.stringify(result.error.flatten(), null, 2));
}

console.log('--- TEST END ---');
