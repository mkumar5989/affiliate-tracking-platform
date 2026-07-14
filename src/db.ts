import { Pool } from "pg";
import { config } from "./config";

export const db = new Pool({ connectionString: config.databaseUrl });

export async function initDb() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS advertisers (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS publishers (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      advertiser_id UUID NOT NULL,
      payout NUMERIC(12,2) NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS clicks (
      id UUID PRIMARY KEY,
      campaign_id UUID NOT NULL,
      publisher_id UUID NOT NULL,
      sub1 TEXT,
      ip TEXT,
      user_agent TEXT,
      is_suspicious BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS conversions (
      id UUID PRIMARY KEY,
      click_id UUID NOT NULL,
      revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
      payout NUMERIC(12,2) NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'approved',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}
