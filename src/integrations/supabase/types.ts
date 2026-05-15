export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      aaut_consultation_rates: {
        Row: {
          amount: number
          created_at: string
          effective_year: number
          id: string
          legal_basis: string | null
          rate_type: string
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          effective_year: number
          id?: string
          legal_basis?: string | null
          rate_type: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          effective_year?: number
          id?: string
          legal_basis?: string | null
          rate_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      aaut_lookup_table: {
        Row: {
          base_fee: number
          court_type: string | null
          created_at: string
          description: string | null
          id: string
          specialization: string
          updated_at: string
        }
        Insert: {
          base_fee: number
          court_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          specialization: string
          updated_at?: string
        }
        Update: {
          base_fee?: number
          court_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          specialization?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_ip_whitelist: {
        Row: {
          added_by: string | null
          created_at: string | null
          id: string
          ip_address: string
          is_active: boolean | null
          label: string | null
          updated_at: string | null
        }
        Insert: {
          added_by?: string | null
          created_at?: string | null
          id?: string
          ip_address: string
          is_active?: boolean | null
          label?: string | null
          updated_at?: string | null
        }
        Update: {
          added_by?: string | null
          created_at?: string | null
          id?: string
          ip_address?: string
          is_active?: boolean | null
          label?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      admin_otp_verifications: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          otp_code: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          otp_code: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          otp_code?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      appointment_action_log: {
        Row: {
          action_type: string
          actor_user_id: string | null
          appointment_id: string
          created_at: string
          id: string
          payload: Json | null
        }
        Insert: {
          action_type: string
          actor_user_id?: string | null
          appointment_id: string
          created_at?: string
          id?: string
          payload?: Json | null
        }
        Update: {
          action_type?: string
          actor_user_id?: string | null
          appointment_id?: string
          created_at?: string
          id?: string
          payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "appointment_action_log_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_action_log_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      appointment_internal_notes: {
        Row: {
          appointment_id: string
          created_at: string
          id: string
          lawyer_id: string
          note: string
          pinned: boolean
          updated_at: string
        }
        Insert: {
          appointment_id: string
          created_at?: string
          id?: string
          lawyer_id: string
          note: string
          pinned?: boolean
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          id?: string
          lawyer_id?: string
          note?: string
          pinned?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_internal_notes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_internal_notes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "appointment_internal_notes_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_internal_notes_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_reminders: {
        Row: {
          appointment_id: string
          created_at: string
          id: string
          reminder_type: string
          sent_at: string | null
        }
        Insert: {
          appointment_id: string
          created_at?: string
          id?: string
          reminder_type: string
          sent_at?: string | null
        }
        Update: {
          appointment_id?: string
          created_at?: string
          id?: string
          reminder_type?: string
          sent_at?: string | null
        }
        Relationships: []
      }
      appointment_reschedule_requests: {
        Row: {
          appointment_id: string
          client_response_note: string | null
          created_at: string
          expires_at: string
          id: string
          proposed_date: string
          proposed_end_time: string
          proposed_start_time: string
          reason: string | null
          requested_by_lawyer_id: string
          responded_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          appointment_id: string
          client_response_note?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          proposed_date: string
          proposed_end_time: string
          proposed_start_time: string
          reason?: string | null
          requested_by_lawyer_id: string
          responded_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          client_response_note?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          proposed_date?: string
          proposed_end_time?: string
          proposed_start_time?: string
          reason?: string | null
          requested_by_lawyer_id?: string
          responded_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_reschedule_requests_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_reschedule_requests_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "appointment_reschedule_requests_requested_by_lawyer_id_fkey"
            columns: ["requested_by_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_reschedule_requests_requested_by_lawyer_id_fkey"
            columns: ["requested_by_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_tags: {
        Row: {
          appointment_id: string
          color: string
          created_at: string
          id: string
          label: string
          lawyer_id: string
        }
        Insert: {
          appointment_id: string
          color?: string
          created_at?: string
          id?: string
          label: string
          lawyer_id: string
        }
        Update: {
          appointment_id?: string
          color?: string
          created_at?: string
          id?: string
          label?: string
          lawyer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_tags_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_tags_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "appointment_tags_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_tags_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_workflow_history: {
        Row: {
          action: string
          action_by: string | null
          action_by_user_id: string | null
          amount: number | null
          appointment_id: string
          created_at: string
          from_status: string | null
          id: string
          metadata: Json | null
          reason: string | null
          to_status: string
        }
        Insert: {
          action: string
          action_by?: string | null
          action_by_user_id?: string | null
          amount?: number | null
          appointment_id: string
          created_at?: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          reason?: string | null
          to_status: string
        }
        Update: {
          action?: string
          action_by?: string | null
          action_by_user_id?: string | null
          amount?: number | null
          appointment_id?: string
          created_at?: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          reason?: string | null
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_workflow_history_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_workflow_history_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      appointments: {
        Row: {
          admin_approval_deadline: string | null
          appointment_date: string
          auto_release_date: string | null
          bank_fee: number | null
          cancellation_reason: string | null
          cancelled_by: string | null
          client_id: string
          consultation_type: string
          created_at: string
          deposit_paid_at: string | null
          document_correction_deadline: string | null
          document_upload_deadline: string | null
          documents_verified: boolean | null
          end_time: string
          grand_total: number | null
          id: string
          lawyer_gross_amount: number | null
          lawyer_id: string
          lawyer_net_amount: number
          lawyer_response_deadline: string | null
          meet_link: string | null
          notes: string | null
          payment_release_status: string | null
          payment_status: string | null
          penalty_amount: number | null
          platform_fee: number | null
          remaining_payment_deadline: string | null
          start_time: string
          status: string | null
          updated_at: string
          workflow_status: string | null
        }
        Insert: {
          admin_approval_deadline?: string | null
          appointment_date: string
          auto_release_date?: string | null
          bank_fee?: number | null
          cancellation_reason?: string | null
          cancelled_by?: string | null
          client_id: string
          consultation_type: string
          created_at?: string
          deposit_paid_at?: string | null
          document_correction_deadline?: string | null
          document_upload_deadline?: string | null
          documents_verified?: boolean | null
          end_time: string
          grand_total?: number | null
          id?: string
          lawyer_gross_amount?: number | null
          lawyer_id: string
          lawyer_net_amount: number
          lawyer_response_deadline?: string | null
          meet_link?: string | null
          notes?: string | null
          payment_release_status?: string | null
          payment_status?: string | null
          penalty_amount?: number | null
          platform_fee?: number | null
          remaining_payment_deadline?: string | null
          start_time: string
          status?: string | null
          updated_at?: string
          workflow_status?: string | null
        }
        Update: {
          admin_approval_deadline?: string | null
          appointment_date?: string
          auto_release_date?: string | null
          bank_fee?: number | null
          cancellation_reason?: string | null
          cancelled_by?: string | null
          client_id?: string
          consultation_type?: string
          created_at?: string
          deposit_paid_at?: string | null
          document_correction_deadline?: string | null
          document_upload_deadline?: string | null
          documents_verified?: boolean | null
          end_time?: string
          grand_total?: number | null
          id?: string
          lawyer_gross_amount?: number | null
          lawyer_id?: string
          lawyer_net_amount?: number
          lawyer_response_deadline?: string | null
          meet_link?: string | null
          notes?: string | null
          payment_release_status?: string | null
          payment_status?: string | null
          penalty_amount?: number | null
          platform_fee?: number | null
          remaining_payment_deadline?: string | null
          start_time?: string
          status?: string | null
          updated_at?: string
          workflow_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: unknown
          metadata: Json | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      bank_transfer_receipts: {
        Row: {
          admin_verified: boolean | null
          admin_verified_at: string | null
          admin_verified_by: string | null
          amount: number
          appointment_id: string
          client_id: string
          created_at: string
          description: string | null
          file_name: string
          file_path: string
          file_size: number
          id: string
          installment_payment_id: string | null
          lawyer_verified: boolean | null
          lawyer_verified_at: string | null
          lawyer_verified_by: string | null
          mime_type: string
          payment_plan_id: string | null
          rejection_reason: string | null
          sender_iban: string | null
          sender_name: string | null
          status: string
          transfer_date: string | null
          updated_at: string
        }
        Insert: {
          admin_verified?: boolean | null
          admin_verified_at?: string | null
          admin_verified_by?: string | null
          amount: number
          appointment_id: string
          client_id: string
          created_at?: string
          description?: string | null
          file_name: string
          file_path: string
          file_size: number
          id?: string
          installment_payment_id?: string | null
          lawyer_verified?: boolean | null
          lawyer_verified_at?: string | null
          lawyer_verified_by?: string | null
          mime_type: string
          payment_plan_id?: string | null
          rejection_reason?: string | null
          sender_iban?: string | null
          sender_name?: string | null
          status?: string
          transfer_date?: string | null
          updated_at?: string
        }
        Update: {
          admin_verified?: boolean | null
          admin_verified_at?: string | null
          admin_verified_by?: string | null
          amount?: number
          appointment_id?: string
          client_id?: string
          created_at?: string
          description?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          installment_payment_id?: string | null
          lawyer_verified?: boolean | null
          lawyer_verified_at?: string | null
          lawyer_verified_by?: string | null
          mime_type?: string
          payment_plan_id?: string | null
          rejection_reason?: string | null
          sender_iban?: string | null
          sender_name?: string | null
          status?: string
          transfer_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_transfer_receipts_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transfer_receipts_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "bank_transfer_receipts_installment_payment_id_fkey"
            columns: ["installment_payment_id"]
            isOneToOne: false
            referencedRelation: "installment_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transfer_receipts_payment_plan_id_fkey"
            columns: ["payment_plan_id"]
            isOneToOne: false
            referencedRelation: "lawyer_payment_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      case_applications: {
        Row: {
          case_listing_id: string
          consultation_fee_proposed: number | null
          consultation_status: string
          created_at: string
          id: string
          lawyer_id: string
          message: string | null
          status: string
          updated_at: string
        }
        Insert: {
          case_listing_id: string
          consultation_fee_proposed?: number | null
          consultation_status?: string
          created_at?: string
          id?: string
          lawyer_id: string
          message?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          case_listing_id?: string
          consultation_fee_proposed?: number | null
          consultation_status?: string
          created_at?: string
          id?: string
          lawyer_id?: string
          message?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      case_documents: {
        Row: {
          case_listing_id: string
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          id: string
          mime_type: string
          updated_at: string
          uploaded_by: string
        }
        Insert: {
          case_listing_id: string
          created_at?: string
          file_name: string
          file_path: string
          file_size: number
          id?: string
          mime_type: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          case_listing_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          mime_type?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      case_file_documents: {
        Row: {
          case_file_id: string
          created_at: string
          document_label: string | null
          file_name: string
          file_path: string
          file_size: number
          id: string
          mime_type: string
          step_id: string | null
          uploaded_at: string
        }
        Insert: {
          case_file_id: string
          created_at?: string
          document_label?: string | null
          file_name: string
          file_path: string
          file_size: number
          id?: string
          mime_type: string
          step_id?: string | null
          uploaded_at?: string
        }
        Update: {
          case_file_id?: string
          created_at?: string
          document_label?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          mime_type?: string
          step_id?: string | null
          uploaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_file_documents_case_file_id_fkey"
            columns: ["case_file_id"]
            isOneToOne: false
            referencedRelation: "lawyer_case_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_file_documents_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "case_file_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      case_file_hearings: {
        Row: {
          action_items: Json | null
          case_file_id: string | null
          created_at: string
          document_suggestions: Json | null
          duration_seconds: number
          hearing_date: string
          id: string
          lawyer_id: string
          roadmap: Json | null
          roles: Json
          segments: Json
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          action_items?: Json | null
          case_file_id?: string | null
          created_at?: string
          document_suggestions?: Json | null
          duration_seconds?: number
          hearing_date?: string
          id?: string
          lawyer_id: string
          roadmap?: Json | null
          roles?: Json
          segments?: Json
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          action_items?: Json | null
          case_file_id?: string | null
          created_at?: string
          document_suggestions?: Json | null
          duration_seconds?: number
          hearing_date?: string
          id?: string
          lawyer_id?: string
          roadmap?: Json | null
          roles?: Json
          segments?: Json
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_file_hearings_case_file_id_fkey"
            columns: ["case_file_id"]
            isOneToOne: false
            referencedRelation: "lawyer_case_files"
            referencedColumns: ["id"]
          },
        ]
      }
      case_file_notes: {
        Row: {
          case_file_id: string
          content: string
          created_at: string
          id: string
          step_id: string | null
          updated_at: string
        }
        Insert: {
          case_file_id: string
          content: string
          created_at?: string
          id?: string
          step_id?: string | null
          updated_at?: string
        }
        Update: {
          case_file_id?: string
          content?: string
          created_at?: string
          id?: string
          step_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_file_notes_case_file_id_fkey"
            columns: ["case_file_id"]
            isOneToOne: false
            referencedRelation: "lawyer_case_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_file_notes_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "case_file_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      case_file_steps: {
        Row: {
          case_file_id: string
          completed_at: string | null
          created_at: string
          description: string | null
          id: string
          is_completed: boolean | null
          is_manual: boolean | null
          is_optional: boolean | null
          lawyer_notes: string | null
          required_documents: string[] | null
          step_order: number
          title: string
          updated_at: string
        }
        Insert: {
          case_file_id: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_completed?: boolean | null
          is_manual?: boolean | null
          is_optional?: boolean | null
          lawyer_notes?: string | null
          required_documents?: string[] | null
          step_order: number
          title: string
          updated_at?: string
        }
        Update: {
          case_file_id?: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_completed?: boolean | null
          is_manual?: boolean | null
          is_optional?: boolean | null
          lawyer_notes?: string | null
          required_documents?: string[] | null
          step_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_file_steps_case_file_id_fkey"
            columns: ["case_file_id"]
            isOneToOne: false
            referencedRelation: "lawyer_case_files"
            referencedColumns: ["id"]
          },
        ]
      }
      case_listing_fees: {
        Row: {
          aaut_base_fee: number
          case_listing_id: string | null
          client_id: string
          created_at: string
          expires_at: string
          fee_amount: number
          fee_label: string
          id: string
          iyzico_token: string | null
          paid_at: string | null
          refund_reason: string | null
          refunded_at: string | null
          specialization: string
          status: string
          updated_at: string
        }
        Insert: {
          aaut_base_fee: number
          case_listing_id?: string | null
          client_id: string
          created_at?: string
          expires_at?: string
          fee_amount: number
          fee_label?: string
          id?: string
          iyzico_token?: string | null
          paid_at?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          specialization: string
          status?: string
          updated_at?: string
        }
        Update: {
          aaut_base_fee?: number
          case_listing_id?: string | null
          client_id?: string
          created_at?: string
          expires_at?: string
          fee_amount?: number
          fee_label?: string
          id?: string
          iyzico_token?: string | null
          paid_at?: string | null
          refund_reason?: string | null
          refunded_at?: string | null
          specialization?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_listing_fees_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      case_listings: {
        Row: {
          budget: number
          client_id: string
          created_at: string
          description: string
          expires_at: string
          id: string
          lawyer_id: string | null
          metadata: Json | null
          selected_lawyer_id: string | null
          specialization: string
          status: string
          title: string
          updated_at: string
          visibility: string
        }
        Insert: {
          budget: number
          client_id: string
          created_at?: string
          description: string
          expires_at?: string
          id?: string
          lawyer_id?: string | null
          metadata?: Json | null
          selected_lawyer_id?: string | null
          specialization: string
          status?: string
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          budget?: number
          client_id?: string
          created_at?: string
          description?: string
          expires_at?: string
          id?: string
          lawyer_id?: string | null
          metadata?: Json | null
          selected_lawyer_id?: string | null
          specialization?: string
          status?: string
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_listings_selected_lawyer_id_fkey"
            columns: ["selected_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_listings_selected_lawyer_id_fkey"
            columns: ["selected_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      case_party_info: {
        Row: {
          appointment_id: string
          approved_at: string | null
          approved_by: string | null
          client_first_name: string | null
          client_is_foreign: boolean | null
          client_last_name: string | null
          client_nationality: string | null
          client_submitted_at: string | null
          client_tc_no: string | null
          correction_reason: string | null
          created_at: string
          dispute_amount: string | null
          icra_dairesi: string | null
          icra_dosya_no: string | null
          id: string
          lawyer_reviewed_at: string | null
          opponent_company_document_path: string | null
          opponent_company_name: string | null
          opponent_company_unknown: boolean | null
          opponent_first_name: string | null
          opponent_government_description: string | null
          opponent_government_name: string | null
          opponent_government_unit: string | null
          opponent_is_foreign: boolean | null
          opponent_last_name: string | null
          opponent_nationality: string | null
          opponent_passport_no: string | null
          opponent_tc_no: string | null
          opponent_type: string | null
          status: string
          updated_at: string
        }
        Insert: {
          appointment_id: string
          approved_at?: string | null
          approved_by?: string | null
          client_first_name?: string | null
          client_is_foreign?: boolean | null
          client_last_name?: string | null
          client_nationality?: string | null
          client_submitted_at?: string | null
          client_tc_no?: string | null
          correction_reason?: string | null
          created_at?: string
          dispute_amount?: string | null
          icra_dairesi?: string | null
          icra_dosya_no?: string | null
          id?: string
          lawyer_reviewed_at?: string | null
          opponent_company_document_path?: string | null
          opponent_company_name?: string | null
          opponent_company_unknown?: boolean | null
          opponent_first_name?: string | null
          opponent_government_description?: string | null
          opponent_government_name?: string | null
          opponent_government_unit?: string | null
          opponent_is_foreign?: boolean | null
          opponent_last_name?: string | null
          opponent_nationality?: string | null
          opponent_passport_no?: string | null
          opponent_tc_no?: string | null
          opponent_type?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          approved_at?: string | null
          approved_by?: string | null
          client_first_name?: string | null
          client_is_foreign?: boolean | null
          client_last_name?: string | null
          client_nationality?: string | null
          client_submitted_at?: string | null
          client_tc_no?: string | null
          correction_reason?: string | null
          created_at?: string
          dispute_amount?: string | null
          icra_dairesi?: string | null
          icra_dosya_no?: string | null
          id?: string
          lawyer_reviewed_at?: string | null
          opponent_company_document_path?: string | null
          opponent_company_name?: string | null
          opponent_company_unknown?: boolean | null
          opponent_first_name?: string | null
          opponent_government_description?: string | null
          opponent_government_name?: string | null
          opponent_government_unit?: string | null
          opponent_is_foreign?: boolean | null
          opponent_last_name?: string | null
          opponent_nationality?: string | null
          opponent_passport_no?: string | null
          opponent_tc_no?: string | null
          opponent_type?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_party_info_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_party_info_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      case_timeline: {
        Row: {
          case_listing_id: string
          created_at: string | null
          created_by: string | null
          description: string | null
          event_type: string
          id: string
          metadata: Json | null
          title: string
        }
        Insert: {
          case_listing_id: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          title: string
        }
        Update: {
          case_listing_id?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_timeline_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      client_balances: {
        Row: {
          balance: number
          client_id: string
          created_at: string
          id: string
          updated_at: string
        }
        Insert: {
          balance?: number
          client_id: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          balance?: number
          client_id?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_balances_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_hearings: {
        Row: {
          appointment_id: string | null
          case_file_id: string | null
          client_id: string
          court_name: string | null
          created_at: string
          hearing_date: string
          hearing_type: string | null
          id: string
          lawyer_id: string
          notes: string | null
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          case_file_id?: string | null
          client_id: string
          court_name?: string | null
          created_at?: string
          hearing_date: string
          hearing_type?: string | null
          id?: string
          lawyer_id: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          case_file_id?: string | null
          client_id?: string
          court_name?: string | null
          created_at?: string
          hearing_date?: string
          hearing_type?: string | null
          id?: string
          lawyer_id?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_hearings_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_hearings_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "client_hearings_case_file_id_fkey"
            columns: ["case_file_id"]
            isOneToOne: false
            referencedRelation: "lawyer_case_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_hearings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_hearings_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_hearings_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      client_payment_requests: {
        Row: {
          amount: number
          appointment_id: string | null
          client_id: string
          created_at: string
          description: string
          expires_at: string
          id: string
          iyzico_token: string | null
          lawyer_id: string
          paid_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount: number
          appointment_id?: string | null
          client_id: string
          created_at?: string
          description?: string
          expires_at?: string
          id?: string
          iyzico_token?: string | null
          lawyer_id: string
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          description?: string
          expires_at?: string
          id?: string
          iyzico_token?: string | null
          lawyer_id?: string
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_payment_requests_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_payment_requests_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "client_payment_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_payment_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_payment_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      client_question_answers: {
        Row: {
          answers: Json
          appointment_id: string
          calculated_impact_percent: number | null
          client_id: string
          created_at: string
          id: string
          nispi_amount: number | null
          specialization: string
          total_price: number | null
          updated_at: string
        }
        Insert: {
          answers?: Json
          appointment_id: string
          calculated_impact_percent?: number | null
          client_id: string
          created_at?: string
          id?: string
          nispi_amount?: number | null
          specialization: string
          total_price?: number | null
          updated_at?: string
        }
        Update: {
          answers?: Json
          appointment_id?: string
          calculated_impact_percent?: number | null
          client_id?: string
          created_at?: string
          id?: string
          nispi_amount?: number | null
          specialization?: string
          total_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_question_answers_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_question_answers_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "client_question_answers_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      consultation_deposits: {
        Row: {
          auto_release_date: string | null
          bank_fee: number
          case_application_id: string
          case_listing_id: string
          client_id: string
          consultation_amount: number
          consulted_at: string | null
          created_at: string
          credited_appointment_id: string | null
          credited_at: string | null
          decision_made_at: string | null
          decision_metadata: Json | null
          decision_outcome: string | null
          grand_total: number
          id: string
          iyzico_token: string | null
          lawyer_id: string
          linked_appointment_id: string | null
          metadata: Json | null
          paid_at: string | null
          payment_status: string
          platform_fee: number
          refund_reason: string | null
          refunded_at: string | null
          session_format: string
          session_mode: string
          status: string
          updated_at: string
        }
        Insert: {
          auto_release_date?: string | null
          bank_fee?: number
          case_application_id: string
          case_listing_id: string
          client_id: string
          consultation_amount: number
          consulted_at?: string | null
          created_at?: string
          credited_appointment_id?: string | null
          credited_at?: string | null
          decision_made_at?: string | null
          decision_metadata?: Json | null
          decision_outcome?: string | null
          grand_total: number
          id?: string
          iyzico_token?: string | null
          lawyer_id: string
          linked_appointment_id?: string | null
          metadata?: Json | null
          paid_at?: string | null
          payment_status?: string
          platform_fee?: number
          refund_reason?: string | null
          refunded_at?: string | null
          session_format?: string
          session_mode?: string
          status?: string
          updated_at?: string
        }
        Update: {
          auto_release_date?: string | null
          bank_fee?: number
          case_application_id?: string
          case_listing_id?: string
          client_id?: string
          consultation_amount?: number
          consulted_at?: string | null
          created_at?: string
          credited_appointment_id?: string | null
          credited_at?: string | null
          decision_made_at?: string | null
          decision_metadata?: Json | null
          decision_outcome?: string | null
          grand_total?: number
          id?: string
          iyzico_token?: string | null
          lawyer_id?: string
          linked_appointment_id?: string | null
          metadata?: Json | null
          paid_at?: string | null
          payment_status?: string
          platform_fee?: number
          refund_reason?: string | null
          refunded_at?: string | null
          session_format?: string
          session_mode?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_deposits_case_application_id_fkey"
            columns: ["case_application_id"]
            isOneToOne: true
            referencedRelation: "case_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_deposits_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_deposits_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_deposits_credited_appointment_id_fkey"
            columns: ["credited_appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_deposits_credited_appointment_id_fkey"
            columns: ["credited_appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "consultation_deposits_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_deposits_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_deposits_linked_appointment_id_fkey"
            columns: ["linked_appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_deposits_linked_appointment_id_fkey"
            columns: ["linked_appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      consultation_requests: {
        Row: {
          case_listing_id: string
          client_id: string
          client_message: string | null
          created_at: string
          expires_at: string
          id: string
          lawyer_id: string
          lawyer_response: string | null
          responded_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          case_listing_id: string
          client_id: string
          client_message?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          lawyer_id: string
          lawyer_response?: string | null
          responded_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          case_listing_id?: string
          client_id?: string
          client_message?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          lawyer_id?: string
          lawyer_response?: string | null
          responded_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_requests_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      corpus_documents: {
        Row: {
          body: string
          created_at: string
          embedding: string | null
          id: string
          identifier: string
          meta: Json | null
          source: string
          title: string | null
        }
        Insert: {
          body: string
          created_at?: string
          embedding?: string | null
          id?: string
          identifier: string
          meta?: Json | null
          source: string
          title?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          embedding?: string | null
          id?: string
          identifier?: string
          meta?: Json | null
          source?: string
          title?: string | null
        }
        Relationships: []
      }
      data_retention_policies: {
        Row: {
          created_at: string
          description: string | null
          id: string
          legal_basis: string | null
          retention_days: number
          table_name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          legal_basis?: string | null
          retention_days: number
          table_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          legal_basis?: string | null
          retention_days?: number
          table_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      document_downloads: {
        Row: {
          byte_size: number | null
          document_id: string
          downloaded_at: string
          downloaded_by: string | null
          format: string
          id: string
        }
        Insert: {
          byte_size?: number | null
          document_id: string
          downloaded_at?: string
          downloaded_by?: string | null
          format: string
          id?: string
        }
        Update: {
          byte_size?: number | null
          document_id?: string
          downloaded_at?: string
          downloaded_by?: string | null
          format?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_downloads_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "generated_case_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_field_collection: {
        Row: {
          answer_value: string | null
          answered_at: string | null
          case_listing_id: string | null
          client_id: string
          created_at: string
          field_key: string
          field_label: string
          field_type: string
          generated_document_id: string | null
          help_text: string | null
          id: string
          lawyer_id: string
          status: string
          template_id: string
          updated_at: string
        }
        Insert: {
          answer_value?: string | null
          answered_at?: string | null
          case_listing_id?: string | null
          client_id: string
          created_at?: string
          field_key: string
          field_label: string
          field_type: string
          generated_document_id?: string | null
          help_text?: string | null
          id?: string
          lawyer_id: string
          status?: string
          template_id: string
          updated_at?: string
        }
        Update: {
          answer_value?: string | null
          answered_at?: string | null
          case_listing_id?: string | null
          client_id?: string
          created_at?: string
          field_key?: string
          field_label?: string
          field_type?: string
          generated_document_id?: string | null
          help_text?: string | null
          id?: string
          lawyer_id?: string
          status?: string
          template_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_field_collection_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_field_collection_generated_document_id_fkey"
            columns: ["generated_document_id"]
            isOneToOne: false
            referencedRelation: "generated_case_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_precedent_citations: {
        Row: {
          case_number: string | null
          cite_index: number
          court: string | null
          created_at: string
          decision_date: string | null
          document_id: string | null
          excerpt: string | null
          generated_document_id: string
          id: string
          source: string | null
          source_url: string | null
        }
        Insert: {
          case_number?: string | null
          cite_index: number
          court?: string | null
          created_at?: string
          decision_date?: string | null
          document_id?: string | null
          excerpt?: string | null
          generated_document_id: string
          id?: string
          source?: string | null
          source_url?: string | null
        }
        Update: {
          case_number?: string | null
          cite_index?: number
          court?: string | null
          created_at?: string
          decision_date?: string | null
          document_id?: string | null
          excerpt?: string | null
          generated_document_id?: string
          id?: string
          source?: string | null
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_precedent_citations_generated_document_id_fkey"
            columns: ["generated_document_id"]
            isOneToOne: false
            referencedRelation: "generated_case_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_versions: {
        Row: {
          content_html: string | null
          content_markdown: string | null
          created_at: string
          created_by: string | null
          doc_model: Json | null
          document_id: string
          field_values: Json | null
          id: string
          status: string | null
          version: number
        }
        Insert: {
          content_html?: string | null
          content_markdown?: string | null
          created_at?: string
          created_by?: string | null
          doc_model?: Json | null
          document_id: string
          field_values?: Json | null
          id?: string
          status?: string | null
          version: number
        }
        Update: {
          content_html?: string | null
          content_markdown?: string | null
          created_at?: string
          created_by?: string | null
          doc_model?: Json | null
          document_id?: string
          field_values?: Json | null
          id?: string
          status?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "generated_case_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      eft_payment_requests: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          expires_at: string
          id: string
          metadata: Json | null
          paid_at: string | null
          recipient_bank: string | null
          recipient_iban: string | null
          recipient_name: string | null
          reference_code: string
          sender_iban: string | null
          sender_name: string | null
          status: string
          target_id: string
          target_type: string
          transfer_reference: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          expires_at?: string
          id?: string
          metadata?: Json | null
          paid_at?: string | null
          recipient_bank?: string | null
          recipient_iban?: string | null
          recipient_name?: string | null
          reference_code: string
          sender_iban?: string | null
          sender_name?: string | null
          status?: string
          target_id: string
          target_type: string
          transfer_reference?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          expires_at?: string
          id?: string
          metadata?: Json | null
          paid_at?: string | null
          recipient_bank?: string | null
          recipient_iban?: string | null
          recipient_name?: string | null
          reference_code?: string
          sender_iban?: string | null
          sender_name?: string | null
          status?: string
          target_id?: string
          target_type?: string
          transfer_reference?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      encrypted_sensitive_data: {
        Row: {
          created_at: string
          encrypted_value: string | null
          field_name: string
          id: string
          record_id: string
          record_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          encrypted_value?: string | null
          field_name: string
          id?: string
          record_id: string
          record_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          encrypted_value?: string | null
          field_name?: string
          id?: string
          record_id?: string
          record_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      encryption_audit_log: {
        Row: {
          created_at: string
          field_name: string | null
          id: string
          ip_address: unknown
          operation: string
          record_id: string | null
          record_type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          field_name?: string | null
          id?: string
          ip_address?: unknown
          operation: string
          record_id?: string | null
          record_type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          field_name?: string | null
          id?: string
          ip_address?: unknown
          operation?: string
          record_id?: string | null
          record_type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      failed_login_attempts: {
        Row: {
          attempt_count: number | null
          blocked_until: string | null
          created_at: string
          email: string
          id: string
          ip_address: unknown
          last_attempt: string
        }
        Insert: {
          attempt_count?: number | null
          blocked_until?: string | null
          created_at?: string
          email: string
          id?: string
          ip_address: unknown
          last_attempt?: string
        }
        Update: {
          attempt_count?: number | null
          blocked_until?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: unknown
          last_attempt?: string
        }
        Relationships: []
      }
      file_access_logs: {
        Row: {
          access_type: string
          bucket_name: string
          created_at: string
          file_path: string
          file_upload_id: string | null
          id: string
          ip_address: unknown
          signed_url_expires_at: string | null
          success: boolean | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          access_type?: string
          bucket_name: string
          created_at?: string
          file_path: string
          file_upload_id?: string | null
          id?: string
          ip_address?: unknown
          signed_url_expires_at?: string | null
          success?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          access_type?: string
          bucket_name?: string
          created_at?: string
          file_path?: string
          file_upload_id?: string | null
          id?: string
          ip_address?: unknown
          signed_url_expires_at?: string | null
          success?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "file_access_logs_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      file_scan_logs: {
        Row: {
          created_at: string
          extension_blocked: boolean | null
          file_path: string
          file_size: number | null
          file_upload_id: string | null
          id: string
          magic_bytes_match: boolean | null
          mime_type: string | null
          provider: string | null
          raw_response: Json | null
          scan_duration_ms: number | null
          scan_engine: string | null
          scan_status: string
          scanned_at: string | null
          threat_name: string | null
        }
        Insert: {
          created_at?: string
          extension_blocked?: boolean | null
          file_path: string
          file_size?: number | null
          file_upload_id?: string | null
          id?: string
          magic_bytes_match?: boolean | null
          mime_type?: string | null
          provider?: string | null
          raw_response?: Json | null
          scan_duration_ms?: number | null
          scan_engine?: string | null
          scan_status?: string
          scanned_at?: string | null
          threat_name?: string | null
        }
        Update: {
          created_at?: string
          extension_blocked?: boolean | null
          file_path?: string
          file_size?: number | null
          file_upload_id?: string | null
          id?: string
          magic_bytes_match?: boolean | null
          mime_type?: string | null
          provider?: string | null
          raw_response?: Json | null
          scan_duration_ms?: number | null
          scan_engine?: string | null
          scan_status?: string
          scanned_at?: string | null
          threat_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "file_scan_logs_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      file_uploads: {
        Row: {
          av_scan_provider: string | null
          av_scan_result: Json | null
          bucket_name: string | null
          created_at: string
          download_count: number | null
          extension_valid: boolean | null
          file_name: string
          file_size: number
          id: string
          is_deleted: boolean | null
          last_accessed_at: string | null
          magic_bytes_valid: boolean | null
          mime_type: string
          original_name: string | null
          quarantine_reason: string | null
          quarantined: boolean | null
          sanitized_name: string | null
          scan_result: string | null
          scanned_at: string | null
          storage_path: string
          upload_type: string
          user_id: string
          virus_scan_status: string | null
        }
        Insert: {
          av_scan_provider?: string | null
          av_scan_result?: Json | null
          bucket_name?: string | null
          created_at?: string
          download_count?: number | null
          extension_valid?: boolean | null
          file_name: string
          file_size: number
          id?: string
          is_deleted?: boolean | null
          last_accessed_at?: string | null
          magic_bytes_valid?: boolean | null
          mime_type: string
          original_name?: string | null
          quarantine_reason?: string | null
          quarantined?: boolean | null
          sanitized_name?: string | null
          scan_result?: string | null
          scanned_at?: string | null
          storage_path: string
          upload_type: string
          user_id: string
          virus_scan_status?: string | null
        }
        Update: {
          av_scan_provider?: string | null
          av_scan_result?: Json | null
          bucket_name?: string | null
          created_at?: string
          download_count?: number | null
          extension_valid?: boolean | null
          file_name?: string
          file_size?: number
          id?: string
          is_deleted?: boolean | null
          last_accessed_at?: string | null
          magic_bytes_valid?: boolean | null
          mime_type?: string
          original_name?: string | null
          quarantine_reason?: string | null
          quarantined?: boolean | null
          sanitized_name?: string | null
          scan_result?: string | null
          scanned_at?: string | null
          storage_path?: string
          upload_type?: string
          user_id?: string
          virus_scan_status?: string | null
        }
        Relationships: []
      }
      generated_case_documents: {
        Row: {
          ai_completion_tokens: number | null
          ai_model: string | null
          ai_prompt_tokens: number | null
          appointment_id: string | null
          case_file_id: string | null
          case_listing_id: string | null
          client_id: string | null
          content_html: string | null
          content_markdown: string | null
          created_at: string
          doc_model: Json | null
          download_count: number
          field_values: Json
          finalized_at: string | null
          generation_ms: number | null
          id: string
          last_downloaded_at: string | null
          last_downloaded_format: string | null
          lawyer_id: string
          parent_document_id: string | null
          specialization: string
          status: string
          template_category: string
          template_id: string
          template_title: string
          updated_at: string
          version: number
        }
        Insert: {
          ai_completion_tokens?: number | null
          ai_model?: string | null
          ai_prompt_tokens?: number | null
          appointment_id?: string | null
          case_file_id?: string | null
          case_listing_id?: string | null
          client_id?: string | null
          content_html?: string | null
          content_markdown?: string | null
          created_at?: string
          doc_model?: Json | null
          download_count?: number
          field_values?: Json
          finalized_at?: string | null
          generation_ms?: number | null
          id?: string
          last_downloaded_at?: string | null
          last_downloaded_format?: string | null
          lawyer_id: string
          parent_document_id?: string | null
          specialization: string
          status?: string
          template_category: string
          template_id: string
          template_title: string
          updated_at?: string
          version?: number
        }
        Update: {
          ai_completion_tokens?: number | null
          ai_model?: string | null
          ai_prompt_tokens?: number | null
          appointment_id?: string | null
          case_file_id?: string | null
          case_listing_id?: string | null
          client_id?: string | null
          content_html?: string | null
          content_markdown?: string | null
          created_at?: string
          doc_model?: Json | null
          download_count?: number
          field_values?: Json
          finalized_at?: string | null
          generation_ms?: number | null
          id?: string
          last_downloaded_at?: string | null
          last_downloaded_format?: string | null
          lawyer_id?: string
          parent_document_id?: string | null
          specialization?: string
          status?: string
          template_category?: string
          template_id?: string
          template_title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "generated_case_documents_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_case_documents_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "generated_case_documents_case_file_id_fkey"
            columns: ["case_file_id"]
            isOneToOne: false
            referencedRelation: "lawyer_case_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_case_documents_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_case_documents_parent_document_id_fkey"
            columns: ["parent_document_id"]
            isOneToOne: false
            referencedRelation: "generated_case_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      google_tokens: {
        Row: {
          access_token: string
          created_at: string
          email: string
          expires_at: string
          google_user_id: string
          id: string
          refresh_token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token: string
          created_at?: string
          email: string
          expires_at: string
          google_user_id: string
          id?: string
          refresh_token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          created_at?: string
          email?: string
          expires_at?: string
          google_user_id?: string
          id?: string
          refresh_token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hub_hearings: {
        Row: {
          appointment_id: string | null
          case_listing_id: string | null
          case_ref: string | null
          client_user_id: string | null
          confirmed_by_client: boolean
          created_at: string
          created_by: string | null
          date: string
          done: boolean
          id: string
          kind: string
          lawyer_user_id: string | null
          note: string | null
          reminder_offset_minutes: number[]
          time: string | null
          title: string
          updated_at: string
          user_id: string
          visibility: string
        }
        Insert: {
          appointment_id?: string | null
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          confirmed_by_client?: boolean
          created_at?: string
          created_by?: string | null
          date: string
          done?: boolean
          id?: string
          kind: string
          lawyer_user_id?: string | null
          note?: string | null
          reminder_offset_minutes?: number[]
          time?: string | null
          title: string
          updated_at?: string
          user_id: string
          visibility?: string
        }
        Update: {
          appointment_id?: string | null
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          confirmed_by_client?: boolean
          created_at?: string
          created_by?: string | null
          date?: string
          done?: boolean
          id?: string
          kind?: string
          lawyer_user_id?: string | null
          note?: string | null
          reminder_offset_minutes?: number[]
          time?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          visibility?: string
        }
        Relationships: []
      }
      hub_notes: {
        Row: {
          appointment_id: string | null
          body: string
          case_listing_id: string | null
          case_ref: string | null
          client_user_id: string | null
          created_at: string
          created_by: string | null
          id: string
          lawyer_user_id: string | null
          pinned: boolean
          tags: string[]
          title: string
          updated_at: string
          user_id: string
          visibility: string
        }
        Insert: {
          appointment_id?: string | null
          body?: string
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          lawyer_user_id?: string | null
          pinned?: boolean
          tags?: string[]
          title?: string
          updated_at?: string
          user_id: string
          visibility?: string
        }
        Update: {
          appointment_id?: string | null
          body?: string
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          lawyer_user_id?: string | null
          pinned?: boolean
          tags?: string[]
          title?: string
          updated_at?: string
          user_id?: string
          visibility?: string
        }
        Relationships: []
      }
      hub_tasks: {
        Row: {
          appointment_id: string | null
          assigned_to: string
          case_listing_id: string | null
          case_ref: string | null
          client_user_id: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string | null
          done: boolean
          due: string | null
          id: string
          lawyer_user_id: string | null
          priority: string
          requires_client_approval: boolean
          title: string
          updated_at: string
          user_id: string
          visibility: string
        }
        Insert: {
          appointment_id?: string | null
          assigned_to?: string
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          done?: boolean
          due?: string | null
          id?: string
          lawyer_user_id?: string | null
          priority?: string
          requires_client_approval?: boolean
          title: string
          updated_at?: string
          user_id: string
          visibility?: string
        }
        Update: {
          appointment_id?: string | null
          assigned_to?: string
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          done?: boolean
          due?: string | null
          id?: string
          lawyer_user_id?: string | null
          priority?: string
          requires_client_approval?: boolean
          title?: string
          updated_at?: string
          user_id?: string
          visibility?: string
        }
        Relationships: []
      }
      hub_timeline: {
        Row: {
          actor_role: string
          appointment_id: string | null
          auto_generated: boolean
          case_listing_id: string | null
          case_ref: string | null
          client_user_id: string | null
          created_at: string
          created_by: string | null
          date: string
          id: string
          lawyer_user_id: string | null
          note: string | null
          stage: string
          title: string
          updated_at: string
          user_id: string
          visibility: string
        }
        Insert: {
          actor_role?: string
          appointment_id?: string | null
          auto_generated?: boolean
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          created_at?: string
          created_by?: string | null
          date: string
          id?: string
          lawyer_user_id?: string | null
          note?: string | null
          stage: string
          title: string
          updated_at?: string
          user_id: string
          visibility?: string
        }
        Update: {
          actor_role?: string
          appointment_id?: string | null
          auto_generated?: boolean
          case_listing_id?: string | null
          case_ref?: string | null
          client_user_id?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          lawyer_user_id?: string | null
          note?: string | null
          stage?: string
          title?: string
          updated_at?: string
          user_id?: string
          visibility?: string
        }
        Relationships: []
      }
      installment_payments: {
        Row: {
          amount: number
          appointment_id: string
          bank_fee: number
          client_id: string
          client_platform_fee: number
          consultation_deposit_id: string | null
          created_at: string
          credit_from_consultation: number
          due_date: string
          eft_receipt_url: string | null
          grand_total: number
          id: string
          installment_number: number
          lawyer_gross_amount: number
          lawyer_net_amount: number
          lawyer_platform_fee: number
          linked_step_id: string | null
          linked_step_title: string | null
          paid_at: string | null
          payment_method: string | null
          payment_plan_id: string
          plan_id: string | null
          selected_bank: string | null
          selected_installment_count: number | null
          status: string
          subtotal: number
          transaction_id: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          appointment_id: string
          bank_fee?: number
          client_id: string
          client_platform_fee?: number
          consultation_deposit_id?: string | null
          created_at?: string
          credit_from_consultation?: number
          due_date: string
          eft_receipt_url?: string | null
          grand_total?: number
          id?: string
          installment_number: number
          lawyer_gross_amount?: number
          lawyer_net_amount?: number
          lawyer_platform_fee?: number
          linked_step_id?: string | null
          linked_step_title?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_plan_id: string
          plan_id?: string | null
          selected_bank?: string | null
          selected_installment_count?: number | null
          status?: string
          subtotal?: number
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          appointment_id?: string
          bank_fee?: number
          client_id?: string
          client_platform_fee?: number
          consultation_deposit_id?: string | null
          created_at?: string
          credit_from_consultation?: number
          due_date?: string
          eft_receipt_url?: string | null
          grand_total?: number
          id?: string
          installment_number?: number
          lawyer_gross_amount?: number
          lawyer_net_amount?: number
          lawyer_platform_fee?: number
          linked_step_id?: string | null
          linked_step_title?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_plan_id?: string
          plan_id?: string | null
          selected_bank?: string | null
          selected_installment_count?: number | null
          status?: string
          subtotal?: number
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "installment_payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installment_payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "installment_payments_consultation_deposit_fk"
            columns: ["consultation_deposit_id"]
            isOneToOne: false
            referencedRelation: "consultation_deposits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installment_payments_linked_step_id_fkey"
            columns: ["linked_step_id"]
            isOneToOne: false
            referencedRelation: "case_file_steps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installment_payments_payment_plan_id_fkey"
            columns: ["payment_plan_id"]
            isOneToOne: false
            referencedRelation: "lawyer_payment_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installment_payments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "payment_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installment_payments_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "payment_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      kvkk_consent_logs: {
        Row: {
          consent_given: boolean
          consent_type: string
          consent_version: string | null
          created_at: string
          id: string
          ip_address: unknown
          user_agent: string | null
          user_id: string
          withdrawn_at: string | null
        }
        Insert: {
          consent_given?: boolean
          consent_type: string
          consent_version?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id: string
          withdrawn_at?: string | null
        }
        Update: {
          consent_given?: boolean
          consent_type?: string
          consent_version?: string | null
          created_at?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string
          withdrawn_at?: string | null
        }
        Relationships: []
      }
      lawyer_articles: {
        Row: {
          category: string | null
          content: string
          created_at: string
          excerpt: string | null
          id: string
          lawyer_id: string
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          id?: string
          lawyer_id: string
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          lawyer_id?: string
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_articles_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_articles_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_availability: {
        Row: {
          created_at: string
          date: string
          end_time: string
          id: string
          is_available: boolean | null
          lawyer_id: string
          start_time: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date: string
          end_time: string
          id?: string
          is_available?: boolean | null
          lawyer_id: string
          start_time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          end_time?: string
          id?: string
          is_available?: boolean | null
          lawyer_id?: string
          start_time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_availability_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_availability_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_case_documents: {
        Row: {
          appointment_id: string | null
          case_file_id: string | null
          case_listing_id: string | null
          category_label: string | null
          correction_attempts: number | null
          created_at: string
          document_type: string
          file_name: string
          file_path: string
          file_size: number
          id: string
          last_rejection_reason: string | null
          lawyer_id: string
          mime_type: string
          production_mode: string | null
          source_label: string | null
          template_id: string | null
          updated_at: string
          verification_notes: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          appointment_id?: string | null
          case_file_id?: string | null
          case_listing_id?: string | null
          category_label?: string | null
          correction_attempts?: number | null
          created_at?: string
          document_type: string
          file_name: string
          file_path: string
          file_size: number
          id?: string
          last_rejection_reason?: string | null
          lawyer_id: string
          mime_type: string
          production_mode?: string | null
          source_label?: string | null
          template_id?: string | null
          updated_at?: string
          verification_notes?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          appointment_id?: string | null
          case_file_id?: string | null
          case_listing_id?: string | null
          category_label?: string | null
          correction_attempts?: number | null
          created_at?: string
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          last_rejection_reason?: string | null
          lawyer_id?: string
          mime_type?: string
          production_mode?: string | null
          source_label?: string | null
          template_id?: string | null
          updated_at?: string
          verification_notes?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_case_documents_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_documents_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "lawyer_case_documents_case_file_id_fkey"
            columns: ["case_file_id"]
            isOneToOne: false
            referencedRelation: "lawyer_case_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_documents_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_documents_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_documents_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_case_files: {
        Row: {
          case_subtype: string | null
          case_type: string
          client_id: string
          closed_at: string | null
          created_at: string
          description: string | null
          file_number: string | null
          general_notes: string | null
          id: string
          lawyer_id: string
          lawyer_role: string
          power_of_attorney_expires_at: string | null
          progress_percentage: number | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          case_subtype?: string | null
          case_type: string
          client_id: string
          closed_at?: string | null
          created_at?: string
          description?: string | null
          file_number?: string | null
          general_notes?: string | null
          id?: string
          lawyer_id: string
          lawyer_role?: string
          power_of_attorney_expires_at?: string | null
          progress_percentage?: number | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          case_subtype?: string | null
          case_type?: string
          client_id?: string
          closed_at?: string | null
          created_at?: string
          description?: string | null
          file_number?: string | null
          general_notes?: string | null
          id?: string
          lawyer_id?: string
          lawyer_role?: string
          power_of_attorney_expires_at?: string | null
          progress_percentage?: number | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_case_files_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_files_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_files_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_client_notes: {
        Row: {
          client_id: string
          content: string
          created_at: string
          id: string
          lawyer_id: string
          updated_at: string
        }
        Insert: {
          client_id: string
          content: string
          created_at?: string
          id?: string
          lawyer_id: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          content?: string
          created_at?: string
          id?: string
          lawyer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_client_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_client_notes_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_client_notes_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_client_pairings: {
        Row: {
          client_id: string
          created_at: string
          id: string
          lawyer_id: string
          paired_at: string
          paired_via: string
          status: string
          unpaired_at: string | null
          unpaired_by: string | null
          updated_at: string
        }
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          lawyer_id: string
          paired_at?: string
          paired_via: string
          status?: string
          unpaired_at?: string | null
          unpaired_by?: string | null
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          lawyer_id?: string
          paired_at?: string
          paired_via?: string
          status?: string
          unpaired_at?: string | null
          unpaired_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_client_pairings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_client_pairings_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_client_pairings_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_client_quick_messages: {
        Row: {
          body: string
          channel: string
          client_id: string
          created_at: string
          id: string
          lawyer_id: string
          message_type: string
          metadata: Json
          subject: string | null
        }
        Insert: {
          body: string
          channel: string
          client_id: string
          created_at?: string
          id?: string
          lawyer_id: string
          message_type: string
          metadata?: Json
          subject?: string | null
        }
        Update: {
          body?: string
          channel?: string
          client_id?: string
          created_at?: string
          id?: string
          lawyer_id?: string
          message_type?: string
          metadata?: Json
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_client_quick_messages_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_client_quick_messages_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_client_quick_messages_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_financial_profiles: {
        Row: {
          company_type: string
          created_at: string
          iban: string | null
          id: string
          is_verified: boolean | null
          iyzico_sub_merchant_key: string | null
          lawyer_id: string
          tax_number: string | null
          tax_office: string | null
          updated_at: string
        }
        Insert: {
          company_type: string
          created_at?: string
          iban?: string | null
          id?: string
          is_verified?: boolean | null
          iyzico_sub_merchant_key?: string | null
          lawyer_id: string
          tax_number?: string | null
          tax_office?: string | null
          updated_at?: string
        }
        Update: {
          company_type?: string
          created_at?: string
          iban?: string | null
          id?: string
          is_verified?: boolean | null
          iyzico_sub_merchant_key?: string | null
          lawyer_id?: string
          tax_number?: string | null
          tax_office?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_financial_profiles_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_financial_profiles_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_graduation_docs: {
        Row: {
          admin_notes: string | null
          ban_reason: string | null
          banned_at: string | null
          banned_by: string | null
          bar_doc_name: string | null
          bar_doc_path: string | null
          bar_doc_status: string
          bar_doc_uploaded_at: string | null
          bar_rejection_reason: string | null
          created_at: string
          graduation_doc_name: string | null
          graduation_doc_path: string | null
          graduation_doc_status: string
          graduation_doc_uploaded_at: string | null
          graduation_rejection_reason: string | null
          id: string
          lawyer_id: string
          overall_status: string
          qr_extracted_code: string | null
          qr_raw_data: string | null
          qr_verified_at: string | null
          qr_verified_by: string | null
          rejection_category: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          ban_reason?: string | null
          banned_at?: string | null
          banned_by?: string | null
          bar_doc_name?: string | null
          bar_doc_path?: string | null
          bar_doc_status?: string
          bar_doc_uploaded_at?: string | null
          bar_rejection_reason?: string | null
          created_at?: string
          graduation_doc_name?: string | null
          graduation_doc_path?: string | null
          graduation_doc_status?: string
          graduation_doc_uploaded_at?: string | null
          graduation_rejection_reason?: string | null
          id?: string
          lawyer_id: string
          overall_status?: string
          qr_extracted_code?: string | null
          qr_raw_data?: string | null
          qr_verified_at?: string | null
          qr_verified_by?: string | null
          rejection_category?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          ban_reason?: string | null
          banned_at?: string | null
          banned_by?: string | null
          bar_doc_name?: string | null
          bar_doc_path?: string | null
          bar_doc_status?: string
          bar_doc_uploaded_at?: string | null
          bar_rejection_reason?: string | null
          created_at?: string
          graduation_doc_name?: string | null
          graduation_doc_path?: string | null
          graduation_doc_status?: string
          graduation_doc_uploaded_at?: string | null
          graduation_rejection_reason?: string | null
          id?: string
          lawyer_id?: string
          overall_status?: string
          qr_extracted_code?: string | null
          qr_raw_data?: string | null
          qr_verified_at?: string | null
          qr_verified_by?: string | null
          rejection_category?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_graduation_docs_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_graduation_docs_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_payment_plans: {
        Row: {
          appointment_id: string
          bank_details: Json | null
          bank_transfer_enabled: boolean
          client_accepted_at: string | null
          created_at: string
          id: string
          installment_amount: number
          installment_count: number
          lawyer_id: string
          max_installment_count: number
          notes: string | null
          payment_method: string
          status: string
          total_amount: number
          updated_at: string
          upfront_amount: number
        }
        Insert: {
          appointment_id: string
          bank_details?: Json | null
          bank_transfer_enabled?: boolean
          client_accepted_at?: string | null
          created_at?: string
          id?: string
          installment_amount?: number
          installment_count?: number
          lawyer_id: string
          max_installment_count?: number
          notes?: string | null
          payment_method?: string
          status?: string
          total_amount: number
          updated_at?: string
          upfront_amount?: number
        }
        Update: {
          appointment_id?: string
          bank_details?: Json | null
          bank_transfer_enabled?: boolean
          client_accepted_at?: string | null
          created_at?: string
          id?: string
          installment_amount?: number
          installment_count?: number
          lawyer_id?: string
          max_installment_count?: number
          notes?: string | null
          payment_method?: string
          status?: string
          total_amount?: number
          updated_at?: string
          upfront_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_payment_plans_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_payment_plans_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      lawyer_payout_batch_items: {
        Row: {
          amount: number
          appointment_id: string | null
          batch_id: string
          created_at: string
          description: string | null
          id: string
          released_at: string | null
          source_id: string
          source_type: string
        }
        Insert: {
          amount: number
          appointment_id?: string | null
          batch_id: string
          created_at?: string
          description?: string | null
          id?: string
          released_at?: string | null
          source_id: string
          source_type: string
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          batch_id?: string
          created_at?: string
          description?: string | null
          id?: string
          released_at?: string | null
          source_id?: string
          source_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_payout_batch_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "lawyer_payout_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_payout_batches: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          bank_fee_total: number
          bank_name: string | null
          created_at: string
          gross_amount: number
          iban: string | null
          id: string
          item_count: number
          lawyer_id: string
          metadata: Json | null
          net_payout_amount: number
          notes: string | null
          platform_fee_total: number
          status: string
          transfer_receipt_path: string | null
          transfer_reference: string | null
          transferred_at: string | null
          updated_at: string
          week_end: string
          week_start: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          bank_fee_total?: number
          bank_name?: string | null
          created_at?: string
          gross_amount?: number
          iban?: string | null
          id?: string
          item_count?: number
          lawyer_id: string
          metadata?: Json | null
          net_payout_amount?: number
          notes?: string | null
          platform_fee_total?: number
          status?: string
          transfer_receipt_path?: string | null
          transfer_reference?: string | null
          transferred_at?: string | null
          updated_at?: string
          week_end: string
          week_start: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          bank_fee_total?: number
          bank_name?: string | null
          created_at?: string
          gross_amount?: number
          iban?: string | null
          id?: string
          item_count?: number
          lawyer_id?: string
          metadata?: Json | null
          net_payout_amount?: number
          notes?: string | null
          platform_fee_total?: number
          status?: string
          transfer_receipt_path?: string | null
          transfer_reference?: string | null
          transferred_at?: string | null
          updated_at?: string
          week_end?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_payout_batches_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_payout_batches_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_rejection_limits: {
        Row: {
          created_at: string
          id: string
          lawyer_id: string
          month_year: string
          rejection_count: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          lawyer_id: string
          month_year: string
          rejection_count?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          lawyer_id?: string
          month_year?: string
          rejection_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_rejection_limits_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_rejection_limits_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_reviews: {
        Row: {
          appointment_id: string
          client_id: string
          comment: string | null
          created_at: string
          id: string
          is_published: boolean | null
          is_visible: boolean | null
          lawyer_id: string
          rating: number
        }
        Insert: {
          appointment_id: string
          client_id: string
          comment?: string | null
          created_at?: string
          id?: string
          is_published?: boolean | null
          is_visible?: boolean | null
          lawyer_id: string
          rating: number
        }
        Update: {
          appointment_id?: string
          client_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          is_published?: boolean | null
          is_visible?: boolean | null
          lawyer_id?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "lawyer_reviews_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_reviews_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_reviews_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_schedule_settings: {
        Row: {
          auto_accept_appointments: boolean
          available_days: string[]
          buffer_time: number
          consultation_types: string[]
          created_at: string
          default_meeting_duration: number
          id: string
          lawyer_id: string
          updated_at: string
          working_hours: Json
        }
        Insert: {
          auto_accept_appointments?: boolean
          available_days?: string[]
          buffer_time?: number
          consultation_types?: string[]
          created_at?: string
          default_meeting_duration?: number
          id?: string
          lawyer_id: string
          updated_at?: string
          working_hours?: Json
        }
        Update: {
          auto_accept_appointments?: boolean
          available_days?: string[]
          buffer_time?: number
          consultation_types?: string[]
          created_at?: string
          default_meeting_duration?: number
          id?: string
          lawyer_id?: string
          updated_at?: string
          working_hours?: Json
        }
        Relationships: []
      }
      lawyer_services: {
        Row: {
          created_at: string
          description: string | null
          duration: number | null
          id: string
          is_active: boolean | null
          lawyer_id: string
          price: number | null
          service_name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration?: number | null
          id?: string
          is_active?: boolean | null
          lawyer_id: string
          price?: number | null
          service_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration?: number | null
          id?: string
          is_active?: boolean | null
          lawyer_id?: string
          price?: number | null
          service_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_services_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_services_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_subscriptions: {
        Row: {
          auto_renew: boolean | null
          billing_period: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          last_invoice_id: string | null
          lawyer_id: string
          plan_type: string
          status: string
          stripe_subscription_id: string | null
          updated_at: string
        }
        Insert: {
          auto_renew?: boolean | null
          billing_period?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          last_invoice_id?: string | null
          lawyer_id: string
          plan_type?: string
          status?: string
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          auto_renew?: boolean | null
          billing_period?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          last_invoice_id?: string | null
          lawyer_id?: string
          plan_type?: string
          status?: string
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_subscriptions_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_subscriptions_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyers: {
        Row: {
          address_city: string | null
          address_district: string | null
          address_full: string | null
          address_neighborhood: string | null
          address_road: string | null
          address_street: string | null
          apartment_no: string | null
          approval_status: string | null
          approved_at: string | null
          approved_by: string | null
          ban_reason: string | null
          banned_at: string | null
          bar_association: string
          bar_registry_number: string | null
          bio: string | null
          building_no: string | null
          completed_cases: number | null
          consultation_type: string
          created_at: string
          cv_file: string | null
          emergency_acceptance_deadline_minutes: number
          emergency_no_show_count: number
          emergency_ready_since: string | null
          emergency_suspended_until: string | null
          experience: number
          firm_address: string | null
          firm_name: string | null
          firm_role: string | null
          firm_website: string | null
          foreign_languages: string[] | null
          id: string
          is_active: boolean | null
          is_banned: boolean
          is_emergency_ready: boolean
          location: string
          name: string
          office_lat: number | null
          office_lng: number | null
          phone: string | null
          price: number
          profile_image: string | null
          registration_date: string | null
          rejection_reason: string | null
          slug: string | null
          specialization: string
          status: string | null
          university: string
          updated_at: string
          user_id: string
          work_mode: string | null
        }
        Insert: {
          address_city?: string | null
          address_district?: string | null
          address_full?: string | null
          address_neighborhood?: string | null
          address_road?: string | null
          address_street?: string | null
          apartment_no?: string | null
          approval_status?: string | null
          approved_at?: string | null
          approved_by?: string | null
          ban_reason?: string | null
          banned_at?: string | null
          bar_association: string
          bar_registry_number?: string | null
          bio?: string | null
          building_no?: string | null
          completed_cases?: number | null
          consultation_type: string
          created_at?: string
          cv_file?: string | null
          emergency_acceptance_deadline_minutes?: number
          emergency_no_show_count?: number
          emergency_ready_since?: string | null
          emergency_suspended_until?: string | null
          experience: number
          firm_address?: string | null
          firm_name?: string | null
          firm_role?: string | null
          firm_website?: string | null
          foreign_languages?: string[] | null
          id?: string
          is_active?: boolean | null
          is_banned?: boolean
          is_emergency_ready?: boolean
          location: string
          name: string
          office_lat?: number | null
          office_lng?: number | null
          phone?: string | null
          price: number
          profile_image?: string | null
          registration_date?: string | null
          rejection_reason?: string | null
          slug?: string | null
          specialization: string
          status?: string | null
          university: string
          updated_at?: string
          user_id: string
          work_mode?: string | null
        }
        Update: {
          address_city?: string | null
          address_district?: string | null
          address_full?: string | null
          address_neighborhood?: string | null
          address_road?: string | null
          address_street?: string | null
          apartment_no?: string | null
          approval_status?: string | null
          approved_at?: string | null
          approved_by?: string | null
          ban_reason?: string | null
          banned_at?: string | null
          bar_association?: string
          bar_registry_number?: string | null
          bio?: string | null
          building_no?: string | null
          completed_cases?: number | null
          consultation_type?: string
          created_at?: string
          cv_file?: string | null
          emergency_acceptance_deadline_minutes?: number
          emergency_no_show_count?: number
          emergency_ready_since?: string | null
          emergency_suspended_until?: string | null
          experience?: number
          firm_address?: string | null
          firm_name?: string | null
          firm_role?: string | null
          firm_website?: string | null
          foreign_languages?: string[] | null
          id?: string
          is_active?: boolean | null
          is_banned?: boolean
          is_emergency_ready?: boolean
          location?: string
          name?: string
          office_lat?: number | null
          office_lng?: number | null
          phone?: string | null
          price?: number
          profile_image?: string | null
          registration_date?: string | null
          rejection_reason?: string | null
          slug?: string | null
          specialization?: string
          status?: string | null
          university?: string
          updated_at?: string
          user_id?: string
          work_mode?: string | null
        }
        Relationships: []
      }
      legal_research_exports: {
        Row: {
          created_at: string
          format: string
          id: string
          query: string | null
          result_count: number
          storage_path: string | null
          title: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          format: string
          id?: string
          query?: string | null
          result_count?: number
          storage_path?: string | null
          title?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          format?: string
          id?: string
          query?: string | null
          result_count?: number
          storage_path?: string | null
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      mcp_circuit_state: {
        Row: {
          failure_count: number
          failure_window_start: string
          id: number
          last_changed_at: string
          next_probe_at: string | null
          opened_at: string | null
          state: string
        }
        Insert: {
          failure_count?: number
          failure_window_start?: string
          id?: number
          last_changed_at?: string
          next_probe_at?: string | null
          opened_at?: string | null
          state?: string
        }
        Update: {
          failure_count?: number
          failure_window_start?: string
          id?: number
          last_changed_at?: string
          next_probe_at?: string | null
          opened_at?: string | null
          state?: string
        }
        Relationships: []
      }
      mcp_global_token_bucket: {
        Row: {
          capacity: number
          id: number
          last_refill: string
          refill_rate_per_sec: number
          tokens: number
        }
        Insert: {
          capacity?: number
          id?: number
          last_refill?: string
          refill_rate_per_sec?: number
          tokens?: number
        }
        Update: {
          capacity?: number
          id?: number
          last_refill?: string
          refill_rate_per_sec?: number
          tokens?: number
        }
        Relationships: []
      }
      mcp_query_log: {
        Row: {
          args_hash: string | null
          created_at: string
          error_message: string | null
          id: string
          latency_ms: number | null
          result_count: number | null
          status: string
          tool: string
          user_id: string
        }
        Insert: {
          args_hash?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          latency_ms?: number | null
          result_count?: number | null
          status?: string
          tool: string
          user_id: string
        }
        Update: {
          args_hash?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          latency_ms?: number | null
          result_count?: number | null
          status?: string
          tool?: string
          user_id?: string
        }
        Relationships: []
      }
      mcp_rate_state: {
        Row: {
          count: number
          tier: string
          updated_at: string
          user_id: string
          window_start: string
        }
        Insert: {
          count?: number
          tier?: string
          updated_at?: string
          user_id: string
          window_start?: string
        }
        Update: {
          count?: number
          tier?: string
          updated_at?: string
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      meeting_participants: {
        Row: {
          created_at: string
          id: string
          joined_at: string
          left_at: string | null
          meeting_id: string
          user_id: string
          user_role: string
        }
        Insert: {
          created_at?: string
          id?: string
          joined_at?: string
          left_at?: string | null
          meeting_id: string
          user_id: string
          user_role: string
        }
        Update: {
          created_at?: string
          id?: string
          joined_at?: string
          left_at?: string | null
          meeting_id?: string
          user_id?: string
          user_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_participants_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_recordings: {
        Row: {
          appointment_id: string
          client_id: string | null
          client_name: string | null
          consultation_type: string | null
          created_at: string
          duration_seconds: number | null
          file_name: string
          file_path: string
          file_size: number
          id: string
          lawyer_id: string | null
          lawyer_name: string | null
          mime_type: string
          recorded_by: string
          recorded_by_role: string
          room_name: string
          updated_at: string
        }
        Insert: {
          appointment_id: string
          client_id?: string | null
          client_name?: string | null
          consultation_type?: string | null
          created_at?: string
          duration_seconds?: number | null
          file_name: string
          file_path: string
          file_size?: number
          id?: string
          lawyer_id?: string | null
          lawyer_name?: string | null
          mime_type?: string
          recorded_by: string
          recorded_by_role: string
          room_name: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          client_id?: string | null
          client_name?: string | null
          consultation_type?: string | null
          created_at?: string
          duration_seconds?: number | null
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          lawyer_id?: string | null
          lawyer_name?: string | null
          mime_type?: string
          recorded_by?: string
          recorded_by_role?: string
          room_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      meeting_transcripts: {
        Row: {
          appointment_id: string
          client_name: string | null
          consultation_type: string | null
          content_hash: string | null
          created_at: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          lawyer_name: string | null
          participants: string[] | null
          room_name: string
          started_at: string
          token_generated_at: string | null
          transcript_content: Json
          updated_at: string
          verification_signature: string | null
          verification_token: string | null
        }
        Insert: {
          appointment_id: string
          client_name?: string | null
          consultation_type?: string | null
          content_hash?: string | null
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          lawyer_name?: string | null
          participants?: string[] | null
          room_name: string
          started_at?: string
          token_generated_at?: string | null
          transcript_content?: Json
          updated_at?: string
          verification_signature?: string | null
          verification_token?: string | null
        }
        Update: {
          appointment_id?: string
          client_name?: string | null
          consultation_type?: string | null
          content_hash?: string | null
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          lawyer_name?: string | null
          participants?: string[] | null
          room_name?: string
          started_at?: string
          token_generated_at?: string | null
          transcript_content?: Json
          updated_at?: string
          verification_signature?: string | null
          verification_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meeting_transcripts_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meeting_transcripts_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      meetings: {
        Row: {
          appointment_id: string | null
          client_id: string
          created_at: string
          ended_at: string | null
          id: string
          join_url: string
          lawyer_id: string
          meeting_type: Database["public"]["Enums"]["meeting_type"]
          open_at: string
          room_id: string
          start_at: string
          started_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          client_id: string
          created_at?: string
          ended_at?: string | null
          id?: string
          join_url: string
          lawyer_id: string
          meeting_type?: Database["public"]["Enums"]["meeting_type"]
          open_at: string
          room_id: string
          start_at: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          ended_at?: string | null
          id?: string
          join_url?: string
          lawyer_id?: string
          meeting_type?: Database["public"]["Enums"]["meeting_type"]
          open_at?: string
          room_id?: string
          start_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetings_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meetings_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          appointment_id: string
          attachment_name: string | null
          attachment_type: string | null
          attachment_url: string | null
          content: string
          created_at: string | null
          edited_at: string | null
          id: string
          is_deleted: boolean | null
          is_read: boolean | null
          reply_to_id: string | null
          sender_id: string
          updated_at: string | null
        }
        Insert: {
          appointment_id: string
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          content: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_read?: boolean | null
          reply_to_id?: string | null
          sender_id: string
          updated_at?: string | null
        }
        Update: {
          appointment_id?: string
          attachment_name?: string | null
          attachment_type?: string | null
          attachment_url?: string | null
          content?: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_read?: boolean | null
          reply_to_id?: string | null
          sender_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      micro_service_requests: {
        Row: {
          bank_fee: number
          client_id: string
          completed_at: string | null
          created_at: string
          delivered_at: string | null
          delivery_file_path: string | null
          delivery_notes: string | null
          description: string | null
          grand_total: number
          id: string
          iyzico_token: string | null
          lawyer_id: string
          lawyer_net_amount: number
          metadata: Json | null
          paid_at: string | null
          payment_status: string
          platform_fee: number
          service_type: string
          status: string
          updated_at: string
        }
        Insert: {
          bank_fee: number
          client_id: string
          completed_at?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_file_path?: string | null
          delivery_notes?: string | null
          description?: string | null
          grand_total: number
          id?: string
          iyzico_token?: string | null
          lawyer_id: string
          lawyer_net_amount: number
          metadata?: Json | null
          paid_at?: string | null
          payment_status?: string
          platform_fee: number
          service_type: string
          status?: string
          updated_at?: string
        }
        Update: {
          bank_fee?: number
          client_id?: string
          completed_at?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_file_path?: string | null
          delivery_notes?: string | null
          description?: string | null
          grand_total?: number
          id?: string
          iyzico_token?: string | null
          lawyer_id?: string
          lawyer_net_amount?: number
          metadata?: Json | null
          paid_at?: string | null
          payment_status?: string
          platform_fee?: number
          service_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "micro_service_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "micro_service_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "micro_service_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          related_id: string | null
          related_type: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          related_id?: string | null
          related_type?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          related_id?: string | null
          related_type?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      pairing_codes: {
        Row: {
          code_hash: string
          code_prefix: string
          created_at: string
          id: string
          is_active: boolean
          owner_role: string
          owner_user_id: string
          rotated_at: string | null
        }
        Insert: {
          code_hash: string
          code_prefix: string
          created_at?: string
          id?: string
          is_active?: boolean
          owner_role: string
          owner_user_id: string
          rotated_at?: string | null
        }
        Update: {
          code_hash?: string
          code_prefix?: string
          created_at?: string
          id?: string
          is_active?: boolean
          owner_role?: string
          owner_user_id?: string
          rotated_at?: string | null
        }
        Relationships: []
      }
      pairing_invitations: {
        Row: {
          consumed_at: string | null
          consumed_by_client_id: string | null
          created_at: string
          expires_at: string
          id: string
          invited_email: string | null
          lawyer_id: string
          referral_token: string
        }
        Insert: {
          consumed_at?: string | null
          consumed_by_client_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invited_email?: string | null
          lawyer_id: string
          referral_token: string
        }
        Update: {
          consumed_at?: string | null
          consumed_by_client_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invited_email?: string | null
          lawyer_id?: string
          referral_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "pairing_invitations_consumed_by_client_id_fkey"
            columns: ["consumed_by_client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pairing_invitations_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pairing_invitations_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      pairing_redeem_attempts: {
        Row: {
          attempted_at: string
          id: string
          ip_address: unknown
          user_id: string
          was_success: boolean
        }
        Insert: {
          attempted_at?: string
          id?: string
          ip_address?: unknown
          user_id: string
          was_success: boolean
        }
        Update: {
          attempted_at?: string
          id?: string
          ip_address?: unknown
          user_id?: string
          was_success?: boolean
        }
        Relationships: []
      }
      payment_disputes: {
        Row: {
          admin_notes: string | null
          appointment_id: string
          client_id: string
          created_at: string
          id: string
          lawyer_id: string
          reason: string
          resolved_at: string | null
          status: string
        }
        Insert: {
          admin_notes?: string | null
          appointment_id: string
          client_id: string
          created_at?: string
          id?: string
          lawyer_id: string
          reason: string
          resolved_at?: string | null
          status?: string
        }
        Update: {
          admin_notes?: string | null
          appointment_id?: string
          client_id?: string
          created_at?: string
          id?: string
          lawyer_id?: string
          reason?: string
          resolved_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_disputes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_disputes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      payment_plan_negotiations: {
        Row: {
          action_type: string
          appointment_id: string
          created_at: string | null
          id: string
          message: string
          payment_plan_id: string
          sender_type: string
          sender_user_id: string | null
        }
        Insert: {
          action_type: string
          appointment_id: string
          created_at?: string | null
          id?: string
          message: string
          payment_plan_id: string
          sender_type: string
          sender_user_id?: string | null
        }
        Update: {
          action_type?: string
          appointment_id?: string
          created_at?: string | null
          id?: string
          message?: string
          payment_plan_id?: string
          sender_type?: string
          sender_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_plan_negotiations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plan_negotiations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "payment_plan_negotiations_payment_plan_id_fkey"
            columns: ["payment_plan_id"]
            isOneToOne: false
            referencedRelation: "lawyer_payment_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_plan_proposals: {
        Row: {
          application_id: string | null
          case_listing_id: string | null
          case_title: string | null
          client_id: string
          client_note: string | null
          created_at: string
          custom_eft_amount: number
          down_payment: number
          down_payment_mode: string
          down_payment_value: number
          id: string
          installments: number
          lawyer_id: string | null
          lawyer_response_note: string | null
          payment_method: string
          plan_rows: Json
          proposed_at: string | null
          responded_at: string | null
          status: string
          total_amount: number
          updated_at: string
        }
        Insert: {
          application_id?: string | null
          case_listing_id?: string | null
          case_title?: string | null
          client_id: string
          client_note?: string | null
          created_at?: string
          custom_eft_amount?: number
          down_payment?: number
          down_payment_mode?: string
          down_payment_value?: number
          id?: string
          installments?: number
          lawyer_id?: string | null
          lawyer_response_note?: string | null
          payment_method?: string
          plan_rows?: Json
          proposed_at?: string | null
          responded_at?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          application_id?: string | null
          case_listing_id?: string | null
          case_title?: string | null
          client_id?: string
          client_note?: string | null
          created_at?: string
          custom_eft_amount?: number
          down_payment?: number
          down_payment_mode?: string
          down_payment_value?: number
          id?: string
          installments?: number
          lawyer_id?: string | null
          lawyer_response_note?: string | null
          payment_method?: string
          plan_rows?: Json
          proposed_at?: string | null
          responded_at?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_plan_proposals_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "case_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plan_proposals_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plan_proposals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plan_proposals_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plan_proposals_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_plans: {
        Row: {
          appointment_id: string
          client_id: string
          created_at: string
          id: string
          lawyer_id: string
          status: string
          total_case_fee: number
          updated_at: string
        }
        Insert: {
          appointment_id: string
          client_id: string
          created_at?: string
          id?: string
          lawyer_id: string
          status?: string
          total_case_fee?: number
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          client_id?: string
          created_at?: string
          id?: string
          lawyer_id?: string
          status?: string
          total_case_fee?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_plans_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plans_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "payment_plans_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plans_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_plans_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_transactions: {
        Row: {
          amount: number
          appointment_id: string | null
          client_id: string
          created_at: string
          description: string | null
          duplicate_of: string | null
          id: string
          idempotency_key: string | null
          ip_address: unknown
          metadata: Json | null
          risk_flags: Json | null
          risk_score: number | null
          status: string
          transaction_type: string
          updated_at: string
        }
        Insert: {
          amount: number
          appointment_id?: string | null
          client_id: string
          created_at?: string
          description?: string | null
          duplicate_of?: string | null
          id?: string
          idempotency_key?: string | null
          ip_address?: unknown
          metadata?: Json | null
          risk_flags?: Json | null
          risk_score?: number | null
          status?: string
          transaction_type: string
          updated_at?: string
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          description?: string | null
          duplicate_of?: string | null
          id?: string
          idempotency_key?: string | null
          ip_address?: unknown
          metadata?: Json | null
          risk_flags?: Json | null
          risk_score?: number | null
          status?: string
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "payment_transactions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "payment_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_payouts: {
        Row: {
          batch_id: string | null
          created_at: string
          earned_at: string
          id: string
          lawyer_id: string
          net_amount: number
          notes: string | null
          platform_fee: number
          scheduled_payout_at: string | null
          source_id: string
          source_type: string
          status: string
          transferred_at: string | null
          updated_at: string
        }
        Insert: {
          batch_id?: string | null
          created_at?: string
          earned_at?: string
          id?: string
          lawyer_id: string
          net_amount: number
          notes?: string | null
          platform_fee?: number
          scheduled_payout_at?: string | null
          source_id: string
          source_type: string
          status?: string
          transferred_at?: string | null
          updated_at?: string
        }
        Update: {
          batch_id?: string | null
          created_at?: string
          earned_at?: string
          id?: string
          lawyer_id?: string
          net_amount?: number
          notes?: string | null
          platform_fee?: number
          scheduled_payout_at?: string | null
          source_id?: string
          source_type?: string
          status?: string
          transferred_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      precedent_cache: {
        Row: {
          case_number: string | null
          chamber: string | null
          court: string | null
          court_type: string | null
          decision_date: string | null
          document_id: string
          embedding: string | null
          fetched_at: string
          raw_md: string | null
          source_url: string | null
          summary: string | null
          title: string | null
        }
        Insert: {
          case_number?: string | null
          chamber?: string | null
          court?: string | null
          court_type?: string | null
          decision_date?: string | null
          document_id: string
          embedding?: string | null
          fetched_at?: string
          raw_md?: string | null
          source_url?: string | null
          summary?: string | null
          title?: string | null
        }
        Update: {
          case_number?: string | null
          chamber?: string | null
          court?: string | null
          court_type?: string | null
          decision_date?: string | null
          document_id?: string
          embedding?: string | null
          fetched_at?: string
          raw_md?: string | null
          source_url?: string | null
          summary?: string | null
          title?: string | null
        }
        Relationships: []
      }
      precedent_inflight: {
        Row: {
          query_hash: string
          started_at: string
          ttl_seconds: number
        }
        Insert: {
          query_hash: string
          started_at?: string
          ttl_seconds?: number
        }
        Update: {
          query_hash?: string
          started_at?: string
          ttl_seconds?: number
        }
        Relationships: []
      }
      precedent_search_cache: {
        Row: {
          args: Json
          fetched_at: string
          query_hash: string
          result: Json
        }
        Insert: {
          args: Json
          fetched_at?: string
          query_hash: string
          result: Json
        }
        Update: {
          args?: Json
          fetched_at?: string
          query_hash?: string
          result?: Json
        }
        Relationships: []
      }
      precedent_warm_runs: {
        Row: {
          created_at: string
          details: Json | null
          duration_ms: number
          failed_count: number
          id: string
          ok_count: number
          total: number
          triggered_by: string
        }
        Insert: {
          created_at?: string
          details?: Json | null
          duration_ms?: number
          failed_count?: number
          id?: string
          ok_count?: number
          total?: number
          triggered_by: string
        }
        Update: {
          created_at?: string
          details?: Json | null
          duration_ms?: number
          failed_count?: number
          id?: string
          ok_count?: number
          total?: number
          triggered_by?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          email: string | null
          full_name: string | null
          id: string
          role: string | null
          specialization: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          role?: string | null
          specialization?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string | null
          specialization?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      qr_scan_logs: {
        Row: {
          created_at: string
          extracted_code: string | null
          id: string
          is_manual_entry: boolean
          is_valid: boolean
          lawyer_graduation_doc_id: string | null
          notes: string | null
          raw_qr_data: string
          scanned_by: string
        }
        Insert: {
          created_at?: string
          extracted_code?: string | null
          id?: string
          is_manual_entry?: boolean
          is_valid?: boolean
          lawyer_graduation_doc_id?: string | null
          notes?: string | null
          raw_qr_data: string
          scanned_by: string
        }
        Update: {
          created_at?: string
          extracted_code?: string | null
          id?: string
          is_manual_entry?: boolean
          is_valid?: boolean
          lawyer_graduation_doc_id?: string | null
          notes?: string | null
          raw_qr_data?: string
          scanned_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "qr_scan_logs_lawyer_graduation_doc_id_fkey"
            columns: ["lawyer_graduation_doc_id"]
            isOneToOne: false
            referencedRelation: "lawyer_graduation_docs"
            referencedColumns: ["id"]
          },
        ]
      }
      quarantined_files: {
        Row: {
          bucket_name: string
          created_at: string
          file_path: string
          file_upload_id: string | null
          id: string
          quarantine_reason: string
          reported_by: string | null
          resolution_notes: string | null
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          threat_details: Json | null
          updated_at: string
        }
        Insert: {
          bucket_name: string
          created_at?: string
          file_path: string
          file_upload_id?: string | null
          id?: string
          quarantine_reason: string
          reported_by?: string | null
          resolution_notes?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          threat_details?: Json | null
          updated_at?: string
        }
        Update: {
          bucket_name?: string
          created_at?: string
          file_path?: string
          file_upload_id?: string | null
          id?: string
          quarantine_reason?: string
          reported_by?: string | null
          resolution_notes?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          threat_details?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quarantined_files_file_upload_id_fkey"
            columns: ["file_upload_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limit_logs: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          ip_address: unknown
          request_count: number | null
          user_id: string | null
          window_start: string
        }
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          ip_address: unknown
          request_count?: number | null
          user_id?: string | null
          window_start?: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: unknown
          request_count?: number | null
          user_id?: string | null
          window_start?: string
        }
        Relationships: []
      }
      saved_lawyers: {
        Row: {
          client_id: string
          created_at: string
          id: string
          lawyer_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          lawyer_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          lawyer_id?: string
        }
        Relationships: []
      }
      saved_legal_decisions: {
        Row: {
          case_number: string | null
          court: string | null
          created_at: string
          decision_date: string | null
          device_label: string | null
          document_id: string | null
          id: string
          markdown_excerpt: string | null
          notes: string | null
          source: string
          source_url: string | null
          summary: string | null
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          case_number?: string | null
          court?: string | null
          created_at?: string
          decision_date?: string | null
          device_label?: string | null
          document_id?: string | null
          id?: string
          markdown_excerpt?: string | null
          notes?: string | null
          source: string
          source_url?: string | null
          summary?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          case_number?: string | null
          court?: string | null
          created_at?: string
          decision_date?: string | null
          device_label?: string | null
          document_id?: string | null
          id?: string
          markdown_excerpt?: string | null
          notes?: string | null
          source?: string
          source_url?: string | null
          summary?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: unknown
          metadata: Json | null
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      sensitive_file_access_logs: {
        Row: {
          access_type: string
          bucket_name: string
          created_at: string
          file_path: string
          id: string
          ip_address: unknown
          metadata: Json | null
          resource_id: string | null
          resource_type: string
          session_id: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          access_type?: string
          bucket_name: string
          created_at?: string
          file_path: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          resource_id?: string | null
          resource_type: string
          session_id?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          access_type?: string
          bucket_name?: string
          created_at?: string
          file_path?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          resource_id?: string | null
          resource_type?: string
          session_id?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      service_contracts: {
        Row: {
          appointment_id: string | null
          case_listing_id: string | null
          client_accepted: boolean | null
          client_accepted_at: string | null
          client_id: string
          contract_text: string
          contract_version: string
          created_at: string
          id: string
          lawyer_accepted: boolean | null
          lawyer_accepted_at: string | null
          lawyer_id: string
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          case_listing_id?: string | null
          client_accepted?: boolean | null
          client_accepted_at?: string | null
          client_id: string
          contract_text: string
          contract_version?: string
          created_at?: string
          id?: string
          lawyer_accepted?: boolean | null
          lawyer_accepted_at?: string | null
          lawyer_id: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          case_listing_id?: string | null
          client_accepted?: boolean | null
          client_accepted_at?: string | null
          client_id?: string
          contract_text?: string
          contract_version?: string
          created_at?: string
          id?: string
          lawyer_accepted?: boolean | null
          lawyer_accepted_at?: string | null
          lawyer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_contracts_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_contracts_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "service_contracts_case_listing_id_fkey"
            columns: ["case_listing_id"]
            isOneToOne: false
            referencedRelation: "case_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_contracts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_contracts_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_contracts_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_documents: {
        Row: {
          appointment_id: string
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          folder: string
          id: string
          mime_type: string
          sender_id: string
        }
        Insert: {
          appointment_id: string
          created_at?: string
          file_name: string
          file_path: string
          file_size: number
          folder?: string
          id?: string
          mime_type: string
          sender_id: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          folder?: string
          id?: string
          mime_type?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_documents_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shared_documents_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
      signed_url_logs: {
        Row: {
          accessed_at: string | null
          bucket_name: string
          created_at: string
          expires_at: string
          file_path: string
          id: string
          ip_address: unknown
          user_id: string
        }
        Insert: {
          accessed_at?: string | null
          bucket_name: string
          created_at?: string
          expires_at: string
          file_path: string
          id?: string
          ip_address?: unknown
          user_id: string
        }
        Update: {
          accessed_at?: string | null
          bucket_name?: string
          created_at?: string
          expires_at?: string
          file_path?: string
          id?: string
          ip_address?: unknown
          user_id?: string
        }
        Relationships: []
      }
      specialization_min_prices: {
        Row: {
          created_at: string
          id: string
          min_price: number
          specialization: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          min_price?: number
          specialization: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          min_price?: number
          specialization?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscription_invoices: {
        Row: {
          amount: number
          auto_renew: boolean | null
          billing_period: string | null
          billing_period_end: string | null
          billing_period_start: string | null
          created_at: string
          error_message: string | null
          id: string
          idempotency_key: string | null
          iyzico_payment_id: string | null
          iyzico_token: string | null
          lawyer_id: string
          plan: string | null
          status: string
          subscription_id: string
          updated_at: string
        }
        Insert: {
          amount?: number
          auto_renew?: boolean | null
          billing_period?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          iyzico_payment_id?: string | null
          iyzico_token?: string | null
          lawyer_id: string
          plan?: string | null
          status?: string
          subscription_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          auto_renew?: boolean | null
          billing_period?: string | null
          billing_period_end?: string | null
          billing_period_start?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string | null
          iyzico_payment_id?: string | null
          iyzico_token?: string | null
          lawyer_id?: string
          plan?: string | null
          status?: string
          subscription_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_invoices_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_invoices_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "lawyer_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      two_factor_auth: {
        Row: {
          backup_codes_encrypted: string | null
          created_at: string
          id: string
          is_enabled: boolean | null
          last_verified_at: string | null
          method: string | null
          phone_number: string | null
          secret_encrypted: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          backup_codes_encrypted?: string | null
          created_at?: string
          id?: string
          is_enabled?: boolean | null
          last_verified_at?: string | null
          method?: string | null
          phone_number?: string | null
          secret_encrypted?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          backup_codes_encrypted?: string | null
          created_at?: string
          id?: string
          is_enabled?: boolean | null
          last_verified_at?: string | null
          method?: string | null
          phone_number?: string | null
          secret_encrypted?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      urgent_consultations: {
        Row: {
          accepted_at: string | null
          appointment_id: string | null
          bank_fee: number
          broadcast_started_at: string | null
          client_id: string
          created_at: string
          description: string | null
          expires_at: string | null
          grand_total: number
          id: string
          iyzico_token: string | null
          lawyer_net_amount: number
          matched_at: string | null
          matched_lawyer_id: string | null
          meeting_must_start_by: string | null
          meeting_started_at: string | null
          paid_at: string | null
          payment_status: string
          platform_fee: number
          refund_reason: string | null
          refunded_at: string | null
          specialization: string
          status: string
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          appointment_id?: string | null
          bank_fee?: number
          broadcast_started_at?: string | null
          client_id: string
          created_at?: string
          description?: string | null
          expires_at?: string | null
          grand_total: number
          id?: string
          iyzico_token?: string | null
          lawyer_net_amount?: number
          matched_at?: string | null
          matched_lawyer_id?: string | null
          meeting_must_start_by?: string | null
          meeting_started_at?: string | null
          paid_at?: string | null
          payment_status?: string
          platform_fee?: number
          refund_reason?: string | null
          refunded_at?: string | null
          specialization: string
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          appointment_id?: string | null
          bank_fee?: number
          broadcast_started_at?: string | null
          client_id?: string
          created_at?: string
          description?: string | null
          expires_at?: string | null
          grand_total?: number
          id?: string
          iyzico_token?: string | null
          lawyer_net_amount?: number
          matched_at?: string | null
          matched_lawyer_id?: string | null
          meeting_must_start_by?: string | null
          meeting_started_at?: string | null
          paid_at?: string | null
          payment_status?: string
          platform_fee?: number
          refund_reason?: string | null
          refunded_at?: string | null
          specialization?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "urgent_consultations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "urgent_consultations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
          {
            foreignKeyName: "urgent_consultations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "urgent_consultations_matched_lawyer_id_fkey"
            columns: ["matched_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "urgent_consultations_matched_lawyer_id_fkey"
            columns: ["matched_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          calendar: Json
          created_at: string
          id: string
          language: string
          notifications: Json
          privacy: Json
          sound: Json
          theme: string
          updated_at: string
          user_id: string
        }
        Insert: {
          calendar?: Json
          created_at?: string
          id?: string
          language?: string
          notifications?: Json
          privacy?: Json
          sound?: Json
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          calendar?: Json
          created_at?: string
          id?: string
          language?: string
          notifications?: Json
          privacy?: Json
          sound?: Json
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_meeting_logs: {
        Row: {
          appointment_id: string
          created_at: string
          event_type: string
          id: string
          participant_id: string
          participant_name: string
          participant_role: string
          room_name: string
          timestamp: string
        }
        Insert: {
          appointment_id: string
          created_at?: string
          event_type: string
          id?: string
          participant_id: string
          participant_name: string
          participant_role: string
          room_name: string
          timestamp?: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          event_type?: string
          id?: string
          participant_id?: string
          participant_name?: string
          participant_role?: string
          room_name?: string
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_meeting_logs_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_meeting_logs_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "lawyer_client_appointments"
            referencedColumns: ["appointment_id"]
          },
        ]
      }
    }
    Views: {
      admin_mcp_metrics: {
        Row: {
          error_rate_24h: number | null
          latency_p50_ms: number | null
          latency_p95_ms: number | null
          req_1h: number | null
          req_24h: number | null
          unique_users_24h: number | null
        }
        Relationships: []
      }
      lawyer_client_appointments: {
        Row: {
          appointment_date: string | null
          appointment_id: string | null
          client_email: string | null
          client_id: string | null
          client_name: string | null
          client_phone: string | null
          consultation_type: string | null
          created_at: string | null
          end_time: string | null
          lawyer_id: string | null
          lawyer_user_id: string | null
          meet_link: string | null
          notes: string | null
          payment_status: string | null
          price: number | null
          start_time: string | null
          status: string | null
          workflow_status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_public_profiles: {
        Row: {
          approval_status: string | null
          bar_association: string | null
          bio: string | null
          completed_cases: number | null
          consultation_type: string | null
          created_at: string | null
          experience: number | null
          id: string | null
          is_active: boolean | null
          location: string | null
          name: string | null
          price: number | null
          profile_image: string | null
          specialization: string | null
          status: string | null
          university: string | null
        }
        Insert: {
          approval_status?: string | null
          bar_association?: string | null
          bio?: string | null
          completed_cases?: number | null
          consultation_type?: string | null
          created_at?: string | null
          experience?: number | null
          id?: string | null
          is_active?: boolean | null
          location?: string | null
          name?: string | null
          price?: number | null
          profile_image?: string | null
          specialization?: string | null
          status?: string | null
          university?: string | null
        }
        Update: {
          approval_status?: string | null
          bar_association?: string | null
          bio?: string | null
          completed_cases?: number | null
          consultation_type?: string | null
          created_at?: string | null
          experience?: number | null
          id?: string | null
          is_active?: boolean | null
          location?: string | null
          name?: string | null
          price?: number | null
          profile_image?: string | null
          specialization?: string | null
          status?: string | null
          university?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_urgent_consultation: {
        Args: { p_urgent_id: string }
        Returns: {
          message: string
          success: boolean
          urgent_id: string
        }[]
      }
      assess_payment_risk: {
        Args: { p_amount: number; p_client_id: string }
        Returns: {
          risk_flags: Json
          risk_score: number
        }[]
      }
      build_weekly_payout_batches: {
        Args: { p_week_start?: string }
        Returns: {
          batch_id: string
          item_count: number
          lawyer_id: string
          net_payout_amount: number
        }[]
      }
      calculate_case_listing_opening_fee: {
        Args: { p_specialization: string }
        Returns: {
          aaut_base_fee: number
          fee_amount: number
          fee_label: string
        }[]
      }
      calculate_consultation_total: {
        Args: { p_consultation_amount: number }
        Returns: {
          bank_fee: number
          consultation_amount: number
          fee_label: string
          grand_total: number
          platform_fee: number
          subtotal: number
        }[]
      }
      calculate_hybrid_fees: {
        Args: { p_lawyer_net: number; p_service_type?: string }
        Returns: {
          bank_fee: number
          client_platform_fee: number
          fee_label_client: string
          fee_label_lawyer: string
          grand_total: number
          lawyer_gross_amount: number
          lawyer_net_amount: number
          lawyer_platform_fee: number
          subtotal: number
        }[]
      }
      calculate_installment_fees: {
        Args: { p_lawyer_net: number; p_payment_method?: string }
        Returns: {
          bank_fee: number
          client_platform_fee: number
          grand_total: number
          lawyer_gross_amount: number
          lawyer_net_amount: number
          lawyer_platform_fee: number
          subtotal: number
        }[]
      }
      check_case_listing_refund_eligibility: { Args: never; Returns: undefined }
      check_daily_listing_limit: {
        Args: { client_uuid: string }
        Returns: boolean
      }
      check_duplicate_payment: {
        Args: {
          p_amount: number
          p_appointment_id: string
          p_client_id: string
          p_idempotency_key?: string
          p_transaction_type: string
        }
        Returns: {
          existing_id: string
          is_duplicate: boolean
          message: string
        }[]
      }
      check_lawyer_rejection_limit: {
        Args: { p_lawyer_id: string }
        Returns: boolean
      }
      check_login_attempts: {
        Args: { p_email: string; p_ip: unknown }
        Returns: boolean
      }
      cleanup_rate_limits: { Args: never; Returns: undefined }
      consume_pairing_invitation: {
        Args: { p_token: string }
        Returns: {
          message: string
          pairing_id: string
          success: boolean
        }[]
      }
      create_pairing_invitation: {
        Args: { p_invited_email?: string; p_referral_token?: string }
        Returns: {
          message: string
          success: boolean
          token: string
        }[]
      }
      credit_consultation_to_case: {
        Args: { p_appointment_id: string; p_deposit_id: string }
        Returns: {
          credit_amount: number
          message: string
          success: boolean
        }[]
      }
      decrypt_field: { Args: { encrypted_text: string }; Returns: string }
      decrypt_token: { Args: { encrypted_token: string }; Returns: string }
      encrypt_field: { Args: { plain_text: string }; Returns: string }
      encrypt_token: { Args: { token: string }; Returns: string }
      expire_consultation_requests: { Args: never; Returns: number }
      expire_urgent_consultations: { Args: never; Returns: number }
      expire_urgent_no_show: { Args: never; Returns: number }
      generate_admin_otp: {
        Args: { p_email: string; p_user_id: string }
        Returns: string
      }
      get_appointment_parties: {
        Args: { _appointment_id: string }
        Returns: {
          client_user_id: string
          lawyer_user_id: string
        }[]
      }
      get_lawyer_contact_info: {
        Args: { lawyer_id: string }
        Returns: {
          email: string
          phone: string
        }[]
      }
      get_lawyer_phone: { Args: { lawyer_uuid: string }; Returns: string }
      get_my_pairing_code_meta: {
        Args: never
        Returns: {
          code_prefix: string
          created_at: string
          has_code: boolean
          role: string
        }[]
      }
      get_user_google_token: {
        Args: never
        Returns: {
          access_token: string
          created_at: string
          email: string
          expires_at: string
          google_user_id: string
          id: string
          refresh_token: string
          updated_at: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      insert_encrypted_google_token: {
        Args: {
          p_access_token: string
          p_email: string
          p_expires_at: string
          p_google_user_id: string
          p_refresh_token: string
          p_user_id: string
        }
        Returns: string
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_assigned_lawyer_for_case_listing: {
        Args: { _case_listing_id: string }
        Returns: boolean
      }
      is_client_for_appointment: {
        Args: { _appointment_id: string }
        Returns: boolean
      }
      is_client_for_case_listing: {
        Args: { _case_listing_id: string }
        Returns: boolean
      }
      is_client_of_current_lawyer: {
        Args: { p_client_id: string }
        Returns: boolean
      }
      is_lawyer_for_appointment: {
        Args: { _appointment_id: string }
        Returns: boolean
      }
      is_lawyer_for_case_file: {
        Args: { _case_file_id: string }
        Returns: boolean
      }
      log_access_attempt: {
        Args: {
          p_action: string
          p_metadata?: Json
          p_resource_id: string
          p_resource_type: string
          p_success: boolean
        }
        Returns: undefined
      }
      log_security_event: {
        Args: {
          p_description: string
          p_event_type: string
          p_ip_address?: unknown
          p_metadata?: Json
          p_severity: string
          p_user_agent?: string
          p_user_id: string
        }
        Returns: string
      }
      log_sensitive_file_access: {
        Args: {
          p_access_type: string
          p_bucket_name: string
          p_file_path: string
          p_ip_address?: unknown
          p_metadata?: Json
          p_resource_id?: string
          p_resource_type: string
          p_session_id?: string
          p_user_agent?: string
        }
        Returns: string
      }
      log_signed_url_generation: {
        Args: {
          p_bucket_name: string
          p_expires_at: string
          p_file_path: string
          p_ip_address?: unknown
          p_user_id: string
        }
        Returns: string
      }
      mark_payout_transferred: {
        Args: {
          p_batch_id: string
          p_notes?: string
          p_receipt_path?: string
          p_transfer_reference: string
        }
        Returns: boolean
      }
      match_precedents: {
        Args: {
          match_count?: number
          min_similarity?: number
          query_embedding: string
        }
        Returns: {
          case_number: string
          chamber: string
          court: string
          court_type: string
          decision_date: string
          document_id: string
          similarity: number
          summary: string
        }[]
      }
      mcp_check_and_increment: {
        Args: { _user_id: string }
        Returns: {
          allowed: boolean
          max_count: number
          reset_in_seconds: number
          tier: string
          used: number
        }[]
      }
      mcp_circuit_can_request: {
        Args: never
        Returns: {
          allowed: boolean
          state: string
        }[]
      }
      mcp_circuit_record_failure: { Args: never; Returns: undefined }
      mcp_circuit_record_success: { Args: never; Returns: undefined }
      mcp_get_user_tier: { Args: { _user_id: string }; Returns: string }
      mcp_take_global_token: { Args: never; Returns: boolean }
      owns_storage_path: { Args: { _path: string }; Returns: boolean }
      precedent_inflight_acquire: {
        Args: { _query_hash: string; _ttl_seconds?: number }
        Returns: boolean
      }
      precedent_inflight_release: {
        Args: { _query_hash: string }
        Returns: undefined
      }
      propose_consultation_fee: {
        Args: { p_amount: number; p_application_id: string }
        Returns: {
          application_id: string
          message: string
          success: boolean
        }[]
      }
      propose_strategy_session: {
        Args: { p_application_id: string; p_session_mode?: string }
        Returns: {
          application_id: string
          fee: number
          message: string
          success: boolean
        }[]
      }
      read_encrypted_field: {
        Args: {
          p_field_name: string
          p_record_id: string
          p_record_type: string
        }
        Returns: string
      }
      record_consultation_decision: {
        Args: {
          p_deposit_id: string
          p_linked_appointment_id?: string
          p_metadata?: Json
          p_outcome: string
        }
        Returns: {
          message: string
          new_status: string
          success: boolean
        }[]
      }
      record_lawyer_rejection: {
        Args: { p_lawyer_id: string }
        Returns: number
      }
      redeem_pairing_code_by_hash: {
        Args: { p_code_hash: string }
        Returns: {
          message: string
          pairing_id: string
          success: boolean
        }[]
      }
      request_appointment_reschedule: {
        Args: {
          p_appointment_id: string
          p_proposed_date: string
          p_proposed_end: string
          p_proposed_start: string
          p_reason?: string
        }
        Returns: {
          message: string
          request_id: string
          success: boolean
        }[]
      }
      request_documents_from_client: {
        Args: { p_appointment_id: string; p_message: string }
        Returns: {
          message: string
          success: boolean
        }[]
      }
      respond_to_reschedule: {
        Args: { p_accept: boolean; p_note?: string; p_request_id: string }
        Returns: {
          message: string
          success: boolean
        }[]
      }
      toggle_emergency_ready: {
        Args: { p_enabled: boolean }
        Returns: {
          is_ready: boolean
          message: string
          success: boolean
          suspended_until: string
        }[]
      }
      unpair_lawyer_client: {
        Args: { p_pairing_id: string }
        Returns: {
          message: string
          success: boolean
        }[]
      }
      update_encrypted_google_token: {
        Args: {
          p_access_token: string
          p_email: string
          p_expires_at: string
          p_google_user_id: string
          p_refresh_token: string
          p_user_id: string
        }
        Returns: undefined
      }
      upsert_encrypted_field: {
        Args: {
          p_field_name: string
          p_plain_value: string
          p_record_id: string
          p_record_type: string
        }
        Returns: undefined
      }
      upsert_pairing_code_hash: {
        Args: { p_code_hash: string; p_code_prefix: string; p_role: string }
        Returns: string
      }
      verify_admin_otp: {
        Args: { p_otp: string; p_user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "client" | "lawyer" | "admin"
      meeting_type: "danismanlik" | "dava" | "arabuluculuk" | "diger"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["client", "lawyer", "admin"],
      meeting_type: ["danismanlik", "dava", "arabuluculuk", "diger"],
    },
  },
} as const
