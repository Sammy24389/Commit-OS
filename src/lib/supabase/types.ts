export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          role: "user" | "admin";
          wallet_balance: number;
          virtual_balance: number;
          stripe_customer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      subscription_plans: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          price_monthly: number;
          max_programs: number;
          max_group_size: number;
          features: Json;
          stripe_price_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["subscription_plans"]["Row"], "created_at">;
        Update: Partial<Database["public"]["Tables"]["subscription_plans"]["Insert"]>;
      };
      user_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_id: string;
          status: "active" | "cancelled" | "past_due" | "trialing";
          stripe_subscription_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          cancel_at_period_end: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["user_subscriptions"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["user_subscriptions"]["Insert"]>;
      };
      programs: {
        Row: {
          id: string;
          creator_id: string;
          name: string;
          description: string | null;
          program_type: "church" | "coding" | "study" | "gym" | "dieting" | "finance" | "custom";
          status: "pending" | "active" | "completed" | "cancelled";
          start_date: string;
          end_date: string;
          checkin_frequency: "daily" | "weekly" | "monthly";
          penalty_model: "daily_fine" | "lump_sum";
          penalty_amount: number;
          penalty_receiver: "partner" | "group_pool" | "charity";
          charity_name: string | null;
          grace_period_minutes: number;
          invite_code: string | null;
          max_participants: number;
          pool_balance: number;
          is_real_money: boolean;
          commitment_amount: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["programs"]["Row"], "id" | "created_at" | "updated_at" | "pool_balance">;
        Update: Partial<Database["public"]["Tables"]["programs"]["Insert"]>;
      };
      program_participants: {
        Row: {
          id: string;
          program_id: string;
          user_id: string;
          role: "creator" | "participant";
          status: "active" | "removed" | "left" | "locked";
          total_checkins: number;
          total_defaults: number;
          current_streak: number;
          longest_streak: number;
          unpaid_penalty_balance: number;
          is_locked: boolean;
          joined_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["program_participants"]["Row"], "id" | "joined_at" | "total_checkins" | "total_defaults" | "current_streak" | "longest_streak" | "unpaid_penalty_balance" | "is_locked">;
        Update: Partial<Database["public"]["Tables"]["program_participants"]["Insert"]>;
      };
      checkins: {
        Row: {
          id: string;
          program_id: string;
          user_id: string;
          period_start: string;
          period_end: string;
          submitted_at: string | null;
          status: "pending" | "submitted" | "defaulted" | "excused";
          proof_text: string | null;
          proof_url: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["checkins"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["checkins"]["Insert"]>;
      };
      defaults: {
        Row: {
          id: string;
          checkin_id: string;
          program_id: string;
          user_id: string;
          penalty_amount: number;
          status: "pending" | "executed" | "disputed" | "waived";
          executed_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["defaults"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["defaults"]["Insert"]>;
      };
      wallet_transactions: {
        Row: {
          id: string;
          user_id: string;
          type: "deposit" | "withdrawal" | "penalty_debit" | "penalty_credit" | "subscription" | "unlock_payment";
          amount: number;
          balance_before: number;
          balance_after: number;
          description: string | null;
          reference_id: string | null;
          reference_type: string | null;
          stripe_payment_intent_id: string | null;
          status: "pending" | "completed" | "failed" | "refunded";
          is_virtual: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["wallet_transactions"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["wallet_transactions"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: "checkin_reminder" | "missed_checkin" | "penalty_executed" | "program_invite" | "program_started" | "penalty_received" | "general" | "program_locked";
          title: string;
          message: string;
          read: boolean;
          data: Json;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["notifications"]["Row"], "id" | "created_at" | "read">;
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      disputes: {
        Row: {
          id: string;
          default_id: string;
          raised_by: string;
          reason: string;
          status: "open" | "resolved_for" | "resolved_against" | "dismissed";
          admin_notes: string | null;
          resolved_by: string | null;
          resolved_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["disputes"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["disputes"]["Insert"]>;
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          entity_type: string | null;
          entity_id: string | null;
          metadata: Json;
          ip_address: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["audit_logs"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
      };
    };
    Functions: {
      update_wallet_balance: {
        Args: {
          p_user_id: string;
          p_amount: number;
          p_type: string;
          p_description: string;
          p_reference_id?: string;
          p_reference_type?: string;
        };
        Returns: Database["public"]["Tables"]["wallet_transactions"]["Row"];
      };
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Program = Database["public"]["Tables"]["programs"]["Row"];
export type ProgramParticipant = Database["public"]["Tables"]["program_participants"]["Row"];
export type Checkin = Database["public"]["Tables"]["checkins"]["Row"];
export type Default = Database["public"]["Tables"]["defaults"]["Row"];
export type WalletTransaction = Database["public"]["Tables"]["wallet_transactions"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type Dispute = Database["public"]["Tables"]["disputes"]["Row"];
export type SubscriptionPlan = Database["public"]["Tables"]["subscription_plans"]["Row"];
export type UserSubscription = Database["public"]["Tables"]["user_subscriptions"]["Row"];
