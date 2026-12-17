// Type definitions for AgriCare Cloudflare Workers API

export interface Env {
  DB: D1Database;
  BUCKET: R2Bucket;
  JWT_SECRET?: string;
  ENVIRONMENT: string;
}

export type UserRole = 'farmer' | 'expert' | 'admin';

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface DiseaseReport {
  id: string;
  reference_no: string;
  farmer_id: string;
  farmer_name?: string;
  farmer_phone?: string;
  assigned_expert_id?: string | null;
  expert_name?: string | null;
  crop_name: string;
  crop_variety?: string | null;
  village: string;
  district: string;
  state: string;
  gps_coordinates?: string | null;
  symptoms_observed: string;
  affected_area_acres?: number | null;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  date_first_observed: string;
  weather_conditions?: string | null;
  irrigation_type?: string | null;
  fertilizer_used?: string | null;
  additional_comments?: string | null;
  status: 'Submitted' | 'Under Review' | 'Additional Information Required' | 'Advisory Provided' | 'Resolved' | 'Rejected';
  rejection_reason?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AttachmentRecord {
  id: string;
  report_id: string;
  uploader_id: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  r2_object_key: string;
  sha256_checksum: string;
  integrity_verified: number;
  last_verified_at: string;
  created_at: string;
}

export interface AdvisoryRecord {
  id: string;
  report_id: string;
  expert_id: string;
  expert_name?: string;
  probable_disease_pest: string;
  observed_symptoms: string;
  assessment_notes: string;
  recommended_practices: string;
  preventive_measures: string;
  safety_precautions: string;
  follow_up_date?: string | null;
  created_at: string;
}

