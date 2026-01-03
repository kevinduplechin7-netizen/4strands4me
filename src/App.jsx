import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Mic,
  PenTool,
  Zap,
  AlertTriangle,
  Globe,
  Users,
  BarChart3,
  RefreshCw,
  ChevronRight
} from 'lucide-react';

// Small animation helpers (kept from your original vibe)
const GlobalStyles = () => (
  <style>{`
    .fade-in { animation: fadeIn 500ms ease-out both; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px);} to { opacity: 1; transform: translateY(0);} }
  `}</style>
);

// Strand Card (same layout, updated copy only)
const StrandCard = ({ title, icon: Icon, percentage, color, definition, condition, activities }) => {
  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 border-t-4 ${color} hover:shadow-xl transition duration-300 fade-in flex flex-col`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${color.replace('border-', 'bg-').replace('-500', '-100')} text-gray-700`}>
            <Icon size={24} />
          </div>
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
        </div>
        <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">{percentage}</span>
      </div>

      <p className="text-gray-600 mb-4 text-sm flex-grow">{definition}</p>

      <div className="mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Crucial Condition</p>
        <p className="text-sm font-semibold text-gray-800">{condition}</p>
      </div>

      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Starter Activities</p>
        <ul className="space-y-1">
          {activities.map((activity, index) => (
            <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
              <ChevronRight size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
              <span>{activity}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

// --------------------
// Learner Audit Quiz
// --------------------

const profileQuestions = [
  {
    id: "p_time",
    kind: "profile",
    text: "How much time do you usually have per study session?",
    options: [
      { text: "Micro (under fifteen minutes)", value: "micro" },
      { text: "Short (fifteen to forty-five minutes)", value: "short" },
      { text: "Extended (over forty-five minutes)", value: "extended" },
    ],
  },
  {
    id: "p_helper",
    kind: "profile",
    text: "Do you have a helper (tutor, partner, coach) for speaking or feedback?",
    options: [
      { text: "No, I’m solo", value: "solo" },
      { text: "Sometimes (feedback later)", value: "async" },
      { text: "Yes, live sessions", value: "live" },
    ],
  },
  {
    id: "p_goal",
    kind: "profile",
    text: "What is your main goal right now?",
    options: [
      { text: "Vocabulary growth (read/listen more easily)", value: "vocab" },
      { text: "Fluency (speed and smoothness)", value: "fluency" },
      { text: "Accuracy (fewer recurring mistakes)", value: "accuracy" },
      { text: "Survival basics (travel / daily needs)", value: "survival" },
    ],
  },
  {
    id: "p_motivation",
    kind: "profile",
    text: "How’s your energy and motivation this week?",
    options: [
      { text: "Low (high risk of skipping)", value: "low" },
      { text: "Medium", value: "medium" },
      { text: "High (I can handle boring drills)", value: "high" },
    ],
  },
  {
    id: "p_bottleneck",
    kind: "profile",
    text: "What feels like your biggest bottleneck?",
    options: [
      { text: "I read but can’t speak", value: "read_no_speak" },
      { text: "I speak, but I’m slow/hesitant", value: "slow_speaking" },
      { text: "I read very slowly and get tired", value: "slow_reading" },
      { text: "I can’t follow native audio", value: "native_audio" },
      { text: "I keep making the same grammar mistakes", value: "fossilization" },
      { text: "I’m bored / it feels like a chore", value: "bored" },
      { text: "I study a lot but don’t improve", value: "study_trap" },
    ],
  },
];

const strandQuestions = {
  MFI: [
    { id:"mfi_coverage", strand:"MFI", kind:"strand", text:"When you read or listen, how often do unknown words stop understanding?", options:[
      {text:"Often (I’m constantly stuck)", score:0},{text:"Sometimes (it’s choppy)", score:1},{text:"Rarely (mostly smooth)", score:3}
    ]},
    { id:"mfi_easy_volume", strand:"MFI", kind:"strand", text:"Do you do large amounts of easy, enjoyable reading/listening (not analysis)?", options:[
      {text:"Almost never", score:0},{text:"Sometimes", score:1},{text:"Frequently", score:3}
    ]},
    { id:"mfi_interest", strand:"MFI", kind:"strand", text:"Is your input actually compelling (stories, topics you would choose)?", options:[
      {text:"No (mostly forced)", score:0},{text:"Somewhat", score:1},{text:"Yes (I want to keep going)", score:3}
    ]},
    { id:"mfi_support", strand:"MFI", kind:"strand", text:"Do you adjust difficulty (graded material, audio + text) when needed?", options:[
      {text:"No, I brute-force hard content", score:0},{text:"Sometimes", score:1},{text:"Yes, intentionally", score:3}
    ]},
    { id:"mfi_flow", strand:"MFI", kind:"strand", text:"Do you often keep reading/listening without stopping every minute?", options:[
      {text:"Almost never", score:0},{text:"Sometimes", score:1},{text:"Often", score:3}
    ]},
    { id:"mfi_narrow", strand:"MFI", kind:"strand", text:"Do you stay on one topic/series long enough to get repetition (narrow input)?", options:[
      {text:"No", score:0},{text:"Occasionally", score:1},{text:"Yes, regularly", score:3}
    ]},
    { id:"mfi_guessing", strand:"MFI", kind:"strand", text:"Can you often guess unknown words from context without stopping?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"mfi_consistency", strand:"MFI", kind:"strand", text:"Is meaning-focused input a steady part of your week?", options:[
      {text:"Rare", score:0},{text:"Some weeks, yes", score:1},{text:"Consistent", score:3}
    ]},
  ],
  MFO: [
    { id:"mfo_message", strand:"MFO", kind:"strand", text:"Do you speak or write to communicate real meaning (not just drills)?", options:[
      {text:"No, mostly drills", score:0},{text:"Sometimes", score:1},{text:"Yes, often", score:3}
    ]},
    { id:"mfo_push", strand:"MFO", kind:"strand", text:"Do tasks push you slightly beyond comfort (explaining, persuading, narrating)?", options:[
      {text:"Rarely", score:0},{text:"Sometimes", score:1},{text:"Often", score:3}
    ]},
    { id:"mfo_frequency", strand:"MFO", kind:"strand", text:"How often do you produce language each week?", options:[
      {text:"Almost never", score:0},{text:"A couple times", score:1},{text:"Many times", score:3}
    ]},
    { id:"mfo_gap_notice", strand:"MFO", kind:"strand", text:"When you try to speak/write, do you notice gaps you want to fix?", options:[
      {text:"Not really", score:0},{text:"Sometimes", score:1},{text:"Yes, often", score:3}
    ]},
    { id:"mfo_solo_adapt", strand:"MFO", kind:"strand", text:"If you’re solo, do you do a substitute (recorded talk, ten-minute writing, self-talk)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes, consistently", score:3}
    ]},
    { id:"mfo_feedback", strand:"MFO", kind:"strand", text:"Do you ever get feedback (helper, recording review, corrections)?", options:[
      {text:"Almost never", score:0},{text:"Sometimes", score:1},{text:"Often", score:3}
    ]},
    { id:"mfo_turntaking", strand:"MFO", kind:"strand", text:"Do you practice interaction (questions, follow-ups, repairing misunderstandings)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"mfo_prepared", strand:"MFO", kind:"strand", text:"Do you prepare a short talk, then deliver it (live or recorded)?", options:[
      {text:"No", score:0},{text:"Occasionally", score:1},{text:"Yes, regularly", score:3}
    ]},
  ],
  LFL: [
    { id:"lfl_vocab", strand:"LFL", kind:"strand", text:"Do you do deliberate vocabulary study (word cards, focused review)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"lfl_pron", strand:"LFL", kind:"strand", text:"Do you ever focus on sounds/pronunciation or spelling deliberately?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"lfl_grammar_targeted", strand:"LFL", kind:"strand", text:"Is grammar study targeted to a real problem you noticed (not random chapters)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"lfl_overstudy", strand:"LFL", kind:"strand", text:"Does study crowd out actual reading/listening/speaking?", options:[
      {text:"Yes, study is most of what I do", score:0},{text:"Sometimes", score:1},{text:"No, study is a minority", score:3}
    ]},
    { id:"lfl_intensive", strand:"LFL", kind:"strand", text:"Do you ever do short intensive work carefully (one paragraph, one pattern)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"lfl_troubleshoot", strand:"LFL", kind:"strand", text:"Do you use study as a troubleshooter (not your whole diet)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"lfl_script", strand:"LFL", kind:"strand", text:"If writing is hard, do you ever do delayed copying or dictation-style practice?", options:[
      {text:"No", score:0},{text:"Once in a while", score:1},{text:"Yes", score:3}
    ]},
    { id:"lfl_cap", strand:"LFL", kind:"strand", text:"Roughly: is deliberate study about a quarter of your time (or less)?", options:[
      {text:"No, it’s most of my time", score:0},{text:"Not sure", score:1},{text:"Yes, roughly", score:3}
    ]},
  ],
  FD: [
    { id:"fd_easy", strand:"FD", kind:"strand", text:"Do you practice with very easy material (so you can go fast without stopping)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"fd_pressure", strand:"FD", kind:"strand", text:"Do you add pressure (timer, speed targets) to get faster?", options:[
      {text:"No", score:0},{text:"A little", score:1},{text:"Yes", score:3}
    ]},
    { id:"fd_repeat", strand:"FD", kind:"strand", text:"Do you repeat the same easy content to increase speed?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"fd_speaking_speed", strand:"FD", kind:"strand", text:"Do you do timed speaking (retell, compressed talk, repeated retelling)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"fd_reading_speed", strand:"FD", kind:"strand", text:"Do you ever measure reading speed on easy text and try to improve it?", options:[
      {text:"No", score:0},{text:"Once in a while", score:1},{text:"Yes", score:3}
    ]},
    { id:"fd_listening_speed", strand:"FD", kind:"strand", text:"Do you replay the same audio until it feels effortless?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
    { id:"fd_known_language", strand:"FD", kind:"strand", text:"When you do speed practice, is it mostly language you already know (no new words)?", options:[
      {text:"No, speed on hard material", score:0},{text:"Mixed", score:1},{text:"Yes, deliberately easy", score:3}
    ]},
    { id:"fd_routine", strand:"FD", kind:"strand", text:"Is fluency training a regular part of your week (not only when you feel stuck)?", options:[
      {text:"No", score:0},{text:"Sometimes", score:1},{text:"Yes", score:3}
    ]},
  ],
};

