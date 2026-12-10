import { useEffect, useRef, useState } from "react";

const Recognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

export default function VoiceButton({ onText }) {
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const ref = useRef(null);

  useEffect(() => () => ref.current?.abort(), []);

  if (!Recognition) return <p>Voice is not supported. Please use Chrome.</p>;

  function start() {
    const rec = new Recognition();
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        onText(e.results[i][0].transcript);
      }
    };
    rec.onerror = (e) => setMessage("Voice error: " + e.error);
    rec.onend = () => setListening(false);
    rec.start();
    ref.current = rec;
    setMessage("");
    setListening(true);
  }

  return (
    <div>
      <button onClick={listening ? () => ref.current.stop() : start}>
        {listening ? "Stop speaking" : "Speak answer"}
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}