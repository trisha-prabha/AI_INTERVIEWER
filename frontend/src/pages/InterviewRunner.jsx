// frontend/src/pages/InterviewRunner.jsx
import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { getSessionById, submitAnswer, endSession } from '../features/sessions/sessionSlice';
import MonacoEditor from '@monaco-editor/react';
import { toast } from 'react-toastify';

const SUPPORTED_LANGUAGES = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'Python', value: 'python' },
  { label: 'Java', value: 'java' },
  { label: 'C++', value: 'cpp' },
  { label: 'C#', value: 'csharp' },
  { label: 'Go', value: 'go' },
  { label: 'Swift', value: 'swift' },
  { label: 'Kotlin', value: 'kotlin' },
  { label: 'R Language', value: 'r' },
  { label: 'SQL', value: 'sql' },
  { label: 'HTML', value: 'html' },
  { label: 'CSS', value: 'css' },
  { label: 'Solidity', value: 'solidity' },
  { label: 'Shell', value: 'shell' },
  { label: 'YAML', value: 'yaml' },
  { label: 'Markdown', value: 'markdown' },
  { label: 'Plain Text', value: 'plaintext' },
];

const ROLE_LANGUAGE_MAP = {
  "MERN Stack Developer": "javascript",
  "MEAN Stack Developer": "typescript",
  "Full Stack Python": "python",
  "Full Stack Java": "java",
  "Frontend Developer": "javascript",
  "Backend Developer": "javascript",
  "Data Scientist": "python",
  "Data Analyst": "python",
  "Machine Learning Engineer": "python",
  "DevOps Engineer": "shell",
  "Cloud Engineer (AWS/Azure/GCP)": "yaml",
  "Cybersecurity Engineer": "python",
  "Blockchain Developer": "solidity",
  "Mobile Developer (iOS/Android)": "swift",
  "Game Developer": "csharp",
  "QA Automation Engineer": "python",
  "UI/UX Designer": "css",
  "Product Manager": "markdown"
};

/** Best available MIME type for MediaRecorder in this browser. */
function pickAudioMimeType() {
  const types = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  if (typeof MediaRecorder === "undefined") return "";
  for (const t of types) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}

