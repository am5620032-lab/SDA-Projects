import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { getSupabaseConfig } from '@/utils/supabase/config'
import type { Role } from '@/lib/rbac'

export interface AuthenticatedActor {
  id: string
  email: string | null
  fullName: string
  role: Role | (string & {})
}

export interface AdminDatabase {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string | null; role: Role | (string & {}) }
        Insert: { id: string; full_name?: string | null; role: Role | (string & {}) }
        Update: { id?: string; full_name?: string | null; role?: Role | (string & {}) }
        Relationships: []
      }
      system_settings: {
        Row: {
          id: string
          system_name: string
          system_logo_url: string | null
          contact_email: string | null
          contact_phone: string | null
          address: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          system_name: string
          system_logo_url?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          address?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          system_name?: string
          system_logo_url?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          address?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: string
          actor_id: string | null
          actor_name: string | null
          actor_email: string | null
          action: 'add' | 'update' | 'delete' | 'download'
          details: string
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          actor_id?: string | null
          actor_name?: string | null
          actor_email?: string | null
          action: 'add' | 'update' | 'delete' | 'download'
          details: string
          ip_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          actor_id?: string | null
          actor_name?: string | null
          actor_email?: string | null
          action?: 'add' | 'update' | 'delete' | 'download'
          details?: string
          ip_address?: string | null
          created_at?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          id: string
          name: string
          type: string
          parent_id: string | null
          manager_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          type: string
          parent_id?: string | null
          manager_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: string
          parent_id?: string | null
          manager_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          id: string
          full_name: string
          employee_number: string | null
          national_id: string | null
          work_start_date: string | null
          birth_date: string | null
          birth_place: string | null
          nationality: string | null
          social_status: string | null
          gender: string | null
          qualification: string | null
          major: string | null
          university: string | null
          hire_date: string | null
          job_title: string | null
          department: string | null
          grade: string | null
          category: string | null
          rank: string | null
          last_promotion_date: string | null
          basic_salary: number | null
          variable_salary: number | null
          phone: string | null
          address: string | null
          email: string | null
          employment_status: string | null
          delegation_entity: string | null
          branch: string | null
          job_type: string | null
          notes: string | null
          photo_url: string | null
          delegation_start_date: string | null
          delegation_end_date: string | null
          leave_balance: number | null
          department_id: string | null
          direct_manager_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          full_name: string
          employee_number?: string | null
          national_id?: string | null
          work_start_date?: string | null
          birth_date?: string | null
          birth_place?: string | null
          nationality?: string | null
          social_status?: string | null
          gender?: string | null
          qualification?: string | null
          major?: string | null
          university?: string | null
          hire_date?: string | null
          job_title?: string | null
          department?: string | null
          grade?: string | null
          category?: string | null
          rank?: string | null
          last_promotion_date?: string | null
          basic_salary?: number | null
          variable_salary?: number | null
          phone?: string | null
          address?: string | null
          email?: string | null
          employment_status?: string | null
          delegation_entity?: string | null
          branch?: string | null
          job_type?: string | null
          notes?: string | null
          photo_url?: string | null
          delegation_start_date?: string | null
          delegation_end_date?: string | null
          leave_balance?: number | null
          department_id?: string | null
          direct_manager_id?: string | null
        }
        Update: {
          id?: string
          full_name?: string
          employee_number?: string | null
          national_id?: string | null
          work_start_date?: string | null
          birth_date?: string | null
          birth_place?: string | null
          nationality?: string | null
          social_status?: string | null
          gender?: string | null
          qualification?: string | null
          major?: string | null
          university?: string | null
          hire_date?: string | null
          job_title?: string | null
          department?: string | null
          grade?: string | null
          category?: string | null
          rank?: string | null
          last_promotion_date?: string | null
          basic_salary?: number | null
          variable_salary?: number | null
          phone?: string | null
          address?: string | null
          email?: string | null
          employment_status?: string | null
          delegation_entity?: string | null
          branch?: string | null
          job_type?: string | null
          notes?: string | null
          photo_url?: string | null
          delegation_start_date?: string | null
          delegation_end_date?: string | null
          leave_balance?: number | null
          department_id?: string | null
          direct_manager_id?: string | null
        }
        Relationships: []
      }
      module_access: {
        Row: {
          id: string
          employee_id: string
          module_name: 'archive' | 'hr' | 'projects'
          username: string
          password_hash: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          module_name: 'archive' | 'hr' | 'projects'
          username: string
          password_hash: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          module_name?: 'archive' | 'hr' | 'projects'
          username?: string
          password_hash?: string
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      leaves: {
        Row: {
          id: string
          employee_id: string
          leave_type: string
          start_date: string
          end_date: string
          days_count: number
          notes: string | null
          status: string
          manager_id: string | null
          manager_notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          leave_type: string
          start_date: string
          end_date: string
          days_count: number
          notes?: string | null
          status?: string
          manager_id?: string | null
          manager_notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          leave_type?: string
          start_date?: string
          end_date?: string
          days_count?: number
          notes?: string | null
          status?: string
          manager_id?: string | null
          manager_notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      assets: {
        Row: {
          id: string
          employee_id: string
          asset_name: string
          serial_number: string | null
          status: string
          delivered_date: string
          returned_date: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          asset_name: string
          serial_number?: string | null
          status?: string
          delivered_date?: string
          returned_date?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          asset_name?: string
          serial_number?: string | null
          status?: string
          delivered_date?: string
          returned_date?: string | null
          created_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          id: string
          employee_id: string
          document_type: string
          file_url: string
          file_name: string
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          document_type: string
          file_url: string
          file_name: string
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          document_type?: string
          file_url?: string
          file_name?: string
          created_at?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          id: string
          employee_id: string
          attendance_date: string
          check_in: string
          check_out: string | null
          status: string | null
          late_minutes: number | null
        }
        Insert: {
          id?: string
          employee_id: string
          attendance_date?: string
          check_in: string
          check_out?: string | null
          status?: string | null
          late_minutes?: number | null
        }
        Update: {
          id?: string
          employee_id?: string
          attendance_date?: string
          check_in?: string
          check_out?: string | null
          status?: string | null
          late_minutes?: number | null
        }
        Relationships: []
      }
      hr_decisions: {
        Row: {
          id: string
          employee_id: string
          decision_type: string
          decision_number: string
          decision_date: string
          details: string
          old_value: string | null
          new_value: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          decision_type: string
          decision_number: string
          decision_date: string
          details: string
          old_value?: string | null
          new_value?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          decision_type?: string
          decision_number?: string
          decision_date?: string
          details?: string
          old_value?: string | null
          new_value?: string | null
          created_at?: string
        }
        Relationships: []
      }
      leave_types: {
        Row: { id: string; name: string; max_days_per_year: number }
        Insert: { id?: string; name: string; max_days_per_year: number }
        Update: { id?: string; name?: string; max_days_per_year?: number }
        Relationships: []
      }
      permissions: {
        Row: {
          id: string
          employee_id: string
          date: string
          duration_hours: number
          reason: string
          status: string
          manager_id: string | null
          manager_notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          date: string
          duration_hours: number
          reason: string
          status?: string
          manager_id?: string | null
          manager_notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          date?: string
          duration_hours?: number
          reason?: string
          status?: string
          manager_id?: string | null
          manager_notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      penalties: {
        Row: {
          id: string
          employee_id: string
          violation_type: string
          description: string
          decision_number: string
          decision_date: string
          penalty_type: string
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          violation_type: string
          description: string
          decision_number: string
          decision_date: string
          penalty_type: string
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          violation_type?: string
          description?: string
          decision_number?: string
          decision_date?: string
          penalty_type?: string
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      trainings: {
        Row: {
          id: string
          employee_id: string
          course_name: string
          provider: string | null
          start_date: string
          end_date: string | null
          certificate_url: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          course_name: string
          provider?: string | null
          start_date: string
          end_date?: string | null
          certificate_url?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          course_name?: string
          provider?: string | null
          start_date?: string
          end_date?: string | null
          certificate_url?: string | null
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      evaluations: {
        Row: {
          id: string
          employee_id: string
          year: number
          evaluator_id: string | null
          score: number
          notes: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          year: number
          evaluator_id?: string | null
          score: number
          notes?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          year?: number
          evaluator_id?: string | null
          score?: number
          notes?: string | null
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      clearances: {
        Row: {
          id: string
          employee_id: string
          request_date: string
          status: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          request_date?: string
          status?: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          request_date?: string
          status?: string
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      correspondences: {
        Row: {
          id: string
          type: string
          reference_number: string
          subject: string
          date: string
          related_employee_id: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          type: string
          reference_number: string
          subject: string
          date: string
          related_employee_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          type?: string
          reference_number?: string
          subject?: string
          date?: string
          related_employee_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          employee_id: string
          title: string
          message: string
          link: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          title: string
          message: string
          link?: string | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          title?: string
          message?: string
          link?: string | null
          is_read?: boolean
          created_at?: string
        }
        Relationships: []
      }
      archive_documents: {
        Row: {
          id: string
          document_number: string
          document_name: string
          document_summary: string | null
          document_type: string
          classification: string
          employee_id: string | null
          project_id: string | null
          field_visit_id: string | null
          file_url: string
          file_type: string
          source_entity: string | null
          destination_entity: string | null
          external_reference: string | null
          document_date: string | null
          status: string
          uploaded_by: string
          created_at: string
        }
        Insert: {
          id?: string
          document_number: string
          document_name: string
          document_summary?: string | null
          document_type: string
          classification: string
          employee_id?: string | null
          project_id?: string | null
          field_visit_id?: string | null
          file_url: string
          file_type: string
          source_entity?: string | null
          destination_entity?: string | null
          external_reference?: string | null
          document_date?: string | null
          status?: string
          uploaded_by: string
          created_at?: string
        }
        Update: {
          id?: string
          document_number?: string
          document_name?: string
          document_summary?: string | null
          document_type?: string
          classification?: string
          employee_id?: string | null
          project_id?: string | null
          field_visit_id?: string | null
          file_url?: string
          file_type?: string
          source_entity?: string | null
          destination_entity?: string | null
          external_reference?: string | null
          document_date?: string | null
          status?: string
          uploaded_by?: string
          created_at?: string
        }
        Relationships: []
      }
      development_projects: {
        Row: {
          id: string
          project_code: string
          project_name: string
          sector: string
          municipality: string
          location_details: string | null
          area_size: number
          estimated_budget: number
          funding_source: string
          priority_level: string
          status: string
          required_intervention: string | null
          description: string | null
          created_at: string
          is_verified: boolean
          verified_by: string | null
          verified_at: string | null
          completion_percentage: number
          start_date: string | null
          end_date: string | null
          contractor_name: string | null
          contractor_company: string | null
          supervising_entity: string | null
          engineer_name: string | null
          planned_completion_percentage: number | null
          actual_completion_percentage: number | null
          financial_completion_percentage: number | null
          delay_reasons: string | null
          latitude: number | null
          longitude: number | null
        }
        Insert: {
          id?: string
          project_code: string
          project_name: string
          sector: string
          municipality: string
          location_details?: string | null
          area_size?: number
          estimated_budget?: number
          funding_source: string
          priority_level: string
          status?: string
          required_intervention?: string | null
          description?: string | null
          created_at?: string
          is_verified?: boolean
          verified_by?: string | null
          verified_at?: string | null
          completion_percentage?: number
          start_date?: string | null
          end_date?: string | null
          contractor_name?: string | null
          contractor_company?: string | null
          supervising_entity?: string | null
          engineer_name?: string | null
          planned_completion_percentage?: number | null
          actual_completion_percentage?: number | null
          financial_completion_percentage?: number | null
          delay_reasons?: string | null
          latitude?: number | null
          longitude?: number | null
        }
        Update: {
          id?: string
          project_code?: string
          project_name?: string
          sector?: string
          municipality?: string
          location_details?: string | null
          area_size?: number
          estimated_budget?: number
          funding_source?: string
          priority_level?: string
          status?: string
          required_intervention?: string | null
          description?: string | null
          created_at?: string
          is_verified?: boolean
          verified_by?: string | null
          verified_at?: string | null
          completion_percentage?: number
          start_date?: string | null
          end_date?: string | null
          contractor_name?: string | null
          contractor_company?: string | null
          supervising_entity?: string | null
          engineer_name?: string | null
          planned_completion_percentage?: number | null
          actual_completion_percentage?: number | null
          financial_completion_percentage?: number | null
          delay_reasons?: string | null
          latitude?: number | null
          longitude?: number | null
        }
        Relationships: []
      }
      agricultural_lands: {
        Row: {
          id: string
          land_name: string
          area_size: number
          municipality: string
          coordinates: string | null
          soil_type: string | null
          water_source: string | null
          status: string
          is_available_for_investment: boolean
          created_at: string
        }
        Insert: {
          id?: string
          land_name: string
          area_size?: number
          municipality: string
          coordinates?: string | null
          soil_type?: string | null
          water_source?: string | null
          status?: string
          is_available_for_investment?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          land_name?: string
          area_size?: number
          municipality?: string
          coordinates?: string | null
          soil_type?: string | null
          water_source?: string | null
          status?: string
          is_available_for_investment?: boolean
          created_at?: string
        }
        Relationships: []
      }
      mineral_resources: {
        Row: {
          id: string
          resource_name: string
          location: string
          coordinates: string | null
          area_size: number
          exploration_status: string
          classification: string
          created_at: string
        }
        Insert: {
          id?: string
          resource_name: string
          location: string
          coordinates?: string | null
          area_size?: number
          exploration_status?: string
          classification?: string
          created_at?: string
        }
        Update: {
          id?: string
          resource_name?: string
          location?: string
          coordinates?: string | null
          area_size?: number
          exploration_status?: string
          classification?: string
          created_at?: string
        }
        Relationships: []
      }
      investment_opportunities: {
        Row: {
          id: string
          title: string
          sector: string
          description: string
          estimated_cost: number
          target_investor: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          sector: string
          description?: string
          estimated_cost?: number
          target_investor?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          sector?: string
          description?: string
          estimated_cost?: number
          target_investor?: string | null
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      project_change_logs: {
        Row: {
          id: string
          project_id: string
          actor_id: string | null
          actor_name: string | null
          action: 'إضافة' | 'تحديث'
          changed_fields: Record<string, { before: number | string | null; after: number | string | null }>
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          actor_id?: string | null
          actor_name?: string | null
          action: 'إضافة' | 'تحديث'
          changed_fields?: Record<string, { before: number | string | null; after: number | string | null }>
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          actor_id?: string | null
          actor_name?: string | null
          action?: 'إضافة' | 'تحديث'
          changed_fields?: Record<string, { before: number | string | null; after: number | string | null }>
          created_at?: string
        }
        Relationships: []
      }
      project_tracking: {
        Row: {
          id: string
          project_id: string
          update_date: string
          completion_percentage: number
          contractor_name: string | null
          delay_reasons: string | null
          field_photos_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          update_date?: string
          completion_percentage: number
          contractor_name?: string | null
          delay_reasons?: string | null
          field_photos_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          update_date?: string
          completion_percentage?: number
          contractor_name?: string | null
          delay_reasons?: string | null
          field_photos_url?: string | null
          created_at?: string
        }
        Relationships: []
      }
      project_financials: {
        Row: {
          id: string
          project_id: string
          approved_budget: number
          contract_value: number
          amount_spent: number
          financial_obligations: number
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          approved_budget?: number
          contract_value?: number
          amount_spent?: number
          financial_obligations?: number
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          approved_budget?: number
          contract_value?: number
          amount_spent?: number
          financial_obligations?: number
          created_at?: string
        }
        Relationships: []
      }
      investment_applications: {
        Row: {
          id: string
          opportunity_id: string
          applicant_id: string | null
          applicant_name: string
          applicant_email: string
          note: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          opportunity_id: string
          applicant_id?: string | null
          applicant_name: string
          applicant_email: string
          note?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          opportunity_id?: string
          applicant_id?: string | null
          applicant_name?: string
          applicant_email?: string
          note?: string | null
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      development_sectors_projects: {
        Row: {
          id: string
          project_name: string
          sector_type: string
          location: string
          budget: number
          status: string
          completion_percentage: number
          created_at: string
        }
        Insert: {
          id?: string
          project_name: string
          sector_type: string
          location: string
          budget?: number
          status?: string
          completion_percentage?: number
          created_at?: string
        }
        Update: {
          id?: string
          project_name?: string
          sector_type?: string
          location?: string
          budget?: number
          status?: string
          completion_percentage?: number
          created_at?: string
        }
        Relationships: []
      }
      field_visits: {
        Row: {
          id: string
          project_id: string | null
          visit_date: string
          team_members: string | null
          gps_coordinates: string | null
          notes: string | null
          violations: string | null
          recommendations: string | null
          status: string
          location: string
          purpose: string
          findings: string
          visitor_name: string
          created_at: string
        }
        Insert: {
          id?: string
          project_id?: string | null
          visit_date: string
          team_members?: string | null
          gps_coordinates?: string | null
          notes?: string | null
          violations?: string | null
          recommendations?: string | null
          status?: string
          location?: string
          purpose?: string
          findings?: string
          visitor_name?: string
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string | null
          visit_date?: string
          team_members?: string | null
          gps_coordinates?: string | null
          notes?: string | null
          violations?: string | null
          recommendations?: string | null
          status?: string
          location?: string
          purpose?: string
          findings?: string
          visitor_name?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'field_visits_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'development_projects'
            referencedColumns: ['id']
          },
        ]
      }
      project_attachments: {
        Row: {
          id: string
          project_id: string
          file_url: string
          file_name: string
          attachment_type: string
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          file_url: string
          file_name: string
          attachment_type: string
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          file_url?: string
          file_name?: string
          attachment_type?: string
          created_at?: string
        }
        Relationships: []
      }
      contracts: {
        Row: {
          id: string
          contract_number: string
          contractor_name: string
          project_id: string | null
          value: number
          start_date: string | null
          end_date: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          contract_number: string
          contractor_name: string
          project_id?: string | null
          value?: number
          start_date?: string | null
          end_date?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          contract_number?: string
          contractor_name?: string
          project_id?: string | null
          value?: number
          start_date?: string | null
          end_date?: string | null
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      complaints: {
        Row: {
          id: string
          citizen_name: string
          phone: string | null
          complaint_type: string
          description: string
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          citizen_name: string
          phone?: string | null
          complaint_type: string
          description: string
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          citizen_name?: string
          phone?: string | null
          complaint_type?: string
          description?: string
          status?: string
          created_at?: string
        }
        Relationships: []
      }
      investments: {
        Row: {
          id: string
          title: string
          sector: string
          estimated_cost: number
          status: string
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          sector: string
          estimated_cost?: number
          status?: string
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          sector?: string
          estimated_cost?: number
          status?: string
          description?: string | null
          created_at?: string
        }
        Relationships: []
      }
      promotions: {
        Row: {
          id: string
          employee_id: string
          old_grade: string | null
          new_grade: string
          promotion_date: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          old_grade?: string | null
          new_grade: string
          promotion_date: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          old_grade?: string | null
          new_grade?: string
          promotion_date?: string
          notes?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'promotions_employee_id_fkey'
            columns: ['employee_id']
            isOneToOne: false
            referencedRelation: 'employees'
            referencedColumns: ['id']
          },
        ]
      }
      custody: {
        Row: {
          id: string
          employee_id: string
          asset_name: string
          description: string | null
          delivery_date: string
          return_date: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          asset_name: string
          description?: string | null
          delivery_date: string
          return_date?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          asset_name?: string
          description?: string | null
          delivery_date?: string
          return_date?: string | null
          status?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'custody_employee_id_fkey'
            columns: ['employee_id']
            isOneToOne: false
            referencedRelation: 'employees'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: {
      consume_module_login_attempt: {
        Args: { p_identifier_hash: string; p_success: boolean }
        Returns: { allowed: boolean; retry_after_seconds: number }[]
      }
      next_archive_document_number: {
        Args: { p_document_type: string; p_document_year: number }
        Returns: string
      }
      next_development_project_code: {
        Args: { p_year: number }
        Returns: string
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type ActorResult = { actor: AuthenticatedActor } | { error: string }
export type AdminClientResult = { client: SupabaseClient<AdminDatabase> } | { error: string }

export async function getAuthenticatedActor(): Promise<ActorResult> {
  let supabaseConfig: ReturnType<typeof getSupabaseConfig>
  try {
    supabaseConfig = getSupabaseConfig()
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'إعدادات Supabase العامة مفقودة.' }
  }
  const cookieStore = await cookies()
  const sessionClient = createServerClient(supabaseConfig.url, supabaseConfig.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set(name, value, options)
        }
      },
    },
  })

  const { data: { user }, error: authError } = await sessionClient.auth.getUser()
  if (authError) return { error: `تعذر التحقق من جلسة المستخدم: ${authError.message}` }
  if (!user) return { error: 'يجب تسجيل الدخول لإتمام هذه العملية.' }

  const { data: profile, error: profileError } = await sessionClient
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return { error: `تعذر التحقق من صلاحية المستخدم${profileError ? `: ${profileError.message}` : '.'}` }
  }

  return {
    actor: {
      id: user.id,
      email: user.email ?? null,
      fullName: profile.full_name ?? user.user_metadata?.full_name ?? '',
      role: profile.role,
    },
  }
}

export function createSupabaseAdminClient(): AdminClientResult {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey) return { error: 'إعداد مفتاح خدمة Supabase مفقود على الخادم.' }

  let supabaseConfig: ReturnType<typeof getSupabaseConfig>
  try {
    supabaseConfig = getSupabaseConfig()
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'إعدادات Supabase العامة مفقودة.' }
  }

  return {
    client: createClient<AdminDatabase>(supabaseConfig.url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    }),
  }
}
