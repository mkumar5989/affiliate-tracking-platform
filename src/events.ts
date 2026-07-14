import amqp, { Channel } from "amqplib";
import { config } from "./config";

let channel: Channel;

export async function initEvents() {
  const connection = await amqp.connect(config.rabbitmqUrl);
  channel = await connection.createChannel();
  await channel.assertExchange("affiliate.events", "topic", { durable: true });
}

export function publishEvent(routingKey: string, payload: unknown) {
  if (!channel) return;
  channel.publish(
    "affiliate.events",
    routingKey,
    Buffer.from(JSON.stringify(payload)),
    { persistent: true, contentType: "application/json" }
  );
}
