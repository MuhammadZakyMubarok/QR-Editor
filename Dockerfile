# Tahap 1: Build frontend React + TypeScript
FROM node:20-alpine AS fe-builder
WORKDIR /app/fe
COPY qr-editor-fe/package*.json ./
RUN npm ci
COPY qr-editor-fe/ ./
ENV VITE_API_BASE_URL=""
RUN npm run build

# Tahap 2: Backend FastAPI + font Serif tebal + static dist
FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    fonts-liberation \
    fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

COPY qr-editor-be/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY qr-editor-be/src/ ./src/
COPY qr-editor-be/api/ ./api/
COPY --from=fe-builder /app/fe/dist ./static_dist

EXPOSE 8000
CMD ["sh", "-c", "uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-8000}"]