#!/usr/bin/env bash
# Reference Azure for Students Deployment Blueprint ($0 credit-card-free student stack)
# REVIEW CAREFULLY BEFORE RUNNING. Replace placeholders; never commit real secrets.
set -euo pipefail

RESOURCE_GROUP="${RESOURCE_GROUP:-kalasetu-demo-rg}"
LOCATION="${LOCATION:-centralindia}" # Or eastasia / southeastasia depending on B1ms quota
ACR_NAME="${ACR_NAME:-kalasetudemoacr}"
ENV_NAME="${ENV_NAME:-kalasetu-demo-env}"
PG_SERVER="${PG_SERVER:-kalasetu-demo-pg}"
PG_ADMIN="${PG_ADMIN:-kalasetuadmin}"
PG_PASSWORD="${PG_PASSWORD:?Export strong PG_PASSWORD before running}"
AUTH_SECRET="${AUTH_SECRET:?Export openssl rand -hex 32 AUTH_SECRET before running}"

echo "1. Creating Resource Group & Container Registry (Basic SKU ~\$5/mo covered by \$100 student credit)"
az group create --name "$RESOURCE_GROUP" --location "$LOCATION"
az acr create --resource-group "$RESOURCE_GROUP" --name "$ACR_NAME" --sku Basic --admin-enabled true

echo "2. Building & Pushing CPU-Only MacroAI Image (7.5 MB context, zero 3.7 GB datasets)"
az acr build --registry "$ACR_NAME" --image kalasetu-macroai:v1 \
  --file ../KalaSetu-MacroAI/Dockerfile.inference ../KalaSetu-MacroAI

echo "3. Building & Pushing Marketplace Next.js Image"
az acr build --registry "$ACR_NAME" --image kalasetu-web:v1 --file Dockerfile .

echo "4. Creating Azure PostgreSQL Flexible Server (Standard_B1ms 12-mo free eligible, NO HA)"
az postgres flexible-server create \
  --resource-group "$RESOURCE_GROUP" --name "$PG_SERVER" --location "$LOCATION" \
  --admin-user "$PG_ADMIN" --admin-password "$PG_PASSWORD" \
  --sku-name Standard_B1ms --tier Burstable --storage-size 32 --version 16 --yes
az postgres flexible-server db create --resource-group "$RESOURCE_GROUP" --server-name "$PG_SERVER" --database-name kalasetu_demo

echo "5. Creating Azure Container Apps Environment"
az containerapp env create --name "$ENV_NAME" --resource-group "$RESOURCE_GROUP" --location "$LOCATION"

ACR_PASS=$(az acr credential show --name "$ACR_NAME" --query "passwords[0].value" -o tsv)

echo "6. Deploying MacroAI CPU Inference Container (1 vCPU / 2 GiB RAM, scales 0..1)"
az containerapp create \
  --name kalasetu-macroai --resource-group "$RESOURCE_GROUP" --environment "$ENV_NAME" \
  --image "${ACR_NAME}.azurecr.io/kalasetu-macroai:v1" \
  --registry-server "${ACR_NAME}.azurecr.io" --registry-username "$ACR_NAME" --registry-password "$ACR_PASS" \
  --target-port 8008 --ingress internal --cpu 1.0 --memory 2.0Gi --min-replicas 0 --max-replicas 1 \
  --secrets adaption-key="${ADAPTION_API_KEY:-}" \
  --env-vars ADAPTION_API_KEY=secretref:adaption-key ADAPTION_ALLOW_PAID_OPERATIONS=false

DB_URL="postgresql://${PG_ADMIN}:${PG_PASSWORD}@${PG_SERVER}.postgres.database.azure.com:5432/kalasetu_demo?sslmode=require"

echo "7. Deploying Marketplace Container App (0.5 vCPU / 1 GiB RAM, HTTPS external ingress)"
az containerapp create \
  --name kalasetu-web --resource-group "$RESOURCE_GROUP" --environment "$ENV_NAME" \
  --image "${ACR_NAME}.azurecr.io/kalasetu-web:v1" \
  --registry-server "${ACR_NAME}.azurecr.io" --registry-username "$ACR_NAME" --registry-password "$ACR_PASS" \
  --target-port 3000 --ingress external --cpu 0.5 --memory 1.0Gi --min-replicas 0 --max-replicas 2 \
  --secrets db-url="$DB_URL" auth-secret="$AUTH_SECRET" \
  --env-vars \
    DATABASE_URL=secretref:db-url \
    AUTH_SECRET=secretref:auth-secret \
    KALASETU_AI_API_URL=http://kalasetu-macroai \
    PRODUCTION_STRICT_MODE=false \
    NEXT_PUBLIC_PRODUCTION_STRICT=false \
    STORAGE_DRIVER=DATABASE \
    NEXT_PUBLIC_SANDBOX_PAYMENTS=true
