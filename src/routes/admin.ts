import { Router } from "express";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "../db";

export const adminRouter = Router();

adminRouter.post("/advertisers", async (req, res) => {
  const schema = z.object({ name: z.string().min(2) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const id = randomUUID();
  const result = await db.query(
    "INSERT INTO advertisers(id,name) VALUES($1,$2) RETURNING *",
    [id, parsed.data.name]
  );
  res.status(201).json(result.rows[0]);
});

adminRouter.post("/publishers", async (req, res) => {
  const schema = z.object({ name: z.string().min(2) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const id = randomUUID();
  const result = await db.query(
    "INSERT INTO publishers(id,name) VALUES($1,$2) RETURNING *",
    [id, parsed.data.name]
  );
  res.status(201).json(result.rows[0]);
});

adminRouter.post("/campaigns", async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    advertiserId: z.string().uuid(),
    payout: z.number().nonnegative()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const id = randomUUID();
  const result = await db.query(
    `INSERT INTO campaigns(id,name,advertiser_id,payout)
     VALUES($1,$2,$3,$4) RETURNING *`,
    [id, parsed.data.name, parsed.data.advertiserId, parsed.data.payout]
  );
  res.status(201).json(result.rows[0]);
});

adminRouter.get("/campaigns/:id/metrics", async (req, res) => {
  const campaignId = req.params.id;
  const clicks = await db.query(
    "SELECT COUNT(*)::int AS count FROM clicks WHERE campaign_id=$1",
    [campaignId]
  );
  const conversions = await db.query(
    `SELECT COUNT(*)::int AS count,
            COALESCE(SUM(revenue),0) AS revenue,
            COALESCE(SUM(payout),0) AS payout
     FROM conversions c
     JOIN clicks cl ON cl.id = c.click_id
     WHERE cl.campaign_id=$1`,
    [campaignId]
  );

  const clickCount = clicks.rows[0].count;
  const conversionCount = conversions.rows[0].count;

  res.json({
    campaignId,
    clicks: clickCount,
    conversions: conversionCount,
    conversionRate: clickCount ? conversionCount / clickCount : 0,
    revenue: Number(conversions.rows[0].revenue),
    payout: Number(conversions.rows[0].payout)
  });
});
