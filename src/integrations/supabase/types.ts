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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      ai_conversations: {
        Row: {
          created_at: string
          id: string
          student_name: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          student_name: string
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          student_name?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      blocks: {
        Row: {
          created_at: string
          folder_id: string
          id: string
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          folder_id: string
          id?: string
          name: string
          position?: number
        }
        Update: {
          created_at?: string
          folder_id?: string
          id?: string
          name?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "blocks_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_transactions: {
        Row: {
          created_at: string
          credits: number
          id: string
          operation: string
          operation_key: string | null
          student_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits: number
          id?: string
          operation: string
          operation_key?: string | null
          student_name: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          credits?: number
          id?: string
          operation?: string
          operation_key?: string | null
          student_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      folder_students: {
        Row: {
          created_at: string
          folder_id: string
          id: string
          student_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          folder_id: string
          id?: string
          student_name: string
        }
        Update: {
          created_at?: string
          folder_id?: string
          id?: string
          student_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "folder_students_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
        ]
      }
      folders: {
        Row: {
          access_code: string | null
          created_at: string
          id: string
          max_users: number | null
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          created_at?: string
          id?: string
          max_users?: number | null
          name: string
          position?: number
        }
        Update: {
          access_code?: string | null
          created_at?: string
          id?: string
          max_users?: number | null
          name?: string
          position?: number
        }
        Relationships: []
      }
      forwarders: {
        Row: {
          address: string | null
          air_rate_ar_kg: number | null
          avg_delay: string | null
          city: string | null
          created_at: string
          delivery_express: string | null
          delivery_standard: string | null
          departure_country: string
          facebook: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          phone: string | null
          rates_updated_at: string
          sea_rate_usd_m3: number | null
          updated_at: string
          website: string | null
          wechat: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          air_rate_ar_kg?: number | null
          avg_delay?: string | null
          city?: string | null
          created_at?: string
          delivery_express?: string | null
          delivery_standard?: string | null
          departure_country?: string
          facebook?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          phone?: string | null
          rates_updated_at?: string
          sea_rate_usd_m3?: number | null
          updated_at?: string
          website?: string | null
          wechat?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          air_rate_ar_kg?: number | null
          avg_delay?: string | null
          city?: string | null
          created_at?: string
          delivery_express?: string | null
          delivery_standard?: string | null
          departure_country?: string
          facebook?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          phone?: string | null
          rates_updated_at?: string
          sea_rate_usd_m3?: number | null
          updated_at?: string
          website?: string | null
          wechat?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      items: {
        Row: {
          block_id: string
          content: string | null
          created_at: string
          id: string
          position: number
          title: string | null
          type: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          block_id: string
          content?: string | null
          created_at?: string
          id?: string
          position?: number
          title?: string | null
          type: string
          url?: string | null
        }
        Update: {
          block_id?: string
          content?: string | null
          created_at?: string
          id?: string
          position?: number
          title?: string | null
          type?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "items_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "blocks"
            referencedColumns: ["id"]
          },
        ]
      }
      kb_entries: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          is_active: boolean
          position: number
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          content: string
          created_at?: string
          id?: string
          is_active?: boolean
          position?: number
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          is_active?: boolean
          position?: number
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      kb_products: {
        Row: {
          aliases: string | null
          category: string | null
          created_at: string
          dimensions: string | null
          has_battery: boolean
          height_cm: number | null
          id: string
          is_fragile: boolean
          is_liquid: boolean
          length_cm: number | null
          material: string | null
          name: string
          name_en: string | null
          name_fr: string | null
          name_mg: string | null
          name_zh: string | null
          platform_name: string | null
          transport_advice: string | null
          updated_at: string
          volume_cm3: number | null
          weight_kg: number | null
          width_cm: number | null
        }
        ComputedFields: never
        Insert: {
          aliases?: string | null
          category?: string | null
          created_at?: string
          dimensions?: string | null
          has_battery?: boolean
          height_cm?: number | null
          id?: string
          is_fragile?: boolean
          is_liquid?: boolean
          length_cm?: number | null
          material?: string | null
          name: string
          name_en?: string | null
          name_fr?: string | null
          name_mg?: string | null
          name_zh?: string | null
          platform_name?: string | null
          transport_advice?: string | null
          updated_at?: string
          volume_cm3?: number | null
          weight_kg?: number | null
          width_cm?: number | null
        }
        Update: {
          aliases?: string | null
          category?: string | null
          created_at?: string
          dimensions?: string | null
          has_battery?: boolean
          height_cm?: number | null
          id?: string
          is_fragile?: boolean
          is_liquid?: boolean
          length_cm?: number | null
          material?: string | null
          name?: string
          name_en?: string | null
          name_fr?: string | null
          name_mg?: string | null
          name_zh?: string | null
          platform_name?: string | null
          transport_advice?: string | null
          updated_at?: string
          volume_cm3?: number | null
          weight_kg?: number | null
          width_cm?: number | null
        }
        Relationships: []
      }
      kb_suppliers: {
        Row: {
          created_at: string
          id: string
          name: string
          notes: string | null
          platform: string | null
          shop_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          platform?: string | null
          shop_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          platform?: string | null
          shop_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      knowledge_search_index: {
        Row: {
          content_hash: string
          embedding: number[]
          indexed_at: string
          model: string
          related_sources: string[]
          source_id: string
          source_key: string
          source_table: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          embedding: number[]
          indexed_at?: string
          model: string
          related_sources?: string[]
          source_id: string
          source_key: string
          source_table: string
        }
        Update: {
          content_hash?: string
          embedding?: number[]
          indexed_at?: string
          model?: string
          related_sources?: string[]
          source_id?: string
          source_key?: string
          source_table?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          is_admin: boolean
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body: string
          created_at?: string
          id?: string
          is_admin?: boolean
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          is_admin?: boolean
        }
        Relationships: []
      }
      password_reset_requests: {
        Row: {
          attempts: number
          code_ciphertext: string | null
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          grant_hash: string | null
          handled_at: string | null
          id: string
          status: string
          used_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_ciphertext?: string | null
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          grant_hash?: string | null
          handled_at?: string | null
          id: string
          status?: string
          used_at?: string | null
          user_id?: string | null
        }
        Update: {
          attempts?: number
          code_ciphertext?: string | null
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          grant_hash?: string | null
          handled_at?: string | null
          id?: string
          status?: string
          used_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          created_at: string
          holder: string | null
          id: string
          instructions: string | null
          is_active: boolean
          label: string
          number: string
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          holder?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          label: string
          number: string
          position?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          holder?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          label?: string
          number?: string
          position?: number
          updated_at?: string
        }
        Relationships: []
      }
      payment_requests: {
        Row: {
          admin_note: string | null
          amount_ar: number
          created_at: string
          id: string
          messages: number
          plan_id: string
          proof_path: string
          reference: string | null
          reviewed_at: string | null
          status: string
          student_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount_ar: number
          created_at?: string
          id?: string
          messages: number
          plan_id: string
          proof_path: string
          reference?: string | null
          reviewed_at?: string | null
          status?: string
          student_name: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          amount_ar?: number
          created_at?: string
          id?: string
          messages?: number
          plan_id?: string
          proof_path?: string
          reference?: string | null
          reviewed_at?: string | null
          status?: string
          student_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_analyses: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          platform: string | null
          product_name: string
          purchase_price: string | null
          quantity: number | null
          report: string
          student_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          platform?: string | null
          product_name: string
          purchase_price?: string | null
          quantity?: number | null
          report: string
          student_name: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          platform?: string | null
          product_name?: string
          purchase_price?: string | null
          quantity?: number | null
          report?: string
          student_name?: string
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          created_at: string
          id: string
          quiz_id: string
          score: number
          student_name: string
          total: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          quiz_id: string
          score?: number
          student_name: string
          total?: number
        }
        Update: {
          created_at?: string
          id?: string
          quiz_id?: string
          score?: number
          student_name?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          choices: string[]
          correct_index: number
          created_at: string
          explanation: string | null
          id: string
          position: number
          question: string
          quiz_id: string
        }
        ComputedFields: never
        Insert: {
          choices?: string[]
          correct_index?: number
          created_at?: string
          explanation?: string | null
          id?: string
          position?: number
          question: string
          quiz_id: string
        }
        Update: {
          choices?: string[]
          correct_index?: number
          created_at?: string
          explanation?: string | null
          id?: string
          position?: number
          question?: string
          quiz_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          position: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          position?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          position?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      student_accounts: {
        Row: {
          created_at: string
          credits_messages: number
          free_used: boolean
          id: string
          statut_paiement: string
          student_name: string
          updated_at: string
          weight_estimation_searches: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits_messages?: number
          free_used?: boolean
          id?: string
          statut_paiement?: string
          student_name: string
          updated_at?: string
          weight_estimation_searches?: number
        }
        Update: {
          created_at?: string
          credits_messages?: number
          free_used?: boolean
          id?: string
          statut_paiement?: string
          student_name?: string
          updated_at?: string
          weight_estimation_searches?: number
        }
        Relationships: []
      }
      student_devices: {
        Row: {
          created_at: string
          device_hash: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_hash: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_hash?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      student_profiles: {
        Row: {
          age: number | null
          avatar_path: string | null
          block_reason: string | null
          blocked: boolean
          country: string | null
          created_at: string
          display_name: string | null
          email: string
          full_name: string | null
          gender: string | null
          import_years: number | null
          level: string | null
          phone: string | null
          updated_at: string
          user_id: string
          validation_status: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          avatar_path?: string | null
          block_reason?: string | null
          blocked?: boolean
          country?: string | null
          created_at?: string
          display_name?: string | null
          email: string
          full_name?: string | null
          gender?: string | null
          import_years?: number | null
          level?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
          validation_status?: string
        }
        Update: {
          age?: number | null
          avatar_path?: string | null
          block_reason?: string | null
          blocked?: boolean
          country?: string | null
          created_at?: string
          display_name?: string | null
          email?: string
          full_name?: string | null
          gender?: string | null
          import_years?: number | null
          level?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
          validation_status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_password_reset: {
        Args: { p_email: string; p_grant: string }
        Returns: string
      }
      consume_message_credit: { Args: { p_student: string }; Returns: string }
      request_password_reset: {
        Args: {
          p_cipher: string
          p_email: string
          p_hash: string
          p_id: string
        }
        Returns: undefined
      }
      review_payment_request_atomic: {
        Args: { p_decision: string; p_id: string; p_note: string }
        Returns: string
      }
      search_knowledge_vectors: {
        Args: {
          query_embedding: number[]
          query_model: string
          result_limit?: number
        }
        Returns: {
          similarity: number
          source_id: string
          source_table: string
        }[]
      }
      settle_weight_search: {
        Args: {
          p_has_real: boolean
          p_has_useful: boolean
          p_operation_key: string
          p_student: string
          p_user_id: string
        }
        Returns: string
      }
      verify_password_reset: {
        Args: { p_email: string; p_grant: string; p_hash: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
