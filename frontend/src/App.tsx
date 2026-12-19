


import { useEffect, useState } from "react";
import {
  ShieldCheck, Activity, BrainCircuit, Send,
  LockKeyhole, Zap, MessageSquare, Server,
  CheckCircle2, AlertTriangle, Cpu, RefreshCw
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, Tooltip, XAxis
} from "recharts";
import "./index.css";

const API = "http://127.0.0.1:8000";

const activity = [
  { time: "10:00", requests: 12 },
  { time: "11:00", requests: 19 },
  { time: "12:00", requests: 15 },
  { time: "13:00", requests: 27 },
  { time: "14:00", requests: 22 },
  { time: "15:00", requests: 34 },
  { time: "16:00", requests: 29 }
];

interface EvaluationMetric {
  score: number | null;
  passed: boolean;
  reason: string | null;
}

interface EvaluationReport {
  timestamp: string;
  question: string;
  answer: string;
  evaluator: string;
  metrics: Record<string, EvaluationMetric>;
  summary: {
    total_metrics: number;
    passed: number;
    failed: number;
  };
}

export default function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState({
    latency: 0, tokens: 0, blocked: 0, requests: 0
  });
  const [security, setSecurity] = useState("Waiting for request");

  const [evaluation, setEvaluation] = useState<EvaluationReport | null>(null);
  const [evaluationLoading, setEvaluationLoading] = useState(true);
  const [evaluationError, setEvaluationError] = useState("");

  async function loadEvaluation() {
    setEvaluationLoading(true);
    setEvaluationError("");

    try {
      const response = await fetch(`${API}/api/evaluation/latest`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Could not load evaluation report.");
      }

      const data: EvaluationReport = await response.json();
      setEvaluation(data);
    } catch (err) {
      setEvaluationError(
        err instanceof Error ? err.message : "Evaluation report unavailable."
      );
    } finally {
      setEvaluationLoading(false);
    }
  }

  useEffect(() => {
    void loadEvaluation();
  }, []);

  async function sendMessage() {
    if (!question.trim() || loading) return;

    setLoading(true);
    setError("");
    setAnswer("");
    setSecurity("Checking input...");

    try {
      const response = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question })
      });

      const data = await response.json();

      if (!response.ok) {
        setSecurity("Threat blocked");
        setMetrics(m => ({ ...m, blocked: m.blocked + 1 }));
        setError(data.detail?.security?.reason || "Request blocked or failed.");
        return;
      }

      setAnswer(data.answer);
      setSecurity("Request passed security checks");
      setMetrics(m => ({
        latency: data.latency_ms,
        tokens: data.tokens?.total || 0,
        blocked: m.blocked,
        requests: m.requests + 1
      }));
    } catch {
      setError("Cannot connect to backend. Check that FastAPI is running.");
      setSecurity("Backend unavailable");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><ShieldCheck /></div>
          <div><b>LLM SENTINEL</b><small>AI SECURITY PLATFORM</small></div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <div className="nav active"><Activity size={18}/> Overview</div>
        <div className="nav"><MessageSquare size={18}/> AI Playground</div>
        <div className="nav"><LockKeyhole size={18}/> Guardrails</div>
        <div className="nav"><BrainCircuit size={18}/> Evaluation</div>
        <div className="nav"><Server size={18}/> Observability</div>

        <div className="sidebar-bottom">
          <div className="status-dot"/>
          <span>Sentinel System Online</span>
          <small>v1.0.0</small>
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div><span className="muted">WORKSPACE / </span>Overview</div>
          <div className="online"><span className="status-dot"/> SYSTEM OPERATIONAL</div>
        </header>

        <div className="page">
          <div className="heading">
            <div>
              <div className="eyebrow">INTELLIGENCE & SECURITY</div>
              <h1>Security Overview</h1>
              <p>Monitor your LLM application, evaluate responses and detect threats.</p>
            </div>
            <div className="model-tag"><Cpu size={15}/> Groq · GPT OSS 120B</div>
          </div>

          <div className="stats">
            <Stat icon={<Activity/>} label="Successful requests" value={metrics.requests} detail="Current session"/>
            <Stat icon={<ShieldCheck/>} label="Threats blocked" value={metrics.blocked} detail="Input guardrail"/>
            <Stat icon={<Zap/>} label="Latest latency" value={`${metrics.latency} ms`} detail="Last successful request"/>
            <Stat icon={<BrainCircuit/>} label="Latest tokens" value={metrics.tokens} detail="Input + output"/>
          </div>

          <div className="dashboard-grid">
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div><h2>Request activity</h2><p>Illustrative activity trend</p></div>
                <span className="live-tag">DEMO DATA</span>
              </div>
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activity}>
                    <defs>
                      <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#27d7b0" stopOpacity={0.3}/>
                        <stop offset="100%" stopColor="#27d7b0" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" stroke="#718096" tickLine={false} axisLine={false}/>
                    <Tooltip contentStyle={{background:"#111d2b",border:"1px solid #26394c",borderRadius:10}}/>
                    <Area type="monotone" dataKey="requests" stroke="#27d7b0" fill="url(#fill)" strokeWidth={2}/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel security-panel">
              <div className="panel-heading">
                <div><h2>Security monitor</h2><p>Live API response status</p></div>
                <ShieldCheck color="#27d7b0"/>
              </div>
              <div className="security-state">
                <CheckCircle2 size={23}/>
                <div><b>{security}</b><small>Latest request status</small></div>
              </div>
              <div className="security-row"><span>Input inspection</span><b>Enabled</b></div>
              <div className="security-row"><span>Output inspection</span><b>Enabled</b></div>
              <div className="security-row"><span>Langfuse integration</span><b>Configured</b></div>
              <div className="security-note"><LockKeyhole size={16}/> Regex-based guardrails currently active.</div>
            </section>
          </div>

          <section className="panel" style={{ marginBottom: 22 }}>
            <div className="panel-heading">
              <div>
                <h2>LLM Evaluation Results</h2>
                <p>DeepEval quality assessment · Groq evaluator</p>
              </div>
              <button
                onClick={loadEvaluation}
                disabled={evaluationLoading}
                style={{ display: "flex", alignItems: "center", gap: 7 }}
              >
                <RefreshCw size={15}/>
                {evaluationLoading ? "Loading..." : "Refresh results"}
              </button>
            </div>

            {evaluationLoading && <p>Loading latest evaluation report...</p>}

            {!evaluationLoading && evaluationError && (
              <div className="error">
                <AlertTriangle size={17}/>
                {evaluationError}
              </div>
            )}

            {!evaluationLoading && evaluation && (
              <>
                <div className="stats" style={{ marginTop: 18 }}>
                  <Stat
                    icon={<BrainCircuit/>}
                    label="Metrics evaluated"
                    value={evaluation.summary.total_metrics}
                    detail="DeepEval metrics"
                  />
                  <Stat
                    icon={<CheckCircle2/>}
                    label="Metrics passed"
                    value={evaluation.summary.passed}
                    detail="Threshold: 0.5"
                  />
                  <Stat
                    icon={<AlertTriangle/>}
                    label="Metrics failed"
                    value={evaluation.summary.failed}
                    detail="Below threshold"
                  />
                </div>

                <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
                  {Object.entries(evaluation.metrics).map(([name, metric]) => (
                    <div
                      key={name}
                      style={{
                        padding: 15,
                        border: "1px solid #26394c",
                        borderRadius: 10,
                        background: "#111d2b"
                      }}
                    >
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        flexWrap: "wrap"
                      }}>
                        <b>{name}</b>
                        <span style={{
                          color: metric.passed ? "#27d7b0" : "#ff8585",
                          fontWeight: 700
                        }}>
                          {metric.passed ? "PASSED" : "FAILED"}
                        </span>
                      </div>

                      <div style={{ marginTop: 10, fontSize: 23, fontWeight: 700 }}>
                        {metric.score === null ? "N/A" : `${(metric.score * 100).toFixed(0)}%`}
                      </div>

                      <div style={{
                        height: 6,
                        background: "#26394c",
                        borderRadius: 8,
                        marginTop: 9,
                        overflow: "hidden"
                      }}>
                        <div style={{
                          height: "100%",
                          width: `${Math.max(0, Math.min(100, (metric.score ?? 0) * 100))}%`,
                          background: metric.passed ? "#27d7b0" : "#ff8585",
                          borderRadius: 8
                        }}/>
                      </div>

                      {metric.reason && (
                        <p style={{ marginTop: 10, color: "#aab8c8", fontSize: 13 }}>
                          {metric.reason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 18, color: "#aab8c8", fontSize: 13 }}>
                  <p><b>Evaluated question:</b> {evaluation.question}</p>
                  <p><b>Evaluator:</b> {evaluation.evaluator}</p>
                  <p><b>Report timestamp:</b> {new Date(evaluation.timestamp).toLocaleString()}</p>
                  <p style={{ marginTop: 8 }}>
                    Scores are from the latest saved test case, not an aggregate benchmark.
                  </p>
                </div>
              </>
            )}
          </section>

          <section className="panel playground">
            <div className="panel-heading">
              <div>
                <h2>AI Security Playground</h2>
                <p>Send a prompt through the protected LLM pipeline.</p>
              </div>
              <span className="live-tag">LIVE API</span>
            </div>

            <textarea
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask a question or test a prompt injection attempt..."
            />

            <div className="play-actions">
              <span>Requests are processed by your local FastAPI backend.</span>
              <button onClick={sendMessage} disabled={loading || !question.trim()}>
                <Send size={16}/> {loading ? "Processing..." : "Run security check"}
              </button>
            </div>

            {error && <div className="error"><AlertTriangle size={17}/>{error}</div>}
            {answer && (
              <div className="answer">
                <b><BrainCircuit size={17}/> Model response</b>
                <p>{answer}</p>
              </div>
            )}
          </section>

          <footer>LLM SENTINEL AI <span>·</span> Responsible AI. Secure Intelligence.</footer>
        </div>
      </section>
    </main>
  );
}

function Stat({ icon, label, value, detail }: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className="panel stat">
      <div className="stat-top"><span>{label}</span><i>{icon}</i></div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