function InterviewRunner() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { activeSession, isLoading, message } = useSelector(state => state.sessions);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');


  // If submittedLocal[0] is true, we lock Question 0 immediately.
  const [submittedLocal, setSubmittedLocal] = useState({});

  const [drafts, setDrafts] = useState(() => {
    const saved = localStorage.getItem(`drafts_${sessionId}`);
    return saved ? JSON.parse(saved) : {};
  });

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const recordedMimeRef = useRef("audio/webm");
  const [audioPlaybackUrl, setAudioPlaybackUrl] = useState("");

  useEffect(() => {
    if (activeSession?.role) {
      const detectedLang =
        ROLE_LANGUAGE_MAP[activeSession.role] || "plaintext";

      setSelectedLanguage(detectedLang);
    }
  }, [activeSession?.role]);


  useEffect(() => {
    localStorage.setItem(`drafts_${sessionId}`, JSON.stringify(drafts));
  }, [drafts, sessionId]);

  useEffect(() => {
    dispatch(getSessionById(sessionId));
  }, [dispatch, sessionId]);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      const rec = mediaRecorderRef.current;
      if (rec && rec.state !== "inactive") {
        try {
          rec.stop();
        } catch (_) {
          /* ignore */
        }
      }
    };
  }, []);

  const currentQuestion = activeSession?.questions?.[currentQuestionIndex];


  // 1. Is it submitted in Redux? (Backend confirmed)
  const isReduxSubmitted = currentQuestion?.isSubmitted === true;

  // 2. Did I just click submit locally? (Optimistic update)
  const isLocallySubmitted = submittedLocal[currentQuestionIndex] === true;

  // 3. Lock if EITHER is true
  const isQuestionLocked = isReduxSubmitted || isLocallySubmitted;

  // 4. Show "Analyzing..." status if Locked AND not yet evaluated
  const isProcessing = isQuestionLocked && !currentQuestion?.isEvaluated;


  const handleNavigation = (index) => {
    if (index >= 0 && index < activeSession?.questions.length) {
      if (isRecording) stopRecording();
      setCurrentQuestionIndex(index);
      setRecordingTime(0);
    }
  };

  const updateDraftCode = (newCode) => {
    if (isQuestionLocked) return;
    setDrafts(prev => ({
      ...prev,
      [currentQuestionIndex]: { ...prev[currentQuestionIndex], code: newCode }
    }));
  };

  const startRecording = async () => {
    if (isQuestionLocked) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error("Recording is not supported in this browser.");
      return;
    }
    const questionIdx = currentQuestionIndex;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;
      const mimeType = pickAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recordedMimeRef.current = recorder.mimeType || mimeType || "audio/webm";
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const baseType = (recordedMimeRef.current || "audio/webm").split(";")[0].trim();
        const blob = new Blob(audioChunksRef.current, { type: baseType || "audio/webm" });
        setDrafts((prev) => ({
          ...prev,
          [questionIdx]: { ...prev[questionIdx], audioBlob: blob },
        }));
        audioChunksRef.current = [];
      };

      mediaRecorderRef.current.start(1000);
      setIsRecording(true);
      setRecordingTime(0);
      timerIntervalRef.current = setInterval(() => setRecordingTime((p) => p + 1), 1000);
    } catch (err) {
      console.error(err);
      toast.error(
        err?.name === "NotAllowedError"
          ? "Microphone permission denied."
          : "Could not start recording.",
      );
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const stopRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch (_) {
        /* ignore */
      }
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    setIsRecording(false);
  };

  const handleSubmitAnswer = async () => {
    if (isQuestionLocked) return;
    if (isRecording) stopRecording();

    const draft = drafts[currentQuestionIndex];
    const code = draft?.code || '';
    const transcript = draft?.transcript || "";
    const hasAudio =
      draft?.audioBlob instanceof Blob && draft.audioBlob.size > 0;

    if (!code.trim() && !transcript.trim() && !hasAudio) {
      toast.warning("Please provide a written answer, code, or voice recording.");
      return;
    }

    // ✅ 1. OPTIMISTIC UPDATE: Lock UI instantly
    setSubmittedLocal(prev => ({ ...prev, [currentQuestionIndex]: true }));

    dispatch(
      submitAnswer({
        sessionId,
        formData: {
          questionIndex: currentQuestionIndex,
          userSubmittedCode: code,
          userAnswerText: transcript,
          audioBlob: hasAudio ? draft.audioBlob : null,
        },
      }),
    )
      .unwrap()
      .catch((err) => {
        // If backend fails, UNLOCK so user can try again
        setSubmittedLocal(prev => ({ ...prev, [currentQuestionIndex]: false }));
        toast.error("Submission failed. Please try again.");
      });
  };

  const handleFinishInterview = () => {
    if (!window.confirm("Are you sure you want to finish?")) return;

    dispatch(endSession(sessionId))
      .unwrap()
      .then(() => {
        localStorage.removeItem(`drafts_${sessionId}`);
        navigate(`/review/${sessionId}`);
      })
      .catch(err => toast.error("Could not finish session. Ai is working on it."));
  };

  if (!activeSession) return <div className="text-center py-20 text-slate-400">Loading...</div>;

  const currentDraft = drafts[currentQuestionIndex] || {};

  useEffect(() => {
    const blob = currentDraft.audioBlob;
    if (!blob) {
      setAudioPlaybackUrl("");
      return;
    }
    const url = URL.createObjectURL(blob);
    setAudioPlaybackUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [currentQuestionIndex, currentDraft.audioBlob]);

  return (
    <div className="pb-32">
      <div className="glass panel p-6 sm:p-7 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-lg sm:text-xl font-black text-slate-100 truncate">
                {activeSession.role}
              </h1>
              <span className="badge">Technical Interview</span>
            </div>
            <div className="flex gap-2 mt-3">
              {activeSession?.questions?.map((q, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => handleNavigation(i)}
                  className={`w-3 h-3 rounded-full transition-all ${i === currentQuestionIndex
                      ? "bg-indigo-400 scale-125 ring-2 ring-indigo-300/30"
                      : q.isEvaluated
                        ? "bg-emerald-400"
                        : (q.isSubmitted || submittedLocal[i])
                          ? "bg-amber-400 animate-pulse"
                          : "bg-white/15"
                    }`}
                  aria-label={`Go to question ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <button
            onClick={handleFinishInterview}
            disabled={isLoading}
            className="btn-danger w-full sm:w-auto"
          >
            {isLoading ? "Finalizing..." : "Leave interview"}
          </button>
        </div>
      </div>

      <div className="glass-strong panel p-7 sm:p-10 mb-6">
        <span className="text-indigo-300 text-[10px] font-black uppercase tracking-widest">
          Question {currentQuestionIndex + 1}
        </span>
        <h2 className="text-xl sm:text-2xl mt-2 font-medium leading-relaxed text-slate-100">
          {currentQuestion?.questionText}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass panel p-6 sm:p-7 flex flex-col min-h-[360px]">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              AI Interviewer
            </h3>
            <span className="badge">Voice + Text</span>
          </div>

          <div className="mt-8 flex items-center justify-center">
            {!isRecording && !currentDraft.audioBlob ? (
              <button
                onClick={startRecording}
                disabled={isQuestionLocked}
                className="w-20 h-20 rounded-full bg-indigo-500/90 hover:bg-indigo-400 text-white shadow-2xl shadow-indigo-500/25 transition disabled:opacity-50 disabled:cursor-not-allowed"
                title="Start recording"
              >
                🎤
              </button>
            ) : isRecording ? (
              <div className="text-center">
                <button
                  type="button"
                  className="w-20 h-20 bg-rose-500/90 hover:bg-rose-400 rounded-full flex items-center justify-center text-white text-3xl animate-pulse shadow-2xl shadow-rose-500/20"
                  onClick={stopRecording}
                  title="Stop recording"
                >
                  ⏹
                </button>
                <p className="mt-4 font-mono text-rose-300 font-bold">
                  {recordingTime}s
                </p>
              </div>
            ) : (
              <div className="text-center w-full max-w-sm mx-auto px-2">
                <div className="text-emerald-300 font-bold text-lg mb-3">
                  Audio captured
                </div>
                {audioPlaybackUrl ? (
                  <audio
                    key={audioPlaybackUrl}
                    className="w-full h-9 rounded-lg opacity-90"
                    controls
                    src={audioPlaybackUrl}
                    preload="metadata"
                  >
                    Your browser does not support audio playback.
                  </audio>
                ) : null}
                {!isQuestionLocked && (
                  <button
                    type="button"
                    onClick={() =>
                      setDrafts((prev) => ({
                        ...prev,
                        [currentQuestionIndex]: {
                          ...prev[currentQuestionIndex],
                          audioBlob: null,
                        },
                      }))
                    }
                    className="mt-3 text-xs text-slate-300/80 underline hover:text-rose-200"
                  >
                    Delete & re-record
                  </button>
                )}
              </div>
            )}
          </div>

          <textarea
            className="field mt-7 resize-none min-h-[170px]"
            rows={6}
            placeholder="Write your answer here. This will be evaluated and shown in the final review."
            value={currentDraft.transcript || ""}
            onChange={(e) =>
              setDrafts((prev) => ({
                ...prev,
                [currentQuestionIndex]: {
                  ...prev[currentQuestionIndex],
                  transcript: e.target.value,
                },
              }))
            }
            disabled={isQuestionLocked}
          />
        </div>

        <div className="glass panel overflow-hidden h-[440px]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-white/5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              (You) Code editor
            </span>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              disabled={isQuestionLocked}
              className="select !py-2 !px-3 text-xs max-w-[210px]"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="h-[calc(440px-56px)]">
            <MonacoEditor
              height="100%"
              language={selectedLanguage}
              theme="vs-dark"
              value={currentDraft.code || ""}
              onChange={updateDraftCode}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                scrollBeyondLastLine: false,
                readOnly: isQuestionLocked,
                domReadOnly: isQuestionLocked,
              }}
            />
          </div>
        </div>
      </div>

      {currentQuestion?.isEvaluated && (
        <div className="mt-6 glass panel p-6 sm:p-7 border border-emerald-400/15 bg-emerald-500/5 animate-in fade-in slide-in-from-bottom-4">
          <h3 className="text-emerald-200 font-black mb-2 tracking-tight">
            AI Feedback
          </h3>
          <p className="text-emerald-100/80 text-sm leading-relaxed">
            {currentQuestion.aiFeedback}
          </p>
          <div className="mt-4 flex gap-4">
            <span className="badge border-emerald-400/20 bg-emerald-500/10">
              Score: <span className="ml-2 text-emerald-200">{currentQuestion.technicalScore}/100</span>
            </span>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pb-4">
          <div className="glass panel p-4 sm:p-5 flex justify-between items-center">
            <button
              onClick={() => handleNavigation(currentQuestionIndex - 1)}
              disabled={currentQuestionIndex === 0}
              className="btn-ghost px-4 py-2 text-xs sm:text-sm"
            >
              ← Previous
            </button>

            <div className="flex flex-col items-center">
              {isProcessing && message && (
                <div className="mb-2 text-xs font-mono text-indigo-200 bg-indigo-500/10 px-3 py-1 rounded-full animate-pulse border border-indigo-400/15">
                  {message}...
                </div>
              )}

              <button
                onClick={handleSubmitAnswer}
                disabled={isQuestionLocked}
                className={`px-8 py-3 rounded-2xl font-black text-white shadow-lg transition-all ${isProcessing
                    ? "bg-white/15 cursor-wait"
                    : currentQuestion?.isEvaluated
                      ? "bg-emerald-500/80"
                      : isQuestionLocked
                        ? "bg-white/15"
                        : "bg-indigo-500 hover:bg-indigo-400 active:scale-[0.99]"
                  }`}
              >
                {isProcessing
                  ? "Analyzing..."
                  : currentQuestion?.isEvaluated
                    ? "Answer submitted"
                    : isQuestionLocked
                      ? "Submitted"
                      : "Submit answer"}
              </button>
            </div>

            <button
              onClick={() => handleNavigation(currentQuestionIndex + 1)}
              disabled={currentQuestionIndex === activeSession.questions.length - 1}
              className="btn-ghost px-4 py-2 text-xs sm:text-sm"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InterviewRunner;