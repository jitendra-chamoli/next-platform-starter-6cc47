import type { SupabaseClient } from "@supabase/supabase-js"

export type PropertyRow = {
  id: string
  title: string
  description?: string
  city: string
  state: string
  address_line: string
  rent_monthly: number
  amenities: string[]
  available_from: string | null
  owner_id: string
  property_photos?: { public_url: string | null; storage_path: string; sort_order: number }[]
  profiles?: { username: string | null; avatar_url: string | null } | null
}

export type MvpRoomRow = {
  id: string
  title: string
  description: string
  college_name: string | null
  city: string
  locality: string
  address_line: string
  latitude: number | null
  longitude: number | null
  room_type: string
  rent_monthly: number
  deposit: number
  image_url: string
  amenities: string[]
  transport_options: string[]
  nearby_places: string[]
  contact_label: string | null
  contact_value: string | null
  rating: number
  review_count: number
  available_from: string | null
}

export type MvpRoommateRow = {
  id: string
  full_name: string
  age: number | null
  college: string
  course: string
  year_label: string
  city: string
  avatar_url: string
  bio: string
  budget_min: number
  budget_max: number
  interests: string[]
  hobbies: string[]
  habits: string[]
  languages: string[]
  looking_for: string
  move_in_date: string
  verified: boolean
  response_rate: number
  contact_label: string | null
  contact_value: string | null
  preference_score?: number
  bio_score?: number
  budget_score?: number
  final_score?: number
}

export type MvpBookingRow = {
  id: string
  room_id: string
  student_id: string
  guest_name: string
  guest_email: string | null
  guest_phone: string
  check_in: string
  stay_months: number
  total_amount: number
  amount_paid: number
  status: string
  payment_status: string
  created_at: string
  mvp_rooms?: {
    title: string
    image_url: string
    locality: string
    city: string
    contact_label: string | null
    contact_value: string | null
    rating: number
  } | null
  mvp_payment_submissions?: {
    upi_id: string
    utr: string
    amount: number
    status: string
    submitted_at: string
  }[] | null
}

export type ProfileRow = {
  id: string
  email: string | null
  username: string | null
  first_name: string | null
  last_name: string | null
  phone: string | null
  college: string | null
  city: string | null
  bio: string | null
  avatar_url: string | null
  student_preferences?: {
    budget_min: number | null
    budget_max: number | null
    interests: string[] | null
    hobbies?: string[] | null
    study_habits: string[] | null
    move_in_date: string | null
    seeking: string | null
  } | null
}

export type StudentMatchRow = {
  profile_id: string
  username: string | null
  first_name: string | null
  last_name: string | null
  college: string | null
  city: string | null
  bio: string | null
  avatar_url: string | null
  budget_min: number | null
  budget_max: number | null
  interests: string[] | null
  hobbies: string[] | null
  study_habits: string[] | null
  move_in_date: string | null
  match_score: number | null
  bio_score: number | null
  college_score: number | null
  budget_score: number | null
  final_score: number | null
}

type UserMetadataLike = {
  username?: string | null
  first_name?: string | null
  last_name?: string | null
}

export function getProfileDisplayName(
  profile?: Partial<Pick<ProfileRow, "username" | "first_name" | "last_name">> | null,
  metadata?: UserMetadataLike | null,
) {
  const profileUsername = profile?.username?.trim()
  if (profileUsername) return profileUsername

  const profileFullName = [profile?.first_name?.trim(), profile?.last_name?.trim()].filter(Boolean).join(" ")
  if (profileFullName) return profileFullName

  const metadataUsername = metadata?.username?.trim()
  if (metadataUsername) return metadataUsername

  const metadataFullName = [metadata?.first_name?.trim(), metadata?.last_name?.trim()].filter(Boolean).join(" ")
  if (metadataFullName) return metadataFullName

  return "Student"
}

export async function isEmailRegistered(supabase: SupabaseClient, email: string) {
  try {
    const { data, error } = await supabase.rpc("is_email_registered", { p_email: email.trim().toLowerCase() })
    if (error) return false
    return Boolean(data)
  } catch {
    return false
  }
}

export async function getPublishedProperties(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("properties")
    .select(
      "id,title,description,city,state,address_line,rent_monthly,amenities,available_from,owner_id,property_photos(public_url,storage_path,sort_order),profiles(username,avatar_url)",
    )
    .in("status", ["approved", "published"])
    .order("created_at", { ascending: false })

  if (error) throw error
  return (data ?? []) as PropertyRow[]
}

export async function getMvpRooms(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("mvp_rooms")
    .select(
      "id,title,description,college_name,city,locality,address_line,latitude,longitude,room_type,rent_monthly,deposit,image_url,amenities,transport_options,nearby_places,contact_label,contact_value,rating,review_count,available_from",
    )
    .eq("status", "published")
    .order("rent_monthly", { ascending: true })

  if (error) throw error
  return (data ?? []) as MvpRoomRow[]
}

export async function getMvpRoomById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("mvp_rooms")
    .select(
      "id,title,description,college_name,city,locality,address_line,latitude,longitude,room_type,rent_monthly,deposit,image_url,amenities,transport_options,nearby_places,contact_label,contact_value,rating,review_count,available_from",
    )
    .eq("id", id)
    .single()

  if (error) throw error
  return data as MvpRoomRow
}

