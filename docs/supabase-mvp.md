# Supabase MVP Setup

Project URL:

```env
NEXT_PUBLIC_SUPABASE_URL=https://ljdgszheqgfokdqxlglik.supabase.co
```

Local app config lives in `.env.local`. This file is ignored by git.

## Apply The Schema

1. Open Supabase Dashboard.
2. Select project `ljdgszheqgfokdqxlglik`.
3. Go to SQL Editor.
4. Paste and run `supabase/mvp-schema.sql`.

## MVP Data Model

- `profiles`: one row per Supabase Auth user.
- `student_preferences`: roommate and room-search preferences.
- `landlord_profiles`: landlord verification details.
- `student_verifications`: student ID and Aadhaar upload records.
- `properties`: listings submitted by landlords.
- `property_photos`: metadata for uploaded listing images.
- `saved_properties`: student saved/favorite rooms.
- `bookings`: room booking lifecycle and payment status.
- `roommate_actions`: like/pass/match actions.
- `conversations`, `conversation_members`, `messages`: chat.
- `reviews`: property reviews.
- `admin_review_events`: audit trail for admin approval/rejection.

## Storage Buckets

- `avatars`: public profile photos.
- `property-photos`: public listing photos.
- `verification-documents`: private landlord verification files.

For rapid MVP development, keep the frontend mock screens working while replacing one flow at a time with Supabase reads/writes.

## Current App Bridge

The working codebase is Next.js, which already gives us routing and backend/server capabilities. To avoid breaking the MVP, UniMate now uses Supabase instead of adding a parallel Express/Mongo backend:

- Auth: Supabase Auth with email/password sessions.
- Database: Supabase Postgres via `supabase/mvp-schema.sql`.
- Storage: Supabase Storage buckets for avatars, property photos, and verification documents.
- Services: `services/supabase-api.ts`.
- Validation: `utils/validators.ts`.
- Matching: `utils/match.ts`.

Rooms and roommate pages try live Supabase data first. If the schema has not been run or no rows exist yet, they fall back to MVP sample data so demos do not break.
