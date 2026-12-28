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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      assignment_submissions: {
        Row: {
          answers: NonNullable<Json>
          assignment_id: string
          created_at: string
          id: string
          score: number
          student_name: string
          total: number
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          assignment_id: string
          created_at?: string
          id?: string
          score: number
          student_name: string
          total: number
        }
        Update: {
          answers?: NonNullable<Json>
          assignment_id?: string
          created_at?: string
          id?: string
          score?: number
          student_name?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          active: boolean
          created_at: string
          grade: number
          id: string
          instructions: string
          kind: string
          owner_id: string
          questions: NonNullable<Json>
          share_token: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          grade: number
          id?: string
          instructions?: string
          kind: string
          owner_id: string
          questions: NonNullable<Json>
          share_token?: string
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          grade?: number
          id?: string
          instructions?: string
          kind?: string
          owner_id?: string
          questions?: NonNullable<Json>
          share_token?: string
          title?: string
        }
        Relationships: []
      }
      class_challenges: {
        Row: {
          active: boolean
          created_at: string
          grade: number
          id: string
          join_code: string
          owner_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          grade: number
          id?: string
          join_code?: string
          owner_id: string
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          grade?: number
          id?: string
          join_code?: string
          owner_id?: string
          title?: string
        }
        Relationships: []
      }
      class_participants: {
        Row: {
          alias: string
          challenge_id: string
          created_at: string
          id: string
          participant_token: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          challenge_id: string
          created_at?: string
          id?: string
          participant_token?: string
        }
        Update: {
          alias?: string
          challenge_id?: string
          created_at?: string
          id?: string
          participant_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_participants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "class_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      class_weekly_stars: {
        Row: {
          lesson_id: string
          participant_id: string
          stars: number
          updated_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          lesson_id: string
          participant_id: string
          stars: number
          updated_at?: string
          week_start: string
        }
        Update: {
          lesson_id?: string
          participant_id?: string
          stars?: number
          updated_at?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_weekly_stars_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "class_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_explanations: {
        Row: {
          arabic_text: string
          card_order: number
          created_at: string
          english_example: string
          id: string
          lesson_id: string
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          arabic_text: string
          card_order: number
          created_at?: string
          english_example: string
          id?: string
          lesson_id: string
          owner_id?: string | null
        }
        Update: {
          arabic_text?: string
          card_order?: number
          created_at?: string
          english_example?: string
          id?: string
          lesson_id?: string
          owner_id?: string | null
        }
        Relationships: []
      }
      speech_access: {
        Row: {
          blocked: boolean
          id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          id: string
          reason?: string
        }
        Update: {
          blocked?: boolean
          id?: string
          reason?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      join_class_challenge: {
        Args: { p_alias: string; p_join_code: string }
        Returns: Json
      }
      read_class_challenge: {
        Args: { p_participant_token: string }
        Returns: Json
      }
      read_lesson_explanation_cards: {
        Args: { p_lesson_id: string }
        Returns: {
          arabic_text: string
          card_order: number
          english_example: string
          id: string
          lesson_id: string
        }[]
      }
      record_class_lesson: {
        Args: {
          p_lesson_id: string
          p_participant_token: string
          p_stars: number
        }
        Returns: Json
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
