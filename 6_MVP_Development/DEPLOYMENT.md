# SwasthyaMitra AI — Deployment Guide

## Deployment Targets

1. **Local Development**: Docker Compose (all services)
2. **Staging**: Azure Container Apps + managed services
3. **Production**: Azure Container Apps + CDN + monitoring

---

## Part 1: Local Deployment (Docker Compose)

### Prerequisites
- Docker Desktop installed
- 8GB RAM available
- Ports 3000, 8000, 5432, 6379 available

### Step 1: Build & Run

```bash
# From project root
docker compose up -d

# Verify all services running
docker compose ps

# View logs
docker compose logs -f backend
```

### Step 2: Access Services

```
Frontend:  http://localhost:3000
API Docs:  http://localhost:8000/docs
Database:  localhost:5432 (user: swasthya_user, password: dev_password_change_me)
Redis:     localhost:6379
```

### Step 3: Teardown

```bash
docker compose down -v  # -v removes volumes
```

---

## Part 2: Azure Deployment (Staging)

### Prerequisites

```bash
# Install Azure CLI
# Windows: winget install Microsoft.AzureCLI
# macOS: brew install azure-cli
# Linux: curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

az --version  # v2.50+

# Login to Azure
az login

# Set subscription
az account set --subscription "your-subscription-id"
```

### Step 2.1: Create Resource Group

```bash
# Variables
RESOURCE_GROUP="swasthya-rg"
LOCATION="eastus"  # or closest region

# Create RG
az group create \
  --name $RESOURCE_GROUP \
  --location $LOCATION

# Verify
az group show --name $RESOURCE_GROUP
```

### Step 2.2: Create Container Registry (ACR)

```bash
# Variables
ACR_NAME="swasthyaregistry"  # Must be globally unique, lowercase

# Create ACR
az acr create \
  --resource-group $RESOURCE_GROUP \
  --name $ACR_NAME \
  --sku Basic

# Login to ACR
az acr login --name $ACR_NAME

# Get login credentials
az acr credential show --name $ACR_NAME

# Output will show:
# "username": "swasthyaregistry"
# "password": "your_password_here"
# Save these for CI/CD
```

### Step 2.3: Create PostgreSQL Database

```bash
# Variables
DB_SERVER="swasthya-db-server"
DB_ADMIN="sqladmin"
DB_PASSWORD="YourSecurePassword123!"  # Min 12 chars, uppercase, lowercase, number, special char
DB_NAME="swasthya_db"

# Create Database Server
az postgres flexible-server create \
  --resource-group $RESOURCE_GROUP \
  --name $DB_SERVER \
  --location $LOCATION \
  --admin-user $DB_ADMIN \
  --admin-password $DB_PASSWORD \
  --sku-name Standard_B1ms \
  --tier Burstable \
  --storage-size 32 \
  --version 15 \
  --public-access Enabled

# Create database
az postgres flexible-server db create \
  --server-name $DB_SERVER \
  --resource-group $RESOURCE_GROUP \
  --database-name $DB_NAME

# Configure firewall to allow all Azure services
az postgres flexible-server firewall-rule create \
  --server-name $DB_SERVER \
  --resource-group $RESOURCE_GROUP \
  --name AllowAllAzureIps \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0

# Get connection string
az postgres flexible-server show-connection-string \
  --server-name $DB_SERVER \
  --database-name $DB_NAME
```

### Step 2.4: Create Redis Cache

```bash
# Variables
REDIS_NAME="swasthya-redis"

# Create Azure Cache for Redis
az redis create \
  --resource-group $RESOURCE_GROUP \
  --name $REDIS_NAME \
  --location $LOCATION \
  --sku Basic \
  --vm-size c0

# Get connection string
az redis show --name $REDIS_NAME --resource-group $RESOURCE_GROUP

# Get primary key
az redis list-keys \
  --name $REDIS_NAME \
  --resource-group $RESOURCE_GROUP
```

### Step 2.5: Create Azure Container Apps Environment

```bash
# Variables
CONTAINER_ENV="swasthya-env"

# Create environment
az containerapp env create \
  --name $CONTAINER_ENV \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION

# Get environment ID for later
CONTAINER_ENV_ID=$(az containerapp env show \
  --name $CONTAINER_ENV \
  --resource-group $RESOURCE_GROUP \
  --query id -o tsv)
```

