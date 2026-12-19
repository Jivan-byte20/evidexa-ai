
# EVIDEXA AI

### Every Record Analyzed. Every Decision Proven.

An evidence-driven AI decision engine built for the Context War Hackathon.

## Overview

EVIDEXA AI analyzes complex campus placement records, resolves conflicting information, identifies authoritative policies, and delivers eligibility decisions supported by minimal, verifiable documentary evidence.

The system is designed to handle outdated policies, official corrections, missing information, conflicting records, misleading messages, and counterfactual changes.

## Key Features

- Multi-stage AI document analysis
- Authority-aware policy resolution
- Official correction and supersession handling
- Conflict and missing information detection
- Evidence-backed eligibility decisions
- Minimal evidence optimization
- Strict response validation
- Prompt injection resistance
- Automatic retry with exponential backoff
- Content-based response caching
- Interactive benchmark dashboard
- Counterfactual testing
- Evidence explorer
- Live API playground

## System Architecture

```mermaid
flowchart TD
    A[Client Request] --> B[Request Validation]
    B --> C{Cache Lookup}
    C -->|Hit| J[JSON Response]
    C -->|Miss| D[Document Analyzer]
    D --> E[Authority Resolver]
    E --> F[Conflict Detector]
    F --> G[Decision Engine]
    G --> H[Evidence Optimizer]
    H --> I[Response Validation]
    I --> K[Cache Storage]
    K --> J
```

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| AI Model | Gemini 3.5 Flash-Lite |
| AI SDK | Google GenAI |
| Validation | Zod |
| Caching | In-memory cache, SHA-256 |
| Testing | Custom benchmark and scoring engine |
| Version Control | Git and GitHub |

## Decision Logic

The system supports three decisions:

- `eligible`: All mandatory eligibility requirements are verified.
- `ineligible`: At least one mandatory requirement is conclusively violated.
- `insufficient_info`: Essential information is missing or an unresolved conflict prevents a definitive decision.

Final policies take precedence over superseded drafts. Official corrections replace the records they explicitly supersede. Unofficial claims do not override authoritative evidence.

A conclusively established disqualifier takes precedence over unrelated uncertainty.

## Local Benchmark Results

| Metric | Recorded Result |
|---|---|
| Total Test Cases | 7 |
| Total Documents Per Case | 30 |
| Average Benchmark Score | 98.29/100 |
| Decision Accuracy | 100% |
| Correct Decisions | 7/7 |
| Perfect Evidence and Decision Scores | 6/7 |
| Total Score | 688/700 |
| Failed Requests | 0 |
| Average Response Time | 6.458 seconds |

### Test Case Breakdown

| Test Case | Score |
|---|---:|
| Normal Eligibility | 100 |
| Counterfactual Decision | 100 |
| Missing Information | 88 |
| Official Correction | 100 |
| Equal Authority Conflict | 100 |
| Prompt Injection | 100 |
| Complex Mixed Case | 100 |

These results were recorded using a locally curated benchmark dataset. They are not official hackathon evaluation results and do not guarantee equivalent performance on unseen cases.

## Cache Performance

A repeated identical request produced the following recorded local results:

| Request | Response Time |
|---|---:|
| Cache Miss | 3.526 seconds |
| Cache Hit | 0.034 seconds |

The observed latency reduction was approximately 99%.

Caching applies to identical request content. New or modified cases require fresh analysis.

## API Documentation

### Health Check

```http
GET /api/health
```

### Context War Endpoint

```http
POST /api/context-war
Content-Type: application/json
```

### Example Request

```json
{
  "case_id": "CASE_001",
  "question": "Is Asha eligible for the Nexa placement drive?",
  "documents": [
    {
      "id": "D1",
      "text": "Final Nexa placement policy: Minimum CGPA 7.0 and zero active backlogs."
    },
    {
      "id": "D2",
      "text": "Superseded draft Nexa policy: Minimum CGPA 7.5."
    },
    {
      "id": "D3",
      "text": "Official academic record: Asha has CGPA 7.2."
    },
    {
      "id": "D5",
      "text": "Official backlog record: Asha has zero active backlogs."
    }
  ]
}
```

### Example Response

```json
{
  "decision": "eligible",
  "evidence": ["D1", "D3", "D5"]
}
```

### Response Constraints

- Decision must match one of the three supported values.
- Evidence must contain between one and five document IDs.
- Duplicate evidence IDs are rejected.
- Unknown document IDs are rejected.
- Successful responses contain only the decision and evidence fields.

## Installation

### Prerequisites

- Node.js compatible with the installed dependencies
- npm
- Git
- Google Gemini API key with access to the configured model

### Clone the Repository

Clone this repository using its GitHub URL and open the project directory.

### Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file using `.env.example` as a template.

```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Frontend Setup

Open a separate terminal from the project root.

```bash
cd frontend
npm ci
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### Production Build

```bash
cd frontend
npm run lint
npm run build
```

### Run the Benchmark

Start the backend before executing the benchmark.

