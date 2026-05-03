import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  createSession,
  getSessions,
  reset,
  deleteSession,
} from "../features/sessions/sessionSlice";
import { toast } from "react-toastify";
import SessionCard from "../components/SessionCard";

const ROLES = [
  "MERN Stack Developer",
  "MEAN Stack Developer",
  "Full Stack Python",
  "Full Stack Java",
  "Frontend Developer",
  "Backend Developer",
  "Data Scientist",
  "Data Analyst",
  "Machine Learning Engineer",
  "DevOps Engineer",
  "Cloud Engineer (AWS/Azure/GCP)",
  "Cybersecurity Engineer",
  "Blockchain Developer",
  "Mobile Developer (iOS/Android)",
  "Game Developer",
  "UI/UX Designer",
  "QA Automation Engineer",
  "Product Manager",
];
const LEVELS = ["Junior", "Mid-Level", "Senior"];
const TYPES = [
  { label: "Oral only", value: "oral-only" },
  { label: "Coding Mix", value: "coding-mix" },
];
const COUNTS = [5, 10, 15];

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { sessions, isLoading, isGenerating, isError, message } = useSelector(
    (state) => state.sessions,
  );
  const isProcessing = isGenerating;

  const [formData, setFormData] = useState({
    role: user.preferredRole || ROLES[0],
    level: LEVELS[0],
    interviewType: TYPES[1].value,
    count: COUNTS[0],
  });

  useEffect(() => {
    dispatch(getSessions());
  }, [dispatch]);

  useEffect(() => {
    if (isError && message) {
      toast.error(message);
      dispatch(reset());
    }
  }, [isError, message, dispatch]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(createSession(formData))
      .unwrap()
      .then((session) => {
        navigate(`/interview/${session._id}`);
      })
      .catch(() => {});
  };

  const viewSession = (session) => {
    if (session.status === "completed") {
      navigate(`/review/${session._id}`);
    } else if (session.status === "in-progress" || session.status === "pending") {
      navigate(`/interview/${session._id}`);
    } else {
      toast.info("Session not ready yet");
    }
  };

  const handleDelete = (e, sessionId) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this session?")) {
      dispatch(deleteSession(sessionId));
      toast.error("Session Deleted");
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10 pb-20 sm:pb-0 animate-in duration-700">
      <div className="glass panel overflow-hidden">
        <div className="p-7 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 badge">
                <span className="text-slate-200">Meet</span>
                <span className="text-indigo-300">TRIYA</span>
                <span className="text-slate-200">— your AI interview partner</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                Welcome,{" "}
                <span className="text-indigo-300">{user.name.split(" ")[0]}</span>
              </h1>
              <p className="text-slate-300/90 max-w-2xl">
                Practice real interview questions and get instant feedback. Pick a role, difficulty, and format to start.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <span className="badge">
                  Total sessions: <span className="ml-2 text-white">{sessions.length}</span>
                </span>
                <span className="badge">Technical interviews</span>
              </div>
            </div>

            <div className="w-full lg:w-[520px] glass-strong panel p-6 sm:p-7">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-200">
                  Pick your interview
                </h2>
                <span className="badge">Technical</span>
              </div>

              <form
                onSubmit={onSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end"
              >
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                    Role
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={onChange}
                    className="select"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                    Level
                  </label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={onChange}
                    className="select"
                  >
                    {LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                    Length
                  </label>
                  <select
                    name="count"
                    value={formData.count}
                    onChange={onChange}
                    className="select"
                  >
                    {COUNTS.map((count) => (
                      <option key={count} value={count}>
                        {count} Qs
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                    Type
                  </label>
                  <select
                    name="interviewType"
                    value={formData.interviewType}
                    onChange={onChange}
                    className="select"
                  >
                    {TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`w-full sm:col-span-2 ${isProcessing ? "btn-ghost" : "btn-primary"}`}
                >
                  {isProcessing ? (
                    <>
                      <span className="animate-spin h-4 w-4 border-2 border-white/70 border-t-transparent rounded-full" />
                      <span className="ml-2">Generating…</span>
                    </>
                  ) : (
                    "Start interview"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-slate-100">
            Your past interviews
          </h2>
          <span className="badge">History</span>
        </div>

        {isLoading && sessions.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin h-12 w-12 border-t-2 border-b-2 border-indigo-400 rounded-full" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="glass panel p-10 text-center">
            <p className="text-slate-300 font-bold">No sessions yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <SessionCard
                key={session._id}
                session={session}
                onClick={viewSession}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Dashboard;
