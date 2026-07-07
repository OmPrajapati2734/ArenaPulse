# ArenaPulse: GenAI Smart Stadium Operations & Fan Portal

**FIFA World Cup 2026™ Smart Stadium Operations & Fan Portal Solution**

ArenaPulse is a state-of-the-art Web Application designed to optimize stadium operations, incident dispatch workflows, wayfinding navigation, and fan experience during the FIFA World Cup 2026. The solution is built with a sleek glassmorphic theme and integrates Google Gemini GenAI models to support decision-making and multilingual assistance.

---

## 🏗️ System Workflow & Architecture

```mermaid
graph TD
    subgraph Fan Portal
        A[Fan Chatbot / Concierge] -->|Queries| B[Google Gemini AI / Heuristics]
        C[Wayfinding Map & POI Directory] -->|Directions / Contact Details| D[Visual Map View]
        E[Fan Incident Reporting] -->|Submit Spill/Medical/Lost Child| F[GenAI Dispatch Engine]
    end

    subgraph Operations Hub
        F -->|Categorize & Recommend Actions| G[Incident Dispatch Desk]
        H[Live Stadium KPIs & Heatmap] -->|Live Metrics Monitoring| I[Advisory Summary Report]
        B -->|Multilingual Response| A
    end

    subgraph GCP Production Environment
        J[Dockerfile Multi-Stage] -->|Build and Serve| K[Google Cloud Run]
        L[Google Cloud Build] -->|CI/CD Pipeline| K
        M[Static Assets Compile] -->|Low Latency CDN| N[Google Cloud Storage]
    end
```

---

## 🌟 Key Features

1. **📣 Fan Portal**:
   - **AI Multilingual Concierge**: Dynamic AI-assisted search supporting multiple languages (English, Spanish, French, Portuguese, Arabic) to help fans find amenities, transport, and guidelines.
   - **Interactive Stadium Directory**: High-contrast clickable Points of Interest (POIs) such as first-aid bases, guest services, lost & found, and the **Missing Persons Desk (Block 112)**.
   - **Fan Incident Dispatcher**: Immediate safety reporting form with GenAI classification, severity assessment, and automated broadcast instructions.
   - **Live Match Ticker**: Real-time minute-by-minute soccer match ticker with active indicators.

2. **⚙️ Operations Hub**:
   - **Incident Dispatch Desk**: Streamlined logs for stadium staff. GenAI parses unstructured text inputs to generate action checklists and radio broadcast scripts.
   - **Live Capacity Tracker**: Real-time attendance KPIs, power grid optimizer, and zone-based crowd density heatmaps.
   - **AI Adviser**: One-click summary briefs and sustainability recommendations for command supervisors.

3. **🔒 Security & API Integration**:
   - Encrypted API storage in `.env` matching standard secure developer workflows.
   - Proactive exclusion rules in `.gitignore` to prevent API key exposure in shared version control repositories.

---

## 🚀 How to Run Locally

### 1. Prerequisites
- Node.js (v18 or newer)
- npm package manager

### 2. Setup
Clone the repository, then install dependencies:
```bash
npm install
```

### 3. Setup Gemini API Key
Create a `.env` file in the root directory:
```env
VITE_GEMINI_API_KEY=your_google_gemini_api_key
```
*(If no key is configured, the application runs on its integrated smart client-side heuristics engine, ensuring 100% interactive demo functionality)*

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

### 5. Compiling for Production
To build static assets:
```bash
npm run build
```

---

## ☁️ Google Cloud Platform (GCP) Deployment

### Option A: Google Cloud Run (Recommended Containerized)
1. Build and push image using Google Cloud Build:
   ```bash
   gcloud builds submit --config=cloudbuild.yaml
   ```
2. The image will build via the multi-stage [Dockerfile](file:///d:/WORK/SmartStadiums/Dockerfile) and automatically deploy to Cloud Run.

### Option B: Google Cloud Storage (Static Website Hosting)
1. Build static assets: `npm run build`
2. Create bucket: `gcloud storage buckets create gs://stadium-arenapulse --location=us-central1`
3. Upload `dist/*`: `gcloud storage cp -r dist/* gs://stadium-arenapulse`
4. Set permission: `gcloud storage buckets add-iam-policy-binding gs://stadium-arenapulse --member=allUsers --role=roles/storage.objectViewer`
5. Configure index: `gcloud storage buckets update gs://stadium-arenapulse --web-main-page-suffix=index.html`
