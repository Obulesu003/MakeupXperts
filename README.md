# Makeup K Xperts 💄

A full-stack booking platform for makeup artists and beauty professionals.

## 🚀 Features

### Customer Features
- **Booking Flow**: Seamless appointment booking with real-time availability.
- **Payments**: Integrated Razorpay gateway for secure transactions.
- **Dashboard**: View booking history, manage profile, and cancel appointments.
- **Search**: Find artists by location, service type, and price.

### Artist Features
- **Profile Management**: Customize bio, services, pricing, and showcase portfolio.
- **Availability Calendar**: Manage schedule, block dates, and prevent double-booking.
- **Earnings Dashboard**: Track revenue, view transaction history, and request payouts.
- **Portfolio**: Upload and manage gallery images securely via Azure Storage.

### Admin Features
- **Analytics Dashboard**: Monitor platform growth, revenue, and user stats.
- **User Management**: Oversee customers and artists.
- **Platform Settings**: Configure commission rates and system parameters.

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: PostgreSQL (Azure Flexible Server)
- **ORM**: Prisma
- **Auth**: NextAuth.js
- **Storage**: Azure Blob Storage
- **Payments**: Razorpay
- **Styling**: Vanilla CSS Modules (Responsive)

## 📦 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Setup**:
   Copy `.env.example` to `.env.local` and fill in your credentials:
   - Database URL
   - NextAuth Secret
   - Razorpay Keys
   - Azure Storage Keys

3. **Database Migration**:
   ```bash
   npx prisma migrate dev
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the app.

## 📄 Documentation

- [Implementation Plan](FINAL_PROJECT_REPORT.md)
- [Walkthrough](walkthrough.md)

