import { Router } from "express";
import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "../db";
import { cache } from "../cache";
import { publishEvent } from "../events";
import { isSuspiciousClick } from "../services/fraud";

export const trackingRouter = Router();

trackingRouter.get("/click", async (req, res) => {
  const schema = z.object({
    campaignId: z.string().uuid(),
    publisherId: z.string().uuid(),
    sub1: z.string().optional()
  });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const clickId = randomUUID();
  const suspicious = isSuspiciousClick({
    ip: req.ip,
    userAgent: req.get("user-agent"),
    sub1: parsed.data.sub1
  });

  await db.query(
    `INSERT INTO clicks(id,campaign_id,publisher_id,sub1,ip,user_agent,is_suspicious)
     VALUES($1,$2,$3,$4,$5,$6,$7)`,
    [
      clickId,
      parsed.data.campaignId,
      parsed.data.publisherId,
      parsed.data.sub1 ?? null,
      req.ip,
      req.get("user-agent") ?? null,
      suspicious
    ]
  );

  await cache.set(`click:${clickId}`, JSON.stringify({
    campaignId: parsed.data.campaignId,
    publisherId: parsed.data.publisherId
  }), { EX: 86400 });

  publishEvent("click.created", {
    clickId,
    campaignId: parsed.data.campaignId,
    publisherId: parsed.data.publisherId,
    suspicious,
    occurredAt: new Date().toISOString()
  });

  res.status(201).json({ clickId, suspicious });
});

trackingRouter.post("/conversion", async (req, res) => {
  const schema = z.object({
    clickId: z.string().uuid(),
    revenue: z.number().nonnegative()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const click = await db.query(
    `SELECT cl.*, c.payout
     FROM clicks cl
     JOIN campaigns c ON c.id = cl.campaign_id
     WHERE cl.id=$1`,
    [parsed.data.clickId]
  );
  if (!click.rowCount) return res.status(404).json({ error: "Click not found" });

  const conversionId = randomUUID();
  const payout = Number(click.rows[0].payout);
  const status = click.rows[0].is_suspicious ? "review" : "approved";

  const result = await db.query(
    `INSERT INTO conversions(id,click_id,revenue,payout,status)
     VALUES($1,$2,$3,$4,$5) RETURNING *`,
    [conversionId, parsed.data.clickId, parsed.data.revenue, payout, status]
  );

  publishEvent("conversion.created", {
    conversionId,
    clickId: parsed.data.clickId,
    revenue: parsed.data.revenue,
    payout,
    status,
    occurredAt: new Date().toISOString()
  });

  res.status(201).json(result.rows[0]);
});
