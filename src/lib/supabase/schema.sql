-- ==============================================================================
-- INBETWEEN DATABASE SCHEMA & ROW LEVEL SECURITY (RLS) POLICIES
-- PostgreSQL / Supabase
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. User Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    headline TEXT,
    bio TEXT,
    interests TEXT[] DEFAULT '{}',
    photos TEXT[] DEFAULT '{}',
    preferred_activities TEXT[] DEFAULT '{}',
    preferred_format TEXT DEFAULT 'either',
    verification_status TEXT DEFAULT 'not_verified' CHECK (verification_status IN ('not_verified', 'pending', 'verified', 'unsuccessful')),
    traveling_from TEXT,
    flying_to TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies:
-- Any authenticated user can read public profile cards
CREATE POLICY "Public profiles are readable by authenticated users"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (true);

-- Users can only insert/update their own profile
CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);


-- 3. Layover Availability Sessions Table
CREATE TABLE IF NOT EXISTS public.availability_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    airport_code VARCHAR(10) NOT NULL,
    terminal_area TEXT NOT NULL,
    start_time TIMESTAMPTZ,
    flight_departure_time TIMESTAMPTZ NOT NULL,
    leave_by_time TIMESTAMPTZ NOT NULL,
    desired_duration INTEGER NOT NULL DEFAULT 20,
    activities TEXT[] NOT NULL DEFAULT '{}',
    format TEXT NOT NULL DEFAULT 'either',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'scheduled', 'expired', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

-- Enable RLS on Sessions
ALTER TABLE public.availability_sessions ENABLE ROW LEVEL SECURITY;

-- Active/scheduled sessions are discoverable by authenticated users in the same airport
CREATE POLICY "Sessions discoverable by airport peers"
    ON public.availability_sessions FOR SELECT
    TO authenticated
    USING (status IN ('active', 'scheduled') AND expires_at > NOW());

-- Users can only create and manage their own availability sessions
CREATE POLICY "Users manage own availability sessions"
    ON public.availability_sessions FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);


-- 4. Meetup Requests Table (Mutual Invitations)
CREATE TABLE IF NOT EXISTS public.meetup_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    from_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    to_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    airport_code VARCHAR(10) NOT NULL,
    format TEXT NOT NULL DEFAULT 'one_to_one',
    activity TEXT NOT NULL DEFAULT 'coffee',
    activities TEXT[] DEFAULT '{}',
    duration_minutes INTEGER NOT NULL DEFAULT 20,
    suggested_location TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ
);

-- Enable RLS on Meetup Requests
ALTER TABLE public.meetup_requests ENABLE ROW LEVEL SECURITY;

-- Participants ONLY can read their own requests (Strict Privacy)
CREATE POLICY "Participants can view requests"
    ON public.meetup_requests FOR SELECT
    TO authenticated
    USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);

-- User can send a request from their own account
CREATE POLICY "Users can create requests"
    ON public.meetup_requests FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = from_user_id);

-- Either party can update status (accept, decline, cancel)
CREATE POLICY "Participants can update request status"
    ON public.meetup_requests FOR UPDATE
    TO authenticated
    USING (auth.uid() = from_user_id OR auth.uid() = to_user_id)
    WITH CHECK (auth.uid() = from_user_id OR auth.uid() = to_user_id);


-- 5. Meetup Messages Table (In-transit chat after mutual acceptance)
CREATE TABLE IF NOT EXISTS public.meetup_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES public.meetup_requests(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Meetup Messages
ALTER TABLE public.meetup_messages ENABLE ROW LEVEL SECURITY;

-- Only confirmed meetup participants can read and send messages
CREATE POLICY "Confirmed participants can view messages"
    ON public.meetup_messages FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.meetup_requests r
            WHERE r.id = request_id
              AND r.status = 'accepted'
              AND (r.from_user_id = auth.uid() OR r.to_user_id = auth.uid())
        )
    );

CREATE POLICY "Confirmed participants can send messages"
    ON public.meetup_messages FOR INSERT
    TO authenticated
    WITH CHECK (
        auth.uid() = sender_id
        AND EXISTS (
            SELECT 1 FROM public.meetup_requests r
            WHERE r.id = request_id
              AND r.status = 'accepted'
              AND (r.from_user_id = auth.uid() OR r.to_user_id = auth.uid())
        )
    );


-- 6. In-App Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('request_received', 'request_accepted', 'gate_reminder', 'time_warning', 'message_received')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    action_url TEXT,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only read own notifications"
    ON public.notifications FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notification read state"
    ON public.notifications FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);


-- 7. Identity Verification Records Table
CREATE TABLE IF NOT EXISTS public.verification_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    provider TEXT NOT NULL DEFAULT 'persona',
    inquiry_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('not_verified', 'pending', 'verified', 'unsuccessful')),
    error_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Verification Records
ALTER TABLE public.verification_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only read own verification records"
    ON public.verification_records FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);


-- 8. Storage Buckets (Execute in Supabase Storage UI or via SQL)
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-photos', 'profile-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: Public read, authenticated users can upload to their own user directory
CREATE POLICY "Public profile photo reads"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'profile-photos');

CREATE POLICY "Users upload own photo"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'profile-photos'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );
