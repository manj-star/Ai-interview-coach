import { useEffect, useState } from "react";
import VoiceButton from "./VoiceButton";

const API = "http://localhost:8000";

export default function App() {
  const [role, setRole] = useState("Java Developer");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [resumeStatus, setResumeStatus] = useState("");

  async function loadHistory() {
    try {
      const res = await fetch(API + "/history");
      if (res.ok) setHistory(await res.json());
    } catch {
      setError("Could not load history. Is the backend running?");
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  // sends a request and returns the reply, or null if it fails
  async function send(path, options) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API + path, { method: "POST", ...options });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      return data;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  function post(path, body) {
    return send(path, {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  async function uploadResume(e) {
    const file = e.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    setResumeStatus("");
    const data = await send("/resume", { body: form });
    if (data) setResumeStatus(data.message);
  }

  async function getQuestion() {
    const data = await post("/question", { role });
    if (data) {
      setQuestion(data.question);
      setAnswer("");
      setResult(null);
    }
  }

  async function checkAnswer() {
    const data = await post("/evaluate", { role, question, answer });
    if (data) {
      setResult(data);
      loadHistory();
    }
  }

  return (
    <main style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1>AI Interview Coach</h1>

      <p>
        Resume (PDF):{" "}
        <input type="file" accept=".pdf" onChange={uploadResume}
          style={{ display: "inline", width: "auto" }} />
        {" "}{resumeStatus}
      </p>

      <input value={role} onChange={(e) => setRole(e.target.value)} />
      <button onClick={getQuestion} disabled={loading}>Get question</button>

      {question && (
        <>
          <h3>{question}</h3>
          <VoiceButton
            key={question}
            onText={(t) => setAnswer((a) => (a + " " + t).trim())}
          />
          <textarea
            rows="6"
            style={{ width: "100%" }}
            placeholder="Type or speak your answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <button onClick={checkAnswer} disabled={loading || !answer.trim()}>
            Check my answer
          </button>
        </>
      )}

      {loading && <p>Please wait...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <>
          <h3>Score: {result.score}/10</h3>
          <p>{result.feedback}</p>
          <p><b>Better answer:</b> {result.better_answer}</p>
        </>
      )}

      {history.length > 0 && (
        <>
          <h2>Past attempts</h2>
          {history.map((item) => (
            <p key={item.id}>
              <b>{item.score}/10</b> {item.question}
            </p>
          ))}
        </>
      )}
    </main>
  );
}