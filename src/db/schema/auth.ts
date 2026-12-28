import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { userRoleEnum } from "./enums";

/**
 * 1. profiles — Core user accounts (Phone default + Email optional + Password).
 * Compatible with any standard PostgreSQL host (Neon, Supabase, self-hosted).
 */
export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fullName: text("full_name").notNull(),
    /** Normalized Bangladesh phone number (+8801XXXXXXXXX) — default login identifier */
    phone: text("phone"),
    /** Normalized lowercase email — optional login identifier */
    email: text("email"),
    passwordHash: text("password_hash").notNull(),
    mustChangePassword: boolean("must_change_password").notNull().default(true),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("profiles_phone_unique_idx").on(table.phone),
    uniqueIndex("profiles_email_unique_idx").on(table.email),
  ],
);

/**
 * 2. sessions — Server-side authenticated sessions (HttpOnly cookie stores raw token; DB stores hash).
 */
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_unique_idx").on(table.tokenHash),
    index("sessions_profile_id_idx").on(table.profileId),
  ],
);

/**
 * 3. coaching_centers — Multi-tenant root entity.
 */
export const coachingCenters = pgTable(
  "coaching_centers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    address: text("address"),
    phone: text("phone"),
    ownerProfileId: uuid("owner_profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "restrict" }),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("coaching_centers_slug_unique_idx").on(table.slug),
    index("coaching_centers_owner_idx").on(table.ownerProfileId),
  ],
);

/**
 * 4. center_members — Binds a user profile to a coaching center with a specific role.
 */
export const centerMembers = pgTable(
  "center_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    centerId: uuid("center_id")
      .notNull()
      .references(() => coachingCenters.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    role: userRoleEnum("role").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("center_members_center_profile_role_unique_idx").on(
      table.centerId,
      table.profileId,
      table.role,
    ),
    index("center_members_center_role_idx").on(table.centerId, table.role),
    index("center_members_profile_idx").on(table.profileId),
  ],
);

/**
 * 5. center_invites — Single-use B2B invite codes issued by the platform owner.
 * Each code can create at most ONE coaching center (enforced atomically in SQL).
 */
export const centerInvites = pgTable(
  "center_invites",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull(),
    note: text("note"),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    usedAt: timestamp("used_at", { withTimezone: true }),
    usedByCenterId: uuid("used_by_center_id").references(
      () => coachingCenters.id,
      { onDelete: "set null" },
    ),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("center_invites_code_unique_idx").on(table.code),
    index("center_invites_used_at_idx").on(table.usedAt),
  ],
);

/**
 * 6. rate_limits — Serverless-safe persistent rate-limit counters shared across all Vercel instances.
 */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull(),
    resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("rate_limits_reset_at_idx").on(table.resetAt)],
);