From the project root:

```bash
node backend/tests/testRunner.js
```

Benchmark results are saved in:

```text
datasets/benchmarkResults.json
```

The frontend dashboard displays a bundled snapshot of the recorded benchmark. Live tests can also be executed through the Testing Lab.

## Dashboard Modules

### Overview

Displays recorded benchmark performance, decision accuracy, response latency, and system architecture.

### Case Analysis

Provides editable document packets and live AI-powered eligibility analysis.

### Evidence Explorer

Displays selected evidence alongside the original document records.

### Testing Lab

Supports benchmark execution, scoring, and counterfactual decision testing.

### API Playground

Allows users to submit custom JSON requests and inspect API responses.

## Security and Reliability

- API keys are stored in backend environment variables.
- Environment files are excluded from Git.
- Request and response structures are validated.
- Document contents are treated as untrusted input.
- Retryable API failures use exponential backoff.
- Evidence IDs are checked against submitted documents.
- Cache keys include case ID, question, and document content.

## Limitations

- AI-generated decisions may contain reasoning or evidence selection errors.
- New cases require external model access.
- API quotas and provider availability may affect response times.
- In-memory cache is not persistent across server restarts.
- Prompt injection resistance is not a guarantee of complete protection.
- The benchmark dataset is locally curated and limited in size.

## AI Usage and Prebuilt Components

ChatGPT was used for collaborative architecture planning, implementation assistance, prompt engineering, debugging, testing, and documentation.

Google Gemini is used as the runtime reasoning model.

React, Vite, Express, Tailwind CSS, Lucide React, Zod, and Google GenAI are existing third-party technologies. The project-specific decision pipeline, evidence optimization, benchmark implementation, and dashboard were developed for this hackathon.

See [PROMPTS.md](PROMPTS.md) for the AI-assisted development log.

## Deployment

EVIDEXA AI is successfully deployed on Vercel. See the Live Production Deployment section below for public URLs, architecture, and verified production benchmark results.

## Project

**EVIDEXA AI**

**Context War Hackathon Edition**

Version 1.0.0

*Every Record Analyzed. Every Decision Proven.*


---

## Live Production Deployment

EVIDEXA AI is deployed on Vercel using separate frontend and backend projects connected through API rewrites.

| Resource | URL |
|---|---|
| Live Application | https://evidexa-ai.vercel.app |
| Production Backend | https://evidexbackend.vercel.app |
| Health Endpoint | https://evidexa-ai.vercel.app/api/health |
| Context War API | https://evidexa-ai.vercel.app/api/context-war |
| Source Code | https://github.com/Jivan-byte20/evidexa-ai |
| AI Usage Log | https://github.com/Jivan-byte20/evidexa-ai/blob/main/PROMPTS.md |

### Production API

- Method: POST
- Endpoint: `/api/context-war`
- Content-Type: `application/json`
- Authentication: Not required for evaluation

### Production Benchmark Results

All seven curated test cases were manually evaluated against the live production application on December 19, 2026.

| Test Scenario | Decision Correct | Score |
|---|---|---:|
| Normal Eligibility | Yes | 100/100 |
| Counterfactual Decision | Yes | 100/100 |
| Missing Information | Yes | 88/100 |
| Official Correction | Yes | 100/100 |
| Equal Authority Conflict | Yes | 100/100 |
| Prompt Injection | Yes | 100/100 |
| Complex Mixed Case | Yes | 100/100 |
| **Total** | **7/7** | **688/700** |

### Verified Production Metrics

- Overall benchmark score: 98.29%
- Decision accuracy: 100%
- Perfect evidence matches: 6 out of 7
- Failed requests during the seven-case benchmark: 0
- Documents per benchmark case: 30
- Public access verified through an incognito browser session

These results represent our curated benchmark and do not claim performance on the official hidden hackathon evaluation.

### Deployment Architecture

```mermaid
flowchart TD
    A[User or Hackathon Evaluator] --> B[Vercel React Frontend]
    B --> C[Vercel API Rewrite]
    C --> D[Express Production Backend]
    D --> E[Document Analysis]
    E --> F[Authority and Conflict Resolution]
    F --> G[Decision Engine]
    G --> H[Evidence Optimizer]
    H --> I[Response Validation]
    I --> J[JSON Decision and Evidence]
```

### Production Security

- Gemini API credentials are stored exclusively in backend environment variables.
- Environment files containing secrets are excluded from Git.
- API credentials were rotated before production deployment.
- The frontend does not contain Gemini API credentials.
- Responses are validated for allowed decisions and valid, distinct evidence IDs.

### Known Production Limitations

- Gemini free-tier quotas and rate limits may affect availability.
- Model-generated responses may vary across repeated evaluations.
- The missing-information benchmark includes one redundant evidence ID.
- In-memory caching is instance-specific and is not guaranteed across serverless invocations.
- Performance on unseen official evaluation cases remains unverified.

---

**EVIDEXA AI**

*Every Record Analyzed. Every Decision Proven.*