export async function getMvpRoommates(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("mvp_roommates")
    .select(
      "id,full_name,age,college,course,year_label,city,avatar_url,bio,budget_min,budget_max,interests,hobbies,habits,languages,looking_for,move_in_date,verified,response_rate",
    )
    .order("response_rate", { ascending: false })

  if (error) throw error
  return (data ?? []) as MvpRoommateRow[]
}

export async function matchMvpRoommates(
  supabase: SupabaseClient,
  params: {
    preferenceVector: string
    bioVector: string
    budgetMin?: number
    budgetMax?: number
    count?: number
  },
) {
  const { data, error } = await supabase.rpc("match_mvp_roommates", {
    query_preference: params.preferenceVector,
    query_bio: params.bioVector,
    query_budget_min: params.budgetMin ?? 0,
    query_budget_max: params.budgetMax ?? 100000,
    match_count: params.count ?? 12,
  })

  if (error) throw error
  return (data ?? []) as MvpRoommateRow[]
}

export async function getRoommateProfiles(supabase: SupabaseClient, currentUserId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id,email,username,first_name,last_name,phone,college,city,bio,avatar_url,student_preferences(budget_min,budget_max,interests,hobbies,study_habits,move_in_date,seeking)",
    )
    .neq("id", currentUserId)
    .eq("role", "student")
    .eq("public_profile", true)

  if (error) throw error
  return (data ?? []) as ProfileRow[]
}

export async function getMyProfile(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id,email,username,first_name,last_name,phone,college,city,bio,avatar_url,student_preferences(budget_min,budget_max,interests,hobbies,study_habits,move_in_date,seeking)",
    )
    .eq("id", userId)
    .single()

  if (error) throw error
  return data as ProfileRow
}

export async function upsertStudentProfile(
  supabase: SupabaseClient,
  userId: string,
  profile: {
    username: string
    phone: string
    college: string
    city?: string
    bio: string
    budgetMin?: number | null
    budgetMax?: number | null
    interests: string[]
    hobbies?: string[]
    studyHabits: string[]
    moveInDate?: string | null
    seeking?: string | null
    matchVector?: string | null
    bioVector?: string | null
  },
) {
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: userId,
    username: profile.username,
    phone: profile.phone,
    college: profile.college,
    city: profile.city ?? null,
    bio: profile.bio,
    role: "student",
    public_profile: true,
  })
  if (profileError) throw profileError

  const { error: preferencesError } = await supabase.from("student_preferences").upsert({
    profile_id: userId,
    budget_min: profile.budgetMin ?? null,
    budget_max: profile.budgetMax ?? null,
    interests: profile.interests,
    hobbies: profile.hobbies ?? [],
    study_habits: profile.studyHabits,
    move_in_date: profile.moveInDate || null,
    seeking: profile.seeking || null,
    match_embedding: profile.matchVector ?? null,
    bio_embedding: profile.bioVector ?? null,
  })
  if (preferencesError) throw preferencesError
}

export async function matchStudentProfiles(
  supabase: SupabaseClient,
  params: {
    currentProfileId: string
    matchVector: string
    bioVector: string
    college?: string | null
    budgetMin?: number | null
    budgetMax?: number | null
    count?: number
  },
) {
  const { data, error } = await supabase.rpc("match_student_profiles", {
    current_profile_id: params.currentProfileId,
    query_match: params.matchVector,
    query_bio: params.bioVector,
    query_college: params.college ?? null,
    query_budget_min: params.budgetMin ?? 0,
    query_budget_max: params.budgetMax ?? 100000,
    match_count: params.count ?? 12,
  })

  if (error) throw error
  return (data ?? []) as StudentMatchRow[]
}

export async function createMvpBookingWithPayment(
  supabase: SupabaseClient,
  params: {
    roomId: string
    studentId: string
    guestName: string
    guestEmail?: string | null
    guestPhone: string
    checkIn: string
    stayMonths: number
    totalAmount: number
    amountPaid: number
    upiId: string
    upiLink: string
    utr: string
  },
) {
  const { data: booking, error: bookingError } = await supabase
    .from("mvp_bookings")
    .insert({
      room_id: params.roomId,
      student_id: params.studentId,
      guest_name: params.guestName,
      guest_email: params.guestEmail ?? null,
      guest_phone: params.guestPhone,
      check_in: params.checkIn,
      stay_months: params.stayMonths,
      total_amount: params.totalAmount,
      amount_paid: params.amountPaid,
      status: "verification_pending",
      payment_status: "submitted",
    })
    .select("id")
    .single()

  if (bookingError) throw bookingError

  const { error: paymentError } = await supabase.from("mvp_payment_submissions").insert({
    booking_id: booking.id,
    room_id: params.roomId,
    student_id: params.studentId,
    upi_id: params.upiId,
    upi_link: params.upiLink,
    utr: params.utr,
    payer_name: params.guestName,
    amount: params.amountPaid,
    status: "submitted",
  })

  if (paymentError) throw paymentError

  return booking.id as string
}

export async function getMyMvpBookings(supabase: SupabaseClient, studentId: string) {
  const { data, error } = await supabase
    .from("mvp_bookings")
    .select(
      "id,room_id,student_id,guest_name,guest_email,guest_phone,check_in,stay_months,total_amount,amount_paid,status,payment_status,created_at,mvp_rooms(title,image_url,locality,city,contact_label,contact_value,rating),mvp_payment_submissions(upi_id,utr,amount,status,submitted_at)",
    )
    .eq("student_id", studentId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return (data ?? []) as MvpBookingRow[]
}
