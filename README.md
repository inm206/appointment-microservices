# Appointment Booking Microservices

Two cooperating Flask microservices for a dental appointment system, each
designed **API-first** with an OpenAPI (Swagger 2.0) contract, JSON Schema
request validation, and its own Dockerfile.

- **Doctor Service** (port 5001) — dentist directory: list dentists, fetch a
  dentist by id. Contract in [`doctor.yaml`](doctor.yaml).
- **Timeslot Service** (port 5000) — appointment slots: browse available
  timeslots, book and cancel appointments; calls the Doctor Service for
  dentist data and serves a small chat-style booking UI from
  `timeslotService/service/static/`. Contract in [`timeslot.yaml`](timeslot.yaml).

Each service embeds Swagger UI, so the live API docs are browsable at
`/static/swagger-ui/index.html` once running.

## Architecture notes

- Handlers are generated per-resource under `service/v1/api/`; incoming
  payloads are validated against JSON Schemas (`schemas.py`, `validators.py`)
  derived from the OpenAPI specs.
- CORS is enabled so the static UI can call both services.

## Run locally

```bash
# Timeslot service (port 5000)
cd timeslotService && pip install -r requirements.txt
python service/__init__.py

# Doctor service (port 5001)
cd doctorService && pip install -r requirements.txt
python service/__init__.py
```

## Run with Docker

Both images build from the repo root:

```bash
docker build -t timeslot-service .
docker build -t doctor-service -f doctorService/Dockerfile .
docker run -p 5000:5000 timeslot-service
docker run -p 5001:5001 doctor-service
```

## Background

Built for UNSW COMP9322 Software Service Design & Engineering (2019).
Written in 2019 against Python 3/Flask of that era.