### Step 2.6: Build & Push Docker Images to ACR

```bash
# Build backend image
docker build -t $ACR_NAME.azurecr.io/swasthya-backend:latest ./backend
docker push $ACR_NAME.azurecr.io/swasthya-backend:latest

# Build frontend image
docker build -t $ACR_NAME.azurecr.io/swasthya-frontend:latest ./frontend
docker push $ACR_NAME.azurecr.io/swasthya-frontend:latest

# Verify images
az acr repository list --name $ACR_NAME
```

### Step 2.7: Create Container App (Backend)

```bash
# Variables
BACKEND_APP="swasthya-backend"
ACR_USERNAME="swasthyaregistry"
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query passwords[0].value -o tsv)

# Get database connection string
DB_HOST="$DB_SERVER.postgres.database.azure.com"
DATABASE_URL="postgresql://$DB_ADMIN:$DB_PASSWORD@$DB_HOST:5432/$DB_NAME"

# Get Redis connection string
REDIS_URL=$(az redis show-connection-string \
  --name $REDIS_NAME \
  --resource-group $RESOURCE_GROUP)

# Create backend container app
az containerapp create \
  --name $BACKEND_APP \
  --resource-group $RESOURCE_GROUP \
  --environment $CONTAINER_ENV \
  --image $ACR_NAME.azurecr.io/swasthya-backend:latest \
  --target-port 8000 \
  --ingress 'external' \
  --registry-server $ACR_NAME.azurecr.io \
  --registry-username $ACR_USERNAME \
  --registry-password $ACR_PASSWORD \
  --env-vars \
    DATABASE_URL="$DATABASE_URL" \
    REDIS_URL="$REDIS_URL" \
    ENVIRONMENT="staging" \
    AZURE_OPENAI_KEY="$AZURE_OPENAI_KEY" \
    AZURE_SPEECH_KEY="$AZURE_SPEECH_KEY" \
  --cpu 0.5 \
  --memory 1Gi \
  --min-replicas 1 \
  --max-replicas 3

# Get backend URL
BACKEND_URL=$(az containerapp show \
  --name $BACKEND_APP \
  --resource-group $RESOURCE_GROUP \
  --query properties.configuration.ingress.fqdn -o tsv)

echo "Backend URL: https://$BACKEND_URL"
```

### Step 2.8: Create Container App (Frontend)

```bash
# Variables
FRONTEND_APP="swasthya-frontend"

# Create frontend container app
az containerapp create \
  --name $FRONTEND_APP \
  --resource-group $RESOURCE_GROUP \
  --environment $CONTAINER_ENV \
  --image $ACR_NAME.azurecr.io/swasthya-frontend:latest \
  --target-port 3000 \
  --ingress 'external' \
  --registry-server $ACR_NAME.azurecr.io \
  --registry-username $ACR_USERNAME \
  --registry-password $ACR_PASSWORD \
  --env-vars \
    REACT_APP_API_URL="https://$BACKEND_URL" \
    REACT_APP_ENVIRONMENT="staging" \
  --cpu 0.5 \
  --memory 1Gi \
  --min-replicas 1 \
  --max-replicas 3

# Get frontend URL
FRONTEND_URL=$(az containerapp show \
  --name $FRONTEND_APP \
  --resource-group $RESOURCE_GROUP \
  --query properties.configuration.ingress.fqdn -o tsv)

echo "Frontend URL: https://$FRONTEND_URL"
```

### Step 2.9: Run Database Migrations

```bash
# SSH into backend container and run migrations
az containerapp exec \
  --name $BACKEND_APP \
  --resource-group $RESOURCE_GROUP \
  -- alembic upgrade head

# Seed initial data
az containerapp exec \
  --name $BACKEND_APP \
  --resource-group $RESOURCE_GROUP \
  -- python -c "from app.database.seeds import seed_health_kb; seed_health_kb()"
```

### Step 2.10: Verify Deployment

