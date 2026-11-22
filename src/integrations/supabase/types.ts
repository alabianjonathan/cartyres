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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          origin: string | null
          slug: string
          tier: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          origin?: string | null
          slug: string
          tier?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          origin?: string | null
          slug?: string
          tier?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      external_tyre_offers: {
        Row: {
          availability: string
          brand_name: string
          checked_at: string
          created_at: string
          id: string
          name: string
          price_ngn: number | null
          seller_name: string
          size_id: string
          source_url: string
          updated_at: string
        }
        Insert: {
          availability?: string
          brand_name: string
          checked_at?: string
          created_at?: string
          id?: string
          name: string
          price_ngn?: number | null
          seller_name: string
          size_id: string
          source_url: string
          updated_at?: string
        }
        Update: {
          availability?: string
          brand_name?: string
          checked_at?: string
          created_at?: string
          id?: string
          name?: string
          price_ngn?: number | null
          seller_name?: string
          size_id?: string
          source_url?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_tyre_offers_size_id_fkey"
            columns: ["size_id"]
            isOneToOne: false
            referencedRelation: "tyre_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      price_audit_issues: {
        Row: {
          audit_date: string
          created_at: string
          id: string
          listing: string
          listing_url: string | null
          reason: string
          sheet: string
        }
        Insert: {
          audit_date: string
          created_at?: string
          id?: string
          listing: string
          listing_url?: string | null
          reason: string
          sheet: string
        }
        Update: {
          audit_date?: string
          created_at?: string
          id?: string
          listing?: string
          listing_url?: string | null
          reason?: string
          sheet?: string
        }
        Relationships: []
      }
      price_audit_offers: {
        Row: {
          evidence_url: string
          id: string
          imported_at: string
          offer_price: number
          product_id: string
          seller: string | null
          source: string
        }
        Insert: {
          evidence_url: string
          id?: string
          imported_at?: string
          offer_price: number
          product_id: string
          seller?: string | null
          source: string
        }
        Update: {
          evidence_url?: string
          id?: string
          imported_at?: string
          offer_price?: number
          product_id?: string
          seller?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_audit_offers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      price_audits: {
        Row: {
          action_note: string | null
          audit_date: string
          id: string
          imported_at: string
          listing: string
          market_signal: string
          observed_high: number | null
          observed_low: number | null
          product_id: string
          recommended_price: number | null
          sources: number
        }
        Insert: {
          action_note?: string | null
          audit_date: string
          id?: string
          imported_at?: string
          listing: string
          market_signal: string
          observed_high?: number | null
          observed_low?: number | null
          product_id: string
          recommended_price?: number | null
          sources?: number
        }
        Update: {
          action_note?: string | null
          audit_date?: string
          id?: string
          imported_at?: string
          listing?: string
          market_signal?: string
          observed_high?: number | null
          observed_low?: number | null
          product_id?: string
          recommended_price?: number | null
          sources?: number
        }
        Relationships: [
          {
            foreignKeyName: "price_audits_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          available: boolean
          created_at: string
          id: string
          label: string
          price: number
          product_id: string
          updated_at: string
        }
        Insert: {
          available?: boolean
          created_at?: string
          id?: string
          label: string
          price: number
          product_id: string
          updated_at?: string
        }
        Update: {
          available?: boolean
          created_at?: string
          id?: string
          label?: string
          price?: number
          product_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: string
          confirmed_price: number | null
          created_at: string
          description: string | null
          id: string
          image_key: string | null
          image_source_url: string | null
          image_url: string | null
          last_imported_at: string
          load_index: string | null
          name: string
          origin: string | null
          price_confirmed_at: string | null
          price_confirmed_by: string | null
          price_max: number
          price_min: number
          price_status: string
          run_flat: boolean | null
          sale_price: number | null
          size_id: string
          slug: string
          source_url: string | null
          speed_rating: string | null
          stock_status: string
          stocked_variant: string | null
          tags: string[]
          tier: string
          tubeless: boolean | null
          tyre_type: string | null
          updated_at: string
          warranty: string | null
        }
        Insert: {
          brand_id: string
          confirmed_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_key?: string | null
          image_source_url?: string | null
          image_url?: string | null
          last_imported_at?: string
          load_index?: string | null
          name: string
          origin?: string | null
          price_confirmed_at?: string | null
          price_confirmed_by?: string | null
          price_max: number
          price_min: number
          price_status?: string
          run_flat?: boolean | null
          sale_price?: number | null
          size_id: string
          slug: string
          source_url?: string | null
          speed_rating?: string | null
          stock_status?: string
          stocked_variant?: string | null
          tags?: string[]
          tier: string
          tubeless?: boolean | null
          tyre_type?: string | null
          updated_at?: string
          warranty?: string | null
        }
        Update: {
          brand_id?: string
          confirmed_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_key?: string | null
          image_source_url?: string | null
          image_url?: string | null
          last_imported_at?: string
          load_index?: string | null
          name?: string
          origin?: string | null
          price_confirmed_at?: string | null
          price_confirmed_by?: string | null
          price_max?: number
          price_min?: number
          price_status?: string
          run_flat?: boolean | null
          sale_price?: number | null
          size_id?: string
          slug?: string
          source_url?: string | null
          speed_rating?: string | null
          stock_status?: string
          stocked_variant?: string | null
          tags?: string[]
          tier?: string
          tubeless?: boolean | null
          tyre_type?: string | null
          updated_at?: string
          warranty?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_size_id_fkey"
            columns: ["size_id"]
            isOneToOne: false
            referencedRelation: "tyre_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      tyre_sizes: {
        Row: {
          aspect_ratio: number
          display_name: string
          id: string
          rim_diameter: number
          slug: string
          width: number
        }
        Insert: {
          aspect_ratio: number
          display_name: string
          id?: string
          rim_diameter: number
          slug: string
          width: number
        }
        Update: {
          aspect_ratio?: number
          display_name?: string
          id?: string
          rim_diameter?: number
          slug?: string
          width?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicle_fitment: {
        Row: {
          compatibility_status: string
          id: string
          is_standard: boolean
          model_id: string
          notes: string | null
          size_id: string
          source: string | null
        }
        Insert: {
          compatibility_status?: string
          id?: string
          is_standard?: boolean
          model_id: string
          notes?: string | null
          size_id: string
          source?: string | null
        }
        Update: {
          compatibility_status?: string
          id?: string
          is_standard?: boolean
          model_id?: string
          notes?: string | null
          size_id?: string
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_fitment_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_fitment_size_id_fkey"
            columns: ["size_id"]
            isOneToOne: false
            referencedRelation: "tyre_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_fitment_variants: {
        Row: {
          axle_position: string
          created_at: string
          id: string
          market: string | null
          model_id: string
          size_id: string
          source_label: string
          source_quote: string | null
          source_url: string
          trim: string | null
          verified_at: string
          year_from: number | null
          year_to: number | null
        }
        Insert: {
          axle_position?: string
          created_at?: string
          id?: string
          market?: string | null
          model_id: string
          size_id: string
          source_label: string
          source_quote?: string | null
          source_url: string
          trim?: string | null
          verified_at?: string
          year_from?: number | null
          year_to?: number | null
        }
        Update: {
          axle_position?: string
          created_at?: string
          id?: string
          market?: string | null
          model_id?: string
          size_id?: string
          source_label?: string
          source_quote?: string | null
          source_url?: string
          trim?: string | null
          verified_at?: string
          year_from?: number | null
          year_to?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_fitment_variants_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_fitment_variants_size_id_fkey"
            columns: ["size_id"]
            isOneToOne: false
            referencedRelation: "tyre_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_makes: {
        Row: {
          id: string
          name: string
          slug: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      vehicle_models: {
        Row: {
          id: string
          make_id: string
          name: string
          slug: string
          year_from: number | null
          year_to: number | null
        }
        Insert: {
          id?: string
          make_id: string
          name: string
          slug: string
          year_from?: number | null
          year_to?: number | null
        }
        Update: {
          id?: string
          make_id?: string
          name?: string
          slug?: string
          year_from?: number | null
          year_to?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_models_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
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
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
