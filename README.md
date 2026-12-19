# LLM Sentinel AI

An LLM evaluation, security guardrails, and observability platform built with FastAPI, Groq, DeepEval, Langfuse, React, and TypeScript.

## Overview

LLM Sentinel AI provides a dashboard and backend API for interacting with a Large Language Model (LLM), applying basic security checks, evaluating generated responses, and monitoring requests.

### Key Features

- **LLM Integration:** Connects to Groq using the configurable `GROQ_MODEL`.
- **Security Guardrails:** Regex-based prompt-injection and toxicity checks.
- **LLM Evaluation:** Uses DeepEval metrics to assess answer relevancy, faithfulness, and hallucination.
- **Observability:** Uses Langfuse to capture LLM generation traces.
- **Dashboard:** React-based interface for chat, security status, evaluation results, and monitoring.
- **Evaluation Reports:** Saves evaluation results as JSON files.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| UI | Recharts, Framer Motion, Lucide React |
| Backend | Python, FastAPI, Pydantic |
| LLM Provider | Groq |
| Evaluation | DeepEval |
| Observability | Langfuse |
| API Server | Uvicorn |

## Project Structure

```text
LLM-Sentinel-AI/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── services/
│   │       ├── llm_service.py
│   │       ├── guardrail_service.py
│   │       ├── evaluation_service.py
│   │       └── observability_service.py
│   ├── reports/
│   │   ├── evaluation_report.json
│   │   ├── evaluation_report_baseline.json
│   │   └── negative_evaluation_report.json
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── README.md
├── datasets/
├── logs/
├── reports/
├── screenshots/
└── README.md
```

## Prerequisites

- Python 3.12 or a compatible Python version.
- Node.js and npm.
- A Groq API key.
- Optional: Langfuse account and API credentials for observability.

## Backend Setup

Open PowerShell in the project root:

```powershell
cd backend

python -m venv .venv
.\.venv\Scripts\Activate.ps1

python -m pip install -r requirements.txt
```

Create the environment file:

```powershell
Copy-Item .env.example .env
```

Add your own credentials to `backend/.env`. Never commit this file.

Start the backend:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL: `http://127.0.0.1:8000`

Interactive API documentation: `http://127.0.0.1:8000/docs`

## Frontend Setup

Open a second PowerShell terminal:

```powershell
cd frontend

npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

For a production build:

```powershell
npm run build
```

## Environment Variables

Configure these values in `backend/.env`:

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | Yes | Groq API key |
| `GROQ_MODEL` | No | Model identifier; defaults to `openai/gpt-oss-120b` |
| `LANGFUSE_PUBLIC_KEY` | No | Langfuse public key |
| `LANGFUSE_SECRET_KEY` | No | Langfuse secret key |

Langfuse tracing is optional. Keep all credentials private.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Basic project information |
| GET | `/api/health` | Backend health and provider status |
| GET | `/api/evaluation/latest` | Retrieve the latest saved evaluation report |
| POST | `/api/chat` | Send a chat request through the LLM and guardrails |

## Evaluation

DeepEval is used to assess generated responses with:

- Answer Relevancy
- Faithfulness
- Hallucination

Evaluation reports are saved under `backend/reports/`.

The repository includes a baseline report, a positive evaluation report, and a negative evaluation report. The negative test deliberately uses an incorrect factual answer to demonstrate hallucination detection.

Evaluation scores depend on the test case and LLM judge. They should not be interpreted as a guarantee of model safety or factual correctness.

## Security Notes and Limitations

- Prompt-injection and toxicity checks currently use regular-expression-based rules.
- These checks are a basic defensive layer, not a complete security solution.
- Regex checks can miss sophisticated attacks and may produce false positives.
- DeepEval evaluates selected test cases; broader testing is required for production confidence.
- The dashboard's illustrative request-activity chart uses demo data.
- Do not expose API keys in frontend code, screenshots, logs, or source control.
- This project is an evaluation and demonstration platform, not a production security certification.

## Verification

The following implementation checks have been performed during development:

- Backend health endpoint returned a healthy response.
- Normal chat request returned HTTP 200.
- A prompt-injection test was blocked by the guardrail with HTTP 400.
- DeepEval positive and negative evaluation cases were executed.
- Langfuse generation traces were observed in the Langfuse dashboard.
- Frontend TypeScript production build completed successfully.

## License

Add an appropriate license before distributing this project publicly.