```bash
# Check container app status
az containerapp show \
  --name $BACKEND_APP \
  --resource-group $RESOURCE_GROUP

# Check logs
az containerapp logs show \
  --name $BACKEND_APP \
  --resource-group $RESOURCE_GROUP

# Test API
curl https://$BACKEND_URL/api/v1/health

# Expected response:
# {"status": "healthy", "version": "0.1.0"}
```

---

## Part 3: Production Deployment (Infrastructure as Code)

### Step 3.1: Create Bicep Template

**deployment/bicep/main.bicep**:
```bicep
param location string = resourceGroup().location
param environment string = 'prod'
param appName string = 'swasthya'

// Container Registry
resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: '${appName}registry${uniqueString(resourceGroup().id)}'
  location: location
  sku: {
    name: 'Premium'
  }
  properties: {
    publicNetworkAccess: 'Enabled'
    adminUserEnabled: true
  }
}

// PostgreSQL Database
resource postgresServer 'Microsoft.DBforPostgreSQL/flexibleServers@2023-03-01-preview' = {
  name: '${appName}-db-${environment}'
  location: location
  sku: {
    name: 'Standard_B2s'
    tier: 'Burstable'
  }
  properties: {
    administratorLogin: 'sqladmin'
    administratorLoginPassword: '@SecurePassword123!'
    version: '15'
    storage: {
      storageSizeGB: 128
    }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
    network: {
      delegatedSubnetResourceId: subnet.id
    }
    highAvailability: {
      mode: 'ZoneRedundant'
    }
  }
}

// Redis Cache
resource redis 'Microsoft.Cache/redis@2023-08-01' = {
  name: '${appName}-redis-${environment}'
  location: location
  properties: {
    sku: {
      name: 'Standard'
      family: 'C'
      capacity: 1
    }
  }
}

// Container Apps Environment
resource containerEnv 'Microsoft.App/managedEnvironments@2023-05-01' = {
  name: '${appName}-env-${environment}'
  location: location
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logWorkspace.properties.customerId
      }
    }
  }
}

// Backend Container App
resource backendApp 'Microsoft.App/containerApps@2023-05-01' = {
  name: '${appName}-backend-${environment}'
  location: location
  properties: {
    managedEnvironmentId: containerEnv.id
    configuration: {
      activeRevisionsMode: 'multiple'
      ingress: {
        external: true
        targetPort: 8000
        traffic: [
          {
            latestRevision: true
            weight: 100
          }
        ]
      }
      registries: [
        {
          server: acr.properties.loginServer
          username: acr.listCredentials().username
          passwordSecretRef: 'acr-password'
        }
      ]
      secrets: [
        {
          name: 'acr-password'
          value: acr.listCredentials().passwords[0].value
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'backend'
          image: '${acr.properties.loginServer}/swasthya-backend:latest'
          resources: {
            cpu: '1'
            memory: '2Gi'
          }
          env: [
            { name: 'ENVIRONMENT', value: environment }
            { name: 'DATABASE_URL', secretRef: 'database-url' }
            { name: 'REDIS_URL', secretRef: 'redis-url' }
          ]
        }
      ]
      scale: {
        minReplicas: 2
        maxReplicas: 10
        rules: [
          {
            name: 'cpu-scaling'
            custom: {
              query: 'cpu'
              metadata: [
                {
                  metricName: 'rps'
                  metricAggregationTimeInterval: 'PT1M'
                  threshold: '1000'
              }
            ]
          }
        ]
      }
    }
  }
}

// Application Insights
resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: '${appName}-insights-${environment}'
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
    RetentionInDays: 30
  }
}

// Outputs
output backendUrl string = 'https://${backendApp.properties.configuration.ingress.fqdn}'
output acrLoginServer string = acr.properties.loginServer
```

### Step 3.2: Deploy using Bicep

```bash
# Variables
DEPLOYMENT_NAME="swasthya-prod-$(date +%s)"
PARAMETERS_FILE="deployment/bicep/parameters.json"

# Deploy
az deployment group create \
  --name $DEPLOYMENT_NAME \
  --resource-group $RESOURCE_GROUP \
  --template-file deployment/bicep/main.bicep \
  --parameters $PARAMETERS_FILE

# Get deployment outputs
az deployment group show \
  --name $DEPLOYMENT_NAME \
  --resource-group $RESOURCE_GROUP \
  --query properties.outputs
```