const pickFirstN = (arr, n) => arr.slice(0, n);

const buildQuestions = (mode) => {
  const perStrand = mode === "quick" ? 3 : mode === "standard" ? 5 : 8;
  return [
    ...profileQuestions,
    ...pickFirstN(strandQuestions.MFI, perStrand),
    ...pickFirstN(strandQuestions.MFO, perStrand),
    ...pickFirstN(strandQuestions.LFL, perStrand),
    ...pickFirstN(strandQuestions.FD, perStrand),
  ];
};

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

const QuizSection = () => {
  const [mode, setMode] = useState(null); // quick | standard | deep
  const [quizState, setQuizState] = useState("menu"); // menu | playing | results
  const [currentQIndex, setCurrentQIndex] = useState(0);

  const [profile, setProfile] = useState({
    time: null,
    helper: null,
    goal: null,
    motivation: null,
    bottleneck: null,
  });

  const [scores, setScores] = useState({ MFI: 0, MFO: 0, LFL: 0, FD: 0 });
  const [questions, setQuestions] = useState([]);

  const startQuiz = (selectedMode) => {
    setMode(selectedMode);
    setQuestions(buildQuestions(selectedMode));
    setScores({ MFI: 0, MFO: 0, LFL: 0, FD: 0 });
    setProfile({ time: null, helper: null, goal: null, motivation: null, bottleneck: null });
    setCurrentQIndex(0);
    setQuizState("playing");
  };

  const handleAnswer = (option, q) => {
    if (q.kind === "profile") {
      const key =
        q.id === "p_time" ? "time" :
        q.id === "p_helper" ? "helper" :
        q.id === "p_goal" ? "goal" :
        q.id === "p_motivation" ? "motivation" :
        "bottleneck";
      setProfile((prev) => ({ ...prev, [key]: option.value }));
    } else {
      // FIXED BUG: spread prev properly
      setScores((prev) => ({
        ...prev,
        [q.strand]: prev[q.strand] + option.score,
      }));
    }

    if (currentQIndex + 1 < questions.length) setCurrentQIndex((prev) => prev + 1);
    else setQuizState("results");
  };

  const resetQuiz = () => {
    setQuizState("menu");
    setMode(null);
  };

  const maxForStrand = (strand) => {
    const count = questions.filter((q) => q.kind === "strand" && q.strand === strand).length;
    return Math.max(1, count) * 3;
  };

  const getPercentage = (strand) =>
    Math.round((scores[strand] / maxForStrand(strand)) * 100);

  const percentages = useMemo(() => ({
    MFI: quizState === "results" ? getPercentage("MFI") : 0,
    MFO: quizState === "results" ? getPercentage("MFO") : 0,
    LFL: quizState === "results" ? getPercentage("LFL") : 0,
    FD: quizState === "results" ? getPercentage("FD") : 0,
  }), [quizState, scores, questions]);

  const buildWeekPlan = () => {
    // We don’t assume total hours. We give a plan that fits the learner’s session size.
    // Also: we keep the "weekly balance can be rotated" option.
    const time = profile.time || "short";
    const helper = profile.helper || "solo";

    const sessionLengthLabel =
      time === "micro" ? "ten to fifteen minutes" :
      time === "short" ? "twenty to forty-five minutes" :
      "one hour plus";

    const plan = [];

    // Choose emphasis: under-served strand gets repeated twice
    const ordered = ["MFI", "MFO", "LFL", "FD"].sort((a, b) => percentages[a] - percentages[b]);
    const weakest = ordered[0];

    const labels = {
      MFI: { title: "Meaning-focused input", icon: BookOpen, hint: "Easy, enjoyable input. Focus on the message.", task: "Read or listen to something easy enough that you can stay in flow. Use audio + text if needed." },
      MFO: { title: "Meaning-focused output", icon: Mic, hint: "Communicate meaning. Notice gaps.", task: helper === "live"
        ? "Do a role-play or conversation with a real goal. Ask follow-up questions. Repair misunderstandings."
        : "Do a recorded talk or ten-minute writing with a real message. Then re-say it once, smoother." },
      LFL: { title: "Language-focused learning", icon: PenTool, hint: "Targeted fixes. Keep it small.", task: "Choose one recurring problem (a sound, a pattern, or a word family) and do a short, focused fix. Then return to meaning." },
      FD: { title: "Fluency development", icon: Zap, hint: "Known language + pressure.", task: "Do timed repetition on very easy material: repeated listening, speed reading, or a four/three/two style retell." },
    };

    // A simple rotation that can be used as a weekly cycle.
    const cycle = ["MFI", "LFL", "MFO", "FD", "MFI", weakest, "Linked"];
    cycle.forEach((slot, idx) => {
      if (slot === "Linked") {
        plan.push({
          day: "Weekend (optional)",
          title: "Linked skills",
          icon: Globe,
          length: sessionLengthLabel,
          what: "Watch something easy, write a short summary, then talk about it (live or recorded). Keep it gentle.",
        });
      } else {
        const L = labels[slot];
        plan.push({
          day: `Day ${idx + 1}`,
          title: L.title,
          icon: L.icon,
          length: sessionLengthLabel,
          what: L.task,
          hint: L.hint,
        });
      }
    });

    return plan;
  };

  const getRecommendations = () => {
    const mfi = percentages.MFI;
    const mfo = percentages.MFO;
    const lfl = percentages.LFL;
    const fd = percentages.FD;

    const recs = [];

    if (fd < 35) recs.push({ title: "Fluency gap", text: "Add timed easy repetition: repeated listening/reading, timed retells, compressed speaking." });
    if (mfi < 35) recs.push({ title: "Input gap", text: "Increase easy, enjoyable reading/listening. If it feels hard, make it easier or add audio + text." });
    if (mfo < 35) recs.push({ title: "Output gap", text: "Add meaning-focused speaking/writing: short retells, ten-minute writing, voice messages, role-plays." });
    if (lfl > 80 && (mfi < 55 || mfo < 55)) recs.push({ title: "Study trap risk", text: "Reduce pure study and replace it with meaning-focused input/output. Keep study as a targeted troubleshooter." });

    // bottleneck-driven one next action
    const b = profile.bottleneck;
    if (b === "slow_speaking") recs.unshift({ title: "Your next action", text: "Do a timed repeated talk: record a short talk, then repeat it faster with the same content." });
    else if (b === "slow_reading") recs.unshift({ title: "Your next action", text: "Do speed reading or repeated reading on very easy text (no new words) with a timer." });
    else if (b === "native_audio") recs.unshift({ title: "Your next action", text: "Use reading-while-listening or short transcription to train decoding. Start very short." });
    else if (b === "fossilization") recs.unshift({ title: "Your next action", text: "Do prepared output (draft a short talk) plus one targeted form fix (delayed copying or transcription)." });
    else if (b === "read_no_speak") recs.unshift({ title: "Your next action", text: "Add output: short retells or prepared talks. If no helper, record yourself." });
    else if (b === "bored") recs.unshift({ title: "Your next action", text: "Switch to pleasure input: very easy stories you enjoy. Restore momentum first." });
    else if (b === "study_trap") recs.unshift({ title: "Your next action", text: "Cut some study time and immediately replace it with easy input plus one small output task." });

    // goal hints
    if (profile.goal === "vocab") recs.push({ title: "Goal hint", text: "Prioritize easy volume input. Vocabulary grows fastest when you can stay in flow." });
    if (profile.goal === "accuracy") recs.push({ title: "Goal hint", text: "Use prepared output plus a small, targeted study fix. Avoid endless grammar." });
    if (profile.goal === "fluency") recs.push({ title: "Goal hint", text: "Practice known language under time pressure several times per week." });
    if (profile.goal === "survival") recs.push({ title: "Goal hint", text: "Build small islands of reliable phrases, then practice them in role-plays." });

    if (profile.motivation === "low") recs.push({ title: "Low-energy fallback", text: "Make it easier: tiny input you enjoy + one tiny output beats zero." });

    const seen = new Set();
    return recs.filter((r) => (seen.has(r.title) ? false : (seen.add(r.title), true)));
  };

  if (quizState === "menu") {
    return (
      <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-slate-900 p-6 text-white text-center">
          <h3 className="text-2xl font-bold font-serif mb-2">Audit Your Learning</h3>
          <p className="text-slate-300">
            A calm self-check: balance your Input, Output, Focused Study, and Fluency — and leave with a one-week plan.
          </p>
        </div>

        <div className="p-8 grid gap-4 md:grid-cols-3">
          <button onClick={() => startQuiz("quick")} className="p-6 border-2 border-slate-100 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition text-center group">
            <Zap className="mx-auto mb-3 text-blue-500 group-hover:scale-110 transition" size={32} />
            <h4 className="font-bold text-lg mb-1">Quick check</h4>
            <p className="text-sm text-slate-500">Fast diagnosis + one next action</p>
          </button>

          <button onClick={() => startQuiz("standard")} className="p-6 border-2 border-slate-100 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition text-center group">
            <BarChart3 className="mx-auto mb-3 text-purple-500 group-hover:scale-110 transition" size={32} />
            <h4 className="font-bold text-lg mb-1">Standard</h4>
            <p className="text-sm text-slate-500">More accurate picture</p>
          </button>

          <button onClick={() => startQuiz("deep")} className="p-6 border-2 border-slate-100 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition text-center group">
            <BookOpen className="mx-auto mb-3 text-orange-500 group-hover:scale-110 transition" size={32} />
            <h4 className="font-bold text-lg mb-1">Deep dive</h4>
            <p className="text-sm text-slate-500">Full profile + fuller audit</p>
          </button>
        </div>
      </div>
    );
  }

  if (quizState === "playing") {
    const q = questions[currentQIndex];
    const progress = Math.round(((currentQIndex + 1) / questions.length) * 100);

    return (
      <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-slate-900 p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="font-semibold">Learner Audit</div>
            <div className="text-sm text-slate-300">{progress}%</div>
          </div>
          <div className="w-full bg-slate-700 h-2 rounded-full mt-3 overflow-hidden">
            <div className="bg-white h-2" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="p-8">
          <div className="text-slate-500 text-sm mb-2">
            Question {currentQIndex + 1} of {questions.length}
          </div>

          <h4 className="text-xl font-bold text-slate-900 mb-6">{q.text}</h4>

          <div className="grid gap-3">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(opt, q)}
                className="p-4 text-left border border-slate-200 rounded-xl hover:border-slate-900 hover:bg-slate-50 transition"
              >
                {opt.text}
              </button>
            ))}
          </div>

          <div className="mt-6 flex justify-between">
            <button onClick={resetQuiz} className="text-slate-600 hover:text-slate-900 transition">
              Exit
            </button>
          </div>
        </div>
      </div>
    );
  }

  const diagnosis = getRecommendations();
  const plan = buildWeekPlan();

  return (
    <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
      <div className="bg-slate-900 p-6 text-white text-center">
        <h3 className="text-2xl font-bold font-serif mb-2">Your Results</h3>
        <p className="text-slate-300">Balance now, then choose the next best move.</p>
      </div>

      <div className="p-8">
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {["MFI", "MFO", "LFL", "FD"].map((s) => (
            <div key={s} className="p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <div className="font-bold text-slate-900">{s}</div>
                <div className="text-slate-700 font-semibold">{percentages[s]}%</div>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                <div className="bg-slate-900 h-2" style={{ width: `${percentages[s]}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-3 mb-10">
          {diagnosis.map((d, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="font-bold text-slate-900">{d.title}</div>
              <div className="text-slate-700 mt-1">{d.text}</div>
            </div>
          ))}
        </div>

        <div className="mb-3 flex items-center gap-2">
          <Globe className="text-slate-700" size={22} />
          <h4 className="text-xl font-bold text-slate-900">One-week plan (example cycle)</h4>
        </div>
        <p className="text-slate-600 text-sm mb-6">
          Swap the days to fit your life. The goal is balance across the week — not perfection.
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          {plan.map((p, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                    <p.icon size={20} />
                  </div>
                  <div>
                    <div className="text-sm text-slate-500">{p.day}</div>
                    <div className="font-bold text-slate-900">{p.title}</div>
                    <div className="text-xs text-slate-500 mt-1">Typical length: {p.length}</div>
                  </div>
                </div>
              </div>
              <div className="text-slate-700 text-sm mt-3">{p.what}</div>
              {p.hint ? <div className="text-slate-500 text-xs mt-2">{p.hint}</div> : null}
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <button onClick={resetQuiz} className="px-5 py-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition flex items-center gap-2">
            <RefreshCw size={18} /> Run again
          </button>
        </div>
      </div>
    </div>
  );
};

// --------------------
// Page
// --------------------

export default function App() {
  return (
    <div className="min-h-screen">
      <GlobalStyles />

      {/* Header */}
      <header className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <h1 className="text-4xl md:text-5xl font-bold font-serif mb-4">
            The Four Strands — a calm map for what to do next
          </h1>
          <p className="text-slate-300 text-lg max-w-3xl">
            If progress feels fuzzy, don’t add more apps. Re-balance your diet: easy input, real output,
            small targeted study, and fluency practice on language you already know.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#strands" className="px-4 py-2 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 transition">
              See the strands
            </a>
            <a href="#audit" className="px-4 py-2 rounded-lg bg-slate-700 text-white font-semibold hover:bg-slate-600 transition">
              Take the learner audit
            </a>
          </div>
        </div>
      </header>

      {/* Quick summary */}
      <section className="py-14 px-4 bg-slate-100">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-5 bg-blue-50 rounded-lg">
              <span className="block text-3xl font-bold text-blue-600 mb-1">25%</span>
              <span className="text-sm font-semibold text-slate-700">Meaning-focused input</span>
            </div>
            <div className="p-5 bg-green-50 rounded-lg">
              <span className="block text-3xl font-bold text-green-600 mb-1">25%</span>
              <span className="text-sm font-semibold text-slate-700">Meaning-focused output</span>
            </div>
            <div className="p-5 bg-purple-50 rounded-lg">
              <span className="block text-3xl font-bold text-purple-600 mb-1">25%</span>
              <span className="text-sm font-semibold text-slate-700">Language-focused learning</span>
            </div>
            <div className="p-5 bg-orange-50 rounded-lg">
              <span className="block text-3xl font-bold text-orange-600 mb-1">25%</span>
              <span className="text-sm font-semibold text-slate-700">Fluency development</span>
            </div>
          </div>

          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="text-slate-700 mt-1" size={22} />
              <div>
                <div className="font-bold text-slate-900">Tiny reminder</div>
                <div className="text-slate-600 text-sm mt-1">
                  Most plateaus come from a missing strand, not missing motivation. The audit below helps you see what you’ve been feeding your brain.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Strands */}
      <section id="strands" className="py-16 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-800 mb-10 text-center">The Four Strands Defined</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StrandCard
              title="Input (MFI)"
              icon={BookOpen}
              percentage="about a quarter"
              color="border-blue-500"
              definition="Listening and reading where you’re focused on the message — not analyzing."
              condition="Ninety-eight percent coverage: roughly one unknown word in fifty. If it’s harder, make it easier."
              activities={["Extensive reading (graded readers)", "Listening to stories", "Narrow viewing (one series)"]}
            />
            <StrandCard
              title="Output (MFO)"
              icon={Mic}
              percentage="about a quarter"
              color="border-green-500"
              definition="Speaking and writing to communicate meaning. This is where gaps show up."
              condition="Pushed output: a real goal (explain, persuade, narrate) — with follow-ups, not just repetition."
              activities={["Retell something you just read", "Ten-minute writing", "Role-play with a helper"]}
            />
            <StrandCard
              title="Focus (LFL)"
              icon={PenTool}
              percentage="about a quarter"
              color="border-purple-500"
              definition="Small, deliberate attention to form: sounds, spelling, vocabulary, and patterns."
              condition="Keep it targeted and capped. Study is the troubleshooter — not the whole diet."
              activities={["Word cards (spaced repetition)", "One short intensive text", "Pronunciation focus"]}
            />
            <StrandCard
              title="Fluency (FD)"
              icon={Zap}
              percentage="about a quarter"
              color="border-orange-500"
              definition="Getting faster and smoother with language you already know."
              condition="Zero unknowns plus pressure: very easy material and a timer (or repeated retells)."
              activities={["Timed retells (four/three/two style)", "Speed reading (easy text)", "Repeated listening"]}
            />
          </div>
        </div>
      </section>

      {/* Audit */}
      <section id="audit" className="py-16 px-4 bg-slate-100">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-800 mb-8 text-center">Interactive Audit</h2>
          <QuizSection />
        </div>
      </section>

      {/* Context section (kept, copy softened) */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Globe className="text-slate-700" size={32} />
            <h2 className="text-3xl font-bold text-slate-800">Adapting to your reality</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div>
              <h3 className="text-xl font-bold text-blue-800 mb-4 flex items-center gap-2">
                <Users size={20}/> High-resource languages
              </h3>
              <p className="text-slate-600 mb-4 text-sm">
                If your language has abundant media, your biggest advantage is easy input on tap. The trick is choosing material that is actually easy enough.
              </p>
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg border-l-4 border-blue-500">
                  <p className="font-bold text-slate-800 mb-1">Watch your difficulty</p>
                  <p className="text-slate-600 text-sm">
                    If it feels like constant decoding, it’s not input anymore. Drop the level, add audio + text, or use graded content.
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border-l-4 border-blue-500">
                  <p className="font-bold text-slate-800 mb-1">Don’t neglect fluency</p>
                  <p className="text-slate-600 text-sm">
                    Lots of input can still leave you slow. Add pressure on easy material: timed rereads, repeated listening, and timed retells.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center gap-2">
                <Globe size={20}/> Low-resource languages
              </h3>
              <p className="text-slate-600 mb-4 text-sm">
                If materials are scarce, you can still do the Four Strands — you just get creative (and gentle).
              </p>
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-lg border-l-4 border-green-500">
                  <p className="font-bold text-slate-800 mb-1">Build tiny “easy input” libraries</p>
                  <p className="text-slate-600 text-sm">
                    Reuse a small set of texts and audio until they become easy. Repetition is not a failure — it is a feature.
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border-l-4 border-green-500">
                  <p className="font-bold text-slate-800 mb-1">Create output tasks with a helper</p>
                  <p className="text-slate-600 text-sm">
                    Even one weekly session can carry the output strand. Record, review, and recycle the same themes for fluency.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 bg-slate-900 text-white rounded-xl p-8">
            <h3 className="text-2xl font-bold font-serif mb-3">The point</h3>
            <p className="text-slate-200">
              Quiet learning is sustainable learning. The Four Strands keeps the diet balanced so your effort actually turns into usable language.
            </p>
          </div>
        </div>
      </section>

      <footer className="py-10 px-4 bg-slate-900 text-slate-300">
        <div className="max-w-6xl mx-auto text-sm">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>Four Strands — Learner Audit</div>
            <div className="text-slate-400">Built for calm, measurable progress.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
