export type UserRole = 'farmer' | 'expert' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  created_at?: string;
  is_active?: number;
  village?: string;
  district?: string;
  farm_size_acres?: number;
  primary_crop?: string;
  specialization?: string;
  institution?: string;
}

export interface DiseaseReport {
  id: string;
  reference_no: string;
  farmer_id: string;
  farmer_name?: string;
  farmer_phone?: string;
  farmer_email?: string;
  assigned_expert_id?: string | null;
  expert_name?: string | null;
  expert_email?: string | null;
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

export interface Attachment {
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

export interface Advisory {
  id: string;
  report_id: string;
  expert_id: string;
  expert_name?: string;
  specialization?: string;
  institution?: string;
  probable_disease_pest: string;
  observed_symptoms: string;
  assessment_notes: string;
  recommended_practices: string;
  preventive_measures: string;
  safety_precautions: string;
  follow_up_date?: string | null;
  created_at: string;
}

export interface StatusHistory {
  id: string;
  report_id: string;
  changed_by_user_id: string;
  changed_by_name: string;
  changed_by_role: string;
  previous_status?: string | null;
  new_status: string;
  remarks?: string | null;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  link_url?: string;
  is_read: number;
  created_at: string;
}

export interface CropCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface DiseaseReference {
  id: string;
  crop_category_id: string;
  crop_category_name?: string;
  common_name: string;
  scientific_name?: string;
  symptoms: string;
  organic_treatment?: string;
  chemical_treatment?: string;
  preventive_measures?: string;
  severity_level?: string;
}

export interface AuditLog {
  id: string;
  actor_id?: string;
  actor_email?: string;
  actor_role?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: string;
  ip_address?: string;
  created_at: string;
}