---

## Part 4: Continuous Deployment (CI/CD)

### GitHub Actions Workflow

**.github/workflows/deploy.yml**:
```yaml
name: Deploy to Azure

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  REGISTRY: swasthyaregistry.azurecr.io
  IMAGE_NAME_BACKEND: swasthya-backend
  IMAGE_NAME_FRONTEND: swasthya-frontend

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements-dev.txt
      
      - name: Run pytest
        run: |
          cd backend
          pytest tests/ --cov=app
      
      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Run frontend tests
        run: |
          cd frontend
          npm install
          npm test -- --coverage

  build-and-push:
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Login to ACR
        uses: docker/login-action@v2
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ secrets.ACR_USERNAME }}
          password: ${{ secrets.ACR_PASSWORD }}
      
      - name: Build and push backend
        uses: docker/build-push-action@v4
        with:
          context: ./backend
          push: true
          tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_BACKEND }}:latest
      
      - name: Build and push frontend
        uses: docker/build-push-action@v4
        with:
          context: ./frontend
          push: true
          tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_FRONTEND }}:latest

  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    
    steps:
      - name: Login to Azure
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
      
      - name: Deploy Container Apps
        run: |
          az containerapp update \
            --name swasthya-backend \
            --resource-group ${{ secrets.AZURE_RESOURCE_GROUP }} \
            --image ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_BACKEND }}:latest
          
          az containerapp update \
            --name swasthya-frontend \
            --resource-group ${{ secrets.AZURE_RESOURCE_GROUP }} \
            --image ${{ env.REGISTRY }}/${{ env.IMAGE_NAME_FRONTEND }}:latest
      
      - name: Run health check
        run: |
          sleep 30
          curl -f https://${{ secrets.BACKEND_URL }}/api/v1/health || exit 1
```

---

## Part 5: Monitoring & Logging

### Application Insights Setup

```bash
# Create alerts
az monitor metrics alert create \
  --name "High Error Rate" \
  --resource-group $RESOURCE_GROUP \
  --scopes $(az resource show --name swasthya-backend --resource-group $RESOURCE_GROUP --query id) \
  --condition "avg ErrorCount > 10 when evaluated over 5m" \
  --description "Alert when error rate exceeds threshold" \
  --action-group-id $(az monitor action-group show --name default --resource-group $RESOURCE_GROUP --query id)
```

### View Logs

```bash
# Backend logs
az container logs --name swasthya-backend --resource-group $RESOURCE_GROUP

# Application Insights KQL query
az monitor app-insights query \
  --app swasthya-insights-prod \
  --analytics-query "requests | where resultCode >= 500 | summarize count() by bin(timestamp, 5m)"
```

---

## Part 6: Cost Optimization

| Resource | SKU | Est. Monthly Cost |
|----------|-----|-----------------|
| Container Apps | 0.5-1 vCPU | $10-20 |
| PostgreSQL | Standard_B1ms | $40-60 |
| Redis | Basic C0 | $15-20 |
| App Insights | 1GB/day | $15-20 |
| **Total** | | **~$80-120** |

### Cost Reduction Tips
- Use auto-scaling to right-size resources
- Enable reserved instances for long-term deployments
- Monitor App Insights usage (query costs)
- Archive old logs to blob storage

---

## Part 7: Troubleshooting

| Issue | Solution |
|-------|----------|
| Container won't start | Check logs: `az containerapp logs show` |
| DB connection failed | Verify firewall rules allow Container Apps |
| OOM errors | Increase memory: `--cpu 1 --memory 2Gi` |
| High latency | Enable Redis caching, scale up |
| 401 Unauthorized | Check API keys in secrets |

---

## Checklist for Production

- [ ] SSL/TLS certificates configured
- [ ] Database backups enabled (7+ days)
- [ ] Monitoring alerts set up
- [ ] Disaster recovery plan documented
- [ ] Load testing completed (500+ concurrent users)
- [ ] Security audit done
- [ ] Performance benchmarks baseline set
- [ ] Team trained on runbooks
