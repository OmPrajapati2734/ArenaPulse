# FIFA 2026 ArenaPulse: GCP Deployment Guide

This document outlines the step-by-step instructions to run, build, and deploy the ArenaPulse Smart Stadium Operations & Fan Portal onto Google Cloud Platform (GCP).

## Local Development & Verification

### Prerequisite
Make sure you have Node.js (v18 or newer) installed.

### 1. Installation
Install all dependencies:
```bash
npm install
```

### 2. Configure Gemini API Key (Optional)
Create a `.env` file in the root directory and add your Google Gemini API Key:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
*Note: If no API key is specified, the application automatically triggers the smart client-side heuristics fallback engine. All AI features (Fan Chatbot, Incident Classifier, Advisory Generator) will remain fully interactive.*

### 3. Run Locally
Start the development server:
```bash
npm run dev
```

### 4. Build Production Bundle
To compile the static production assets:
```bash
npm run build
```
This outputs compiled, optimized assets to the `dist/` directory.

---

## Deployment Option 1: Google Cloud Run (Recommended Containerized)

This uses the included `Dockerfile` and `nginx.conf` to run ArenaPulse in a fully managed serverless environment.

### 1. Enable Required GCP APIs
In your GCP console, run:
```bash
gcloud services enable artifactregistry.googleapis.com run.googleapis.com cloudbuild.googleapis.com
```

### 2. Create Artifact Registry Repository
Create a repository named `worldcup-stadium-ops` in your desired region:
```bash
gcloud artifacts repositories create worldcup-stadium-ops \
    --repository-format=docker \
    --location=us-central1 \
    --description="FIFA 2026 ArenaPulse Docker images"
```

### 3. Deploy Using Cloud Build
Run Google Cloud Build from the project root:
```bash
gcloud builds submit --config=cloudbuild.yaml --substitutions=_AR_LOCATION="us-central1",_AR_REPOSITORY="worldcup-stadium-ops",_GCP_REGION="us-central1"
```
Once completed, the build logs will output the deployed live Cloud Run URL.

---

## Deployment Option 2: Google Cloud Storage (Static Website Hosting)

Since ArenaPulse is a single-page React app with no backend dependencies, you can host it cost-efficiently on Google Cloud Storage.

### 1. Build the App Locally
```bash
npm run build
```

### 2. Create a GCS Bucket
Create a storage bucket (replace `my-worldcup-stadium-ops-bucket` with a unique bucket name):
```bash
gcloud storage buckets create gs://my-worldcup-stadium-ops-bucket --location=us-central1
```

### 3. Upload Assets
Upload all files in the `dist` directory to your bucket:
```bash
gcloud storage cp -r dist/* gs://my-worldcup-stadium-ops-bucket
```

### 4. Make Bucket Publicly Accessible
Configure permissions so anyone can read the website files:
```bash
gcloud storage buckets add-iam-policy-binding gs://my-worldcup-stadium-ops-bucket \
    --member=allUsers \
    --role=roles/storage.objectViewer
```

### 5. Set Website Index and Error Pages
```bash
gcloud storage buckets update gs://my-worldcup-stadium-ops-bucket \
    --web-main-page-suffix=index.html \
    --web-error-page=index.html
```
Access your site at: `https://storage.googleapis.com/my-worldcup-stadium-ops-bucket/index.html`
