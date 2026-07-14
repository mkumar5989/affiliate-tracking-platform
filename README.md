# Affiliate Tracking Platform

A portfolio-ready affiliate attribution and conversion tracking backend built with Node.js, TypeScript, Express, PostgreSQL, Redis, RabbitMQ, and Docker.

## Features

- Advertiser, publisher, campaign, and offer management
- Click tracking
- Conversion tracking
- Attribution using click IDs
- Pixel and webhook conversion endpoints
- Redis caching
- RabbitMQ event publishing
- PostgreSQL persistence
- Basic fraud checks
- Real-time campaign metrics
- Docker Compose
- Swagger/OpenAPI
- GitHub Actions CI
- Structured logging
- Health checks

## Architecture

```text
Client / Publisher
       |
       v
Tracking API
  |        \
  |         \--> Redis cache
  |
  +--> PostgreSQL
  |
  +--> RabbitMQ events
          |
          +--> Analytics consumer
          +--> Fraud consumer
```

## Quick Start

```bash
cp .env.example .env
docker compose up --build
```

Open:

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs
- RabbitMQ UI: http://localhost:15672

RabbitMQ credentials:

```text
guest / guest
```

## Demo Flow

### Create advertiser

```bash
curl -X POST http://localhost:3000/api/advertisers \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo Advertiser"}'
```

### Create publisher

```bash
curl -X POST http://localhost:3000/api/publishers \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo Publisher"}'
```

### Create campaign

```bash
curl -X POST http://localhost:3000/api/campaigns \
  -H "Content-Type: application/json" \
  -d '{"name":"Summer Campaign","advertiserId":"<ID>","payout":25}'
```

### Track click

```bash
curl "http://localhost:3000/t/click?campaignId=<ID>&publisherId=<ID>&sub1=test"
```

### Track conversion

```bash
curl -X POST http://localhost:3000/t/conversion \
  -H "Content-Type: application/json" \
  -d '{"clickId":"<CLICK_ID>","revenue":100}'
```

## Notes

The fraud layer is intentionally lightweight for portfolio use. A real implementation would add device fingerprinting, IP reputation, bot detection, and anomaly scoring.

## License

MIT
