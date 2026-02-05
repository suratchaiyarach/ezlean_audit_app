export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type FactoryCode = 'G1' | 'G2' | 'G3' | 'G4' | 'TRM' | 'EA'
export type CategoryCode = 'A' | 'B' | 'C' | 'D'
export type Shift = 'morning' | 'afternoon' | 'night'
export type AuditStatus = 'in_progress' | 'completed'
export type Score = 0 | 1 | 2

export interface Database {
  public: {
    Tables: {
      factories: {
        Row: {
          id: string
          factory_code: FactoryCode
          factory_name: string
          created_at: string
        }
        Insert: {
          id?: string
          factory_code: FactoryCode
          factory_name: string
          created_at?: string
        }
        Update: {
          id?: string
          factory_code?: FactoryCode
          factory_name?: string
          created_at?: string
        }
      }
      production_lines: {
        Row: {
          id: string
          factory_id: string
          line_name: string
          line_type: string
          created_at: string
        }
        Insert: {
          id?: string
          factory_id: string
          line_name: string
          line_type: string
          created_at?: string
        }
        Update: {
          id?: string
          factory_id?: string
          line_name?: string
          line_type?: string
          created_at?: string
        }
      }
      audit_sessions: {
        Row: {
          id: string
          line_id: string
          auditor_name: string
          audit_date: string
          shift: Shift
          status: AuditStatus
          total_score: number
          percentage: number
          item_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          line_id: string
          auditor_name: string
          audit_date: string
          shift: Shift
          status?: AuditStatus
          total_score?: number
          percentage?: number
          item_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          line_id?: string
          auditor_name?: string
          audit_date?: string
          shift?: Shift
          status?: AuditStatus
          total_score?: number
          percentage?: number
          item_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      audit_categories: {
        Row: {
          id: string
          code: CategoryCode
          name_th: string
          name_en: string
          description: string | null
          order: number
        }
        Insert: {
          id?: string
          code: CategoryCode
          name_th: string
          name_en: string
          description?: string | null
          order: number
        }
        Update: {
          id?: string
          code?: CategoryCode
          name_th?: string
          name_en?: string
          description?: string | null
          order?: number
        }
      }
      audit_items: {
        Row: {
          id: string
          category_id: string
          item_number: number
          description: string
          criteria: string
          method: string
          order: number
        }
        Insert: {
          id?: string
          category_id: string
          item_number: number
          description: string
          criteria: string
          method: string
          order: number
        }
        Update: {
          id?: string
          category_id?: string
          item_number?: number
          description?: string
          criteria?: string
          method?: string
          order?: number
        }
      }
      audit_responses: {
        Row: {
          id: string
          session_id: string
          item_id: string
          score: Score
          note: string | null
          photo_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          item_id: string
          score: Score
          note?: string | null
          photo_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          item_id?: string
          score?: Score
          note?: string | null
          photo_url?: string | null
          created_at?: string
        }
      }
    }
  }
}

// Helper types
export type Factory = Database['public']['Tables']['factories']['Row']
export type ProductionLine = Database['public']['Tables']['production_lines']['Row']
export type AuditSession = Database['public']['Tables']['audit_sessions']['Row']
export type AuditCategory = Database['public']['Tables']['audit_categories']['Row']
export type AuditItem = Database['public']['Tables']['audit_items']['Row']
export type AuditResponse = Database['public']['Tables']['audit_responses']['Row']

// Extended types with relations
export type ProductionLineWithFactory = ProductionLine & {
  factory: Factory
}

export type AuditSessionWithRelations = AuditSession & {
  production_line: ProductionLineWithFactory
}

export type AuditItemWithCategory = AuditItem & {
  category: AuditCategory
}

export type AuditResponseWithItem = AuditResponse & {
  item: AuditItemWithCategory
}
