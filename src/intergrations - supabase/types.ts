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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      avaliacoes_empresas: {
        Row: {
          comentario: string | null
          created_at: string
          empresa_id: string
          id: string
          nota: number
          updated_at: string
          user_id: string
        }
        Insert: {
          comentario?: string | null
          created_at?: string
          empresa_id: string
          id?: string
          nota: number
          updated_at?: string
          user_id: string
        }
        Update: {
          comentario?: string | null
          created_at?: string
          empresa_id?: string
          id?: string
          nota?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "avaliacoes_empresas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      candidatos: {
        Row: {
          cpf: string | null
          created_at: string
          curriculo_pdf_url: string | null
          cursos: string | null
          experiencia: string | null
          formacao: string | null
          habilidades: string[] | null
          id: string
          plano: Database["public"]["Enums"]["plano_candidato"]
          updated_at: string
          user_id: string
        }
        Insert: {
          cpf?: string | null
          created_at?: string
          curriculo_pdf_url?: string | null
          cursos?: string | null
          experiencia?: string | null
          formacao?: string | null
          habilidades?: string[] | null
          id?: string
          plano?: Database["public"]["Enums"]["plano_candidato"]
          updated_at?: string
          user_id: string
        }
        Update: {
          cpf?: string | null
          created_at?: string
          curriculo_pdf_url?: string | null
          cursos?: string | null
          experiencia?: string | null
          formacao?: string | null
          habilidades?: string[] | null
          id?: string
          plano?: Database["public"]["Enums"]["plano_candidato"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      candidaturas: {
        Row: {
          candidato_id: string
          data_envio: string
          id: string
          observacoes: string | null
          status: Database["public"]["Enums"]["status_candidatura"]
          vaga_id: string
        }
        Insert: {
          candidato_id: string
          data_envio?: string
          id?: string
          observacoes?: string | null
          status?: Database["public"]["Enums"]["status_candidatura"]
          vaga_id: string
        }
        Update: {
          candidato_id?: string
          data_envio?: string
          id?: string
          observacoes?: string | null
          status?: Database["public"]["Enums"]["status_candidatura"]
          vaga_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "candidaturas_candidato_id_fkey"
            columns: ["candidato_id"]
            isOneToOne: false
            referencedRelation: "candidatos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidaturas_vaga_id_fkey"
            columns: ["vaga_id"]
            isOneToOne: false
            referencedRelation: "vagas"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_vagas: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          motivo: string
          status: Database["public"]["Enums"]["status_denuncia"]
          updated_at: string
          user_id: string
          vaga_id: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          motivo: string
          status?: Database["public"]["Enums"]["status_denuncia"]
          updated_at?: string
          user_id: string
          vaga_id: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          motivo?: string
          status?: Database["public"]["Enums"]["status_denuncia"]
          updated_at?: string
          user_id?: string
          vaga_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_vagas_vaga_id_fkey"
            columns: ["vaga_id"]
            isOneToOne: false
            referencedRelation: "vagas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          aprovada: boolean
          cidade: string | null
          cnpj: string | null
          created_at: string
          descricao: string | null
          estado: string | null
          id: string
          logo_url: string | null
          nome_fantasia: string | null
          plano: Database["public"]["Enums"]["plano_empresa"]
          razao_social: string
          site: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          aprovada?: boolean
          cidade?: string | null
          cnpj?: string | null
          created_at?: string
          descricao?: string | null
          estado?: string | null
          id?: string
          logo_url?: string | null
          nome_fantasia?: string | null
          plano?: Database["public"]["Enums"]["plano_empresa"]
          razao_social: string
          site?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          aprovada?: boolean
          cidade?: string | null
          cnpj?: string | null
          created_at?: string
          descricao?: string | null
          estado?: string | null
          id?: string
          logo_url?: string | null
          nome_fantasia?: string | null
          plano?: Database["public"]["Enums"]["plano_empresa"]
          razao_social?: string
          site?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      favoritos: {
        Row: {
          created_at: string
          id: string
          referencia_id: string
          tipo: Database["public"]["Enums"]["tipo_favorito"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          referencia_id: string
          tipo: Database["public"]["Enums"]["tipo_favorito"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          referencia_id?: string
          tipo?: Database["public"]["Enums"]["tipo_favorito"]
          user_id?: string
        }
        Relationships: []
      }
      mensagens: {
        Row: {
          candidatura_id: string | null
          conteudo: string
          created_at: string
          id: string
          lida: boolean
          receiver_id: string
          sender_id: string
        }
        Insert: {
          candidatura_id?: string | null
          conteudo: string
          created_at?: string
          id?: string
          lida?: boolean
          receiver_id: string
          sender_id: string
        }
        Update: {
          candidatura_id?: string | null
          conteudo?: string
          created_at?: string
          id?: string
          lida?: boolean
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_candidatura_id_fkey"
            columns: ["candidatura_id"]
            isOneToOne: false
            referencedRelation: "candidaturas"
            referencedColumns: ["id"]
          },
        ]
      }
      notificacoes: {
        Row: {
          created_at: string
          id: string
          lida: boolean
          link: string | null
          mensagem: string
          titulo: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          lida?: boolean
          link?: string | null
          mensagem: string
          titulo: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lida?: boolean
          link?: string | null
          mensagem?: string
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cidade: string | null
          created_at: string
          estado: string | null
          id: string
          nome: string
          telefone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          cidade?: string | null
          created_at?: string
          estado?: string | null
          id: string
          nome: string
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          cidade?: string | null
          created_at?: string
          estado?: string | null
          id?: string
          nome?: string
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vagas: {
        Row: {
          cidade: string | null
          created_at: string
          data_expiracao: string | null
          descricao: string
          destaque: boolean
          empresa_id: string
          estado: string | null
          id: string
          modalidade: Database["public"]["Enums"]["modalidade_vaga"]
          publicada_em: string
          salario: number | null
          status: Database["public"]["Enums"]["status_vaga"]
          titulo: string
          updated_at: string
        }
        Insert: {
          cidade?: string | null
          created_at?: string
          data_expiracao?: string | null
          descricao: string
          destaque?: boolean
          empresa_id: string
          estado?: string | null
          id?: string
          modalidade?: Database["public"]["Enums"]["modalidade_vaga"]
          publicada_em?: string
          salario?: number | null
          status?: Database["public"]["Enums"]["status_vaga"]
          titulo: string
          updated_at?: string
        }
        Update: {
          cidade?: string | null
          created_at?: string
          data_expiracao?: string | null
          descricao?: string
          destaque?: boolean
          empresa_id?: string
          estado?: string | null
          id?: string
          modalidade?: Database["public"]["Enums"]["modalidade_vaga"]
          publicada_em?: string
          salario?: number | null
          status?: Database["public"]["Enums"]["status_vaga"]
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vagas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      vagas_visualizacoes: {
        Row: {
          created_at: string
          id: string
          user_id: string | null
          vaga_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user_id?: string | null
          vaga_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string | null
          vaga_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vagas_visualizacoes_vaga_id_fkey"
            columns: ["vaga_id"]
            isOneToOne: false
            referencedRelation: "vagas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "empresa" | "candidato"
      modalidade_vaga: "presencial" | "remoto" | "hibrido"
      plano_candidato: "gratuito" | "plus" | "pro" | "premium"
      plano_empresa: "plus" | "pro" | "premium"
      status_candidatura:
        | "recebido"
        | "em_analise"
        | "pre_selecionado"
        | "entrevista"
        | "contratado"
        | "nao_selecionado"
      status_denuncia: "aberta" | "em_analise" | "resolvida" | "rejeitada"
      status_vaga: "rascunho" | "publicada" | "encerrada"
      tipo_favorito: "vaga" | "empresa"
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
      app_role: ["admin", "empresa", "candidato"],
      modalidade_vaga: ["presencial", "remoto", "hibrido"],
      plano_candidato: ["gratuito", "plus", "pro", "premium"],
      plano_empresa: ["plus", "pro", "premium"],
      status_candidatura: [
        "recebido",
        "em_analise",
        "pre_selecionado",
        "entrevista",
        "contratado",
        "nao_selecionado",
      ],
      status_denuncia: ["aberta", "em_analise", "resolvida", "rejeitada"],
      status_vaga: ["rascunho", "publicada", "encerrada"],
      tipo_favorito: ["vaga", "empresa"],
    },
  },
} as const
