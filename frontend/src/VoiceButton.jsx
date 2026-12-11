import { useEffect, useRef, useState } from "react";

const API = "http://localhost:8000";

export default function VoiceButton({ onText }) {
  const [status, setStatus] = useState("idle"); // idle, recording, working
  const [message, setMessage] = useState("");
  const recorder = useRef(null);
  const active = useRef(true);

  // if the question changes, release the microphone
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  async function start() {
    setMessage("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stopMic = () => stream.getTracks().forEach((t) => t.stop());
      if (!active.current) return stopMic();

      const chunks = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stopMic();
        if (active.current) send(new Blob(chunks, { type: rec.mimeType }));
      };
      rec.start();
      recorder.current = rec;
      setStatus("recording");
    } catch {
      setMessage("Could not use the microphone. Please allow it.");
    }
  }

  // sends the recording to Whisper and gets text back
  async function send(blob) {
    setStatus("working");
    try {
      const form = new FormData();
      form.append("file", blob, "answer.webm");
      const res = await fetch(API + "/transcribe", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      if (!active.current) return;
      if (data.text) onText(data.text);
      else setMessage("No speech heard. Try again.");
    } catch (e) {
      setMessage(e.message);
    }
    setStatus("idle");
  }

  return (
    <div>
      <button
        onClick={status === "recording" ? () => recorder.current.stop() : start}
        disabled={status === "working"}
      >
        {status === "recording" ? "Stop recording"
          : status === "working" ? "Converting..." : "Speak answer"}
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}