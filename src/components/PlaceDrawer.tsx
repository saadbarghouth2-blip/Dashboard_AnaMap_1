import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import type { Lesson, Place, PlaceCategory } from "../types";

const labelByCat: Record<PlaceCategory, string> = {
  fresh: "عذبة",
  salty: "مالحة",
  mineral: "معادن",
  energy: "طاقة",
  renewable: "متجددة",
  problem: "مشكلات",
  project: "مشروعات",
  agri: "زراعي",
  transport: "نقل",
  urban: "عمران/مدن",
  aquaculture: "استزراع",
  waterway: "ممر مائي",
  mega: "قومي",
};

const emojiByCat: Record<PlaceCategory, string> = {
  fresh: "💧",
  salty: "🌊",
  mineral: "⛏️",
  energy: "⚡",
  renewable: "☀️",
  problem: "⚠️",
  project: "🏗️",
  agri: "🌾",
  transport: "🚆",
  urban: "🏙️",
  aquaculture: "🐟",
  waterway: "🚢",
  mega: "🏆",
};

function speak(text: string) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices?.() ?? [];
    const ar = voices.find((v) => (v.lang || "").toLowerCase().startsWith("ar"));
    if (ar) u.voice = ar;
    u.lang = ar?.lang || "ar-EG";
    u.rate = 1.02;
    u.pitch = 1.05;
    synth.speak(u);
  } catch {
    // ignore speech failures
  }
}

function unique(items: Array<string | undefined>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const value = (item ?? "").trim();
    if (!value || seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}

type MediaTab = "images" | "video";

export default function PlaceDrawer(props: {
  lesson: Lesson;
  place: Place | null;
  discovered: Set<string>;
  onClose: () => void;
  onNavigateNext: () => void;
  autoSpeak: boolean;
  focusToken: number;
}) {
  const { place, onClose, onNavigateNext, discovered, autoSpeak, focusToken } = props;
  const [speaking, setSpeaking] = useState(false);
  const [mediaTab, setMediaTab] = useState<MediaTab>("images");
  const [imageIndex, setImageIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Set<string>>(new Set());
  const metrics = place?.metrics;

  const mediaImages = useMemo(() => {
    if (!place) return [];
    return unique([...(place.media?.images ?? []), place.media?.image]);
  }, [place]);

  const workingImages = useMemo(
    () => mediaImages.filter((src) => !brokenImages.has(src)),
    [mediaImages, brokenImages]
  );

  const hasImages = workingImages.length > 0;
  const hasVideo = Boolean(place?.media?.video);
  const activeImage = hasImages ? workingImages[Math.min(imageIndex, workingImages.length - 1)] : null;

  const speakText = useMemo(() => {
    if (!place) return "";
    const lines: string[] = [];
    lines.push(`أهلا! أنت الآن عند: ${place.title}.`);
    lines.push(place.summary);
    for (const d of (place.details ?? []).slice(0, 3)) lines.push(d);
    if (hasVideo) lines.push("تقدر تشوف فيديو سريع عن المعلم من تبويب الفيديو.");
    lines.push("لو عندك سؤال، اسأل الشات على يمين الشاشة.");
    return lines.join(" ");
  }, [place, hasVideo]);

  const onSpeak = () => {
    if (!place) return;
    if (speaking) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
      return;
    }
    speak(speakText);
    setSpeaking(true);
    window.setTimeout(() => setSpeaking(false), 9000);
  };

  useEffect(() => {
    if (!autoSpeak || !place) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
      return;
    }
    speak(speakText);
    setSpeaking(true);
    const id = window.setTimeout(() => setSpeaking(false), 9000);
    return () => window.clearTimeout(id);
  }, [place?.id, autoSpeak, speakText, focusToken]);

  useEffect(() => {
    setMediaTab("images");
    setImageIndex(0);
    setBrokenImages(new Set());
  }, [place?.id]);

  useEffect(() => {
    if (imageIndex >= workingImages.length) setImageIndex(0);
  }, [workingImages.length, imageIndex]);

  useEffect(() => {
    if (!hasImages && hasVideo) setMediaTab("video");
  }, [hasImages, hasVideo]);

  return (
    <AnimatePresence>
      {place ? (
        <motion.div
          initial={{ opacity: 0, x: -50, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -50, scale: 0.92 }}
          transition={{ type: "spring", stiffness: 120, damping: 15 }}
          className="absolute right-4 top-4 z-[999] w-[410px] max-w-[92vw] glass-deep rounded-[34px] p-5 md:p-6 shadow-2xl overflow-hidden border border-white/10"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex flex-col text-right min-w-0">
              <span className="text-[10px] text-yellow-500/70 font-black tracking-[3px] uppercase mb-1">بطاقة المعلم</span>
              <div className="text-xl md:text-2xl font-black text-white leading-tight line-clamp-2">{place.title}</div>
              <div className="mt-2 flex flex-wrap justify-end gap-2">
                <span className="badge">{emojiByCat[place.category]} {labelByCat[place.category] ?? place.category}</span>
                <span className="badge">{discovered.has(place.id) ? "✅ تم اكتشافه" : "🧭 جديد"}</span>
              </div>
            </div>
            <button
              className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all click-bounce"
              onClick={onClose}
              aria-label="إغلاق"
            >
              ×
            </button>
          </div>

          <div className="mb-5 rounded-3xl border border-white/15 bg-black/20 p-3">
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setMediaTab("images")}
                disabled={!hasImages}
                className={clsx(
                  "px-3 py-1.5 rounded-xl text-xs font-black transition-all",
                  mediaTab === "images" ? "bg-yellow-500 text-black" : "bg-white/5 text-white/70",
                  !hasImages && "opacity-40 cursor-not-allowed"
                )}
              >
                📸 صور
              </button>
              <button
                type="button"
                onClick={() => setMediaTab("video")}
                disabled={!hasVideo}
                className={clsx(
                  "px-3 py-1.5 rounded-xl text-xs font-black transition-all",
                  mediaTab === "video" ? "bg-yellow-500 text-black" : "bg-white/5 text-white/70",
                  !hasVideo && "opacity-40 cursor-not-allowed"
                )}
              >
                🎬 فيديو
              </button>
              <span className="ml-auto text-[11px] text-white/50 font-bold">محتوى ممتع</span>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 aspect-video">
              {mediaTab === "video" && hasVideo ? (
                <iframe
                  title={`video-${place.id}`}
                  src={place.media?.video}
                  className="h-full w-full"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : activeImage ? (
                <img
                  src={activeImage}
                  alt={place.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  onError={() =>
                    setBrokenImages((prev) => {
                      const next = new Set(prev);
                      next.add(activeImage);
                      return next;
                    })
                  }
                />
              ) : (
                <div className="h-full w-full grid place-items-center text-center text-sm text-white/60 px-6">
                  لا توجد صورة متاحة الآن لهذا المعلم.
                </div>
              )}
            </div>

            {mediaTab === "images" && workingImages.length > 1 ? (
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {workingImages.map((src, idx) => (
                  <button
                    key={`${place.id}_${idx}`}
                    onClick={() => setImageIndex(idx)}
                    className={clsx(
                      "relative h-14 w-20 rounded-lg overflow-hidden border transition-all shrink-0",
                      idx === imageIndex ? "border-yellow-400 shadow-lg shadow-yellow-500/20" : "border-white/15"
                    )}
                    aria-label={`image-${idx + 1}`}
                  >
                    <img src={src} alt={`${place.title}-${idx + 1}`} className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-2 flex items-center justify-between text-[11px] text-white/60">
              <span>
                {mediaTab === "images"
                  ? hasImages
                    ? `صورة ${Math.min(imageIndex + 1, workingImages.length)} / ${workingImages.length}`
                    : "بدون صور"
                  : hasVideo
                    ? "فيديو معرفي"
                    : "بدون فيديو"}
              </span>
              {place.media?.source ? (
                <a
                  href={place.media.source}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 hover:text-white"
                >
                  فتح المصدر
                </a>
              ) : null}
            </div>
          </div>

          <div className="space-y-4 mb-5 text-right">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] text-white/30 uppercase font-black">الأهمية الجغرافية</span>
                <span className="text-xs font-black text-yellow-500">{metrics?.importance ?? 0}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-yellow-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${metrics?.importance ?? 0}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="text-[10px] text-white/30 mb-2 font-black uppercase">ملخص سريع</div>
              <div className="text-sm text-white/85 leading-relaxed font-bold">{place.summary}</div>
            </div>

            {(place.details ?? []).length ? (
              <div className="p-4 rounded-2xl bg-black/25 border border-white/10">
                <div className="text-[10px] text-white/30 mb-2 font-black uppercase">معلومات ممتعة</div>
                <ul className="space-y-1.5 text-xs text-white/75 leading-relaxed">
                  {(place.details ?? []).slice(0, 3).map((d, idx) => (
                    <li key={`${place.id}_d_${idx}`} className="flex gap-2 items-start">
                      <span className="text-yellow-400">•</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              className="w-full py-3.5 rounded-2xl bg-yellow-500 text-black font-black text-sm transition-all hover:scale-[1.015] active:scale-95 shadow-lg shadow-yellow-500/20 hover:bg-yellow-400"
              onClick={onNavigateNext}
            >
              المعلم التالي ⟵
            </button>
            <button
              className="w-full py-3 rounded-2xl bg-white/5 text-white/70 font-bold text-xs hover:bg-white/10 transition-colors click-bounce"
              onClick={onSpeak}
            >
              {speaking ? "إيقاف الشرح الصوتي" : "تشغيل الشرح الصوتي 🔊"}
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
