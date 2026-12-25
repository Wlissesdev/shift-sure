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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      candidaturas: {
        Row: {
          candidato_id: string
          created_at: string
          id: string
          mensagem: string | null
          plantao_id: string
          status: string
          termos_aceitos: boolean
        }
        Insert: {
          candidato_id: string
          created_at?: string
          id?: string
          mensagem?: string | null
          plantao_id: string
          status?: string
          termos_aceitos?: boolean
        }
        Update: {
          candidato_id?: string
          created_at?: string
          id?: string
          mensagem?: string | null
          plantao_id?: string
          status?: string
          termos_aceitos?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "candidaturas_plantao_id_fkey"
            columns: ["plantao_id"]
            isOneToOne: false
            referencedRelation: "plantoes"
            referencedColumns: ["id"]
          },
        ]
      }
      plantoes: {
        Row: {
          created_at: string
          data_plantao: string
          descricao: string | null
          horario_fim: string
          horario_inicio: string
          hospital: string
          id: string
          localizacao: string
          status: string
          substituto_id: string | null
          updated_at: string
          user_id: string
          valor_sugerido: number | null
        }
        Insert: {
          created_at?: string
          data_plantao: string
          descricao?: string | null
          horario_fim: string
          horario_inicio: string
          hospital: string
          id?: string
          localizacao: string
          status?: string
          substituto_id?: string | null
          updated_at?: string
          user_id: string
          valor_sugerido?: number | null
        }
        Update: {
          created_at?: string
          data_plantao?: string
          descricao?: string | null
          horario_fim?: string
          horario_inicio?: string
          hospital?: string
          id?: string
          localizacao?: string
          status?: string
          substituto_id?: string | null
          updated_at?: string
          user_id?: string
          valor_sugerido?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          hospital: string
          id: string
          localizacao: string
          nome: string
          payment_confirmed: boolean | null
          payment_date: string | null
          telefone: string
          telefone_verificado: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          hospital: string
          id?: string
          localizacao: string
          nome: string
          payment_confirmed?: boolean | null
          payment_date?: string | null
          telefone: string
          telefone_verificado?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          hospital?: string
          id?: string
          localizacao?: string
          nome?: string
          payment_confirmed?: boolean | null
          payment_date?: string | null
          telefone?: string
          telefone_verificado?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_profiles: {
        Row: {
          hospital: string
          localizacao: string
          nome: string
          telefone: string
          user_id: string
        }
        Relationships: []
      }
    }
    Functions: {
      aceitar_candidatura: {
        Args: {
          p_candidato_id: string
          p_candidatura_id: string
          p_plantao_id: string
        }
        Returns: undefined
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
    Enums: {},
  },
} as const
