import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import type { Lesson, Place } from "../types";
import Activities from "./Activities";

export default function LessonPanel(props: {
  lesson: Lesson;
  activePlaceId: string | null;
  onSelectPlace: (id: string) => void;
  onEarnBadge: (badge: string) => void;
  onCompleteActivity: (id: string) => void;
}) {
  const { lesson, activePlaceId, onSelectPlace, onEarnBadge, onCompleteActivity } = props;

  const activePlace: Place | null = useMemo(
    () => lesson.places.find((p) => p.id === activePlaceId) ?? null,
    [lesson.places, activePlaceId]
  );

  const [tab, setTab] = useState<"story" | "activities">("story");

  const missionDetails = useMemo(() => {
    const placeMap = new Map(lesson.places.map((p) => [p.id, p.title]));
    return (lesson.missions ?? []).map((m) => ({
      id: m.id,
      title: m.title,
      steps: (m.steps ?? []).map((id) => placeMap.get(id) ?? id),
      activityTitle: m.activity ? lesson.activities.find((a) => a.id === m.activity)?.title ?? m.activity : null,
    }));
  }, [lesson.missions, lesson.places, lesson.activities]);

  const jumpFromConcept = (placeId?: string) => {
    if (placeId) onSelectPlace(placeId);
    else if (lesson.places[0]) onSelectPlace(lesson.places[0].id);
  };

  return (
    <div className="h-full flex flex-col gap-8 min-h-0">
      <div className="glass-deep rounded-[40px] p-10 shadow-2xl relative overflow-hidden border border-white/5" dir="rtl">
        <div className="flex items-start justify-between gap-6 mb-10">
          <div className="flex flex-col text-right">
            <span className="text-[10px] text-yellow-500/50 font-black tracking-[4px] uppercase mb-2">تحليل المحتوى</span>
            <div className="text-4xl font-black text-white">{lesson.title}</div>
          </div>
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 backdrop-blur-md">
            <button className={clsx("px-8 py-2 rounded-xl text-xs font-black transition-all", tab === "story" ? "bg-white/10 text-white shadow-inner" : "text-white/40 hover:text-white")} onClick={() => setTab("story")}>
              البيانات
            </button>
            <button className={clsx("px-8 py-2 rounded-xl text-xs font-black transition-all", tab === "activities" ? "bg-white/10 text-white shadow-inner" : "text-white/40 hover:text-white")} onClick={() => setTab("activities")}>
              المهام
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-right" dir="rtl">
          <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5">
            <div className="text-[10px] text-white/20 uppercase mb-3 font-black">الدقة الجغرافية</div>
            <div className="text-5xl font-black text-yellow-500">100%</div>
            <div className="mt-6 h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div className="h-full bg-yellow-500" initial={{ width: 0 }} animate={{ width: "100%" }} />
            </div>
          </div>
          <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5">
            <div className="text-[10px] text-white/20 uppercase mb-3 font-black">التفاعلات</div>
            <div className="text-5xl font-black text-white">{lesson.activities.length}</div>
            <div className="mt-2 text-[9px] text-white/20">وحدات تدريبية نشطة</div>
          </div>
          <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5">
            <div className="text-[10px] text-white/20 uppercase mb-3 font-black">المعالم</div>
            <div className="text-5xl font-black text-white/60">{lesson.places.length}</div>
            <div className="mt-2 text-[9px] text-white/20">نقاط بيانات موثقة</div>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === "story" ? (
          <motion.div
            key="story"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 min-h-0"
            dir="rtl"
          >
            <div className="glass-deep rounded-[40px] p-10 border border-white/5 shadow-xl text-right">
              <div className="text-[10px] text-white/30 font-black uppercase tracking-[3px] mb-8">مخطط البيانات</div>
              <div className="space-y-4">
                {lesson.conceptCards.map((c, idx) => (
                  <motion.button
                    key={idx}
                    className="w-full flex items-center justify-between p-6 rounded-[28px] bg-white/[0.02] border border-white/5 hover:bg-white/10 transition-all group"
                    onClick={() => jumpFromConcept(c.placeId)}
                  >
                    <div className="flex flex-col text-right">
                      <span className="text-[9px] text-yellow-500/30 uppercase font-black">عنصر_{idx.toString().padStart(2, '0')}</span>
                      <span className="text-md font-black text-white/80 group-hover:text-yellow-500 transition-colors">{c.title}</span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-xs font-black text-white/20 group-hover:bg-yellow-500/20 group-hover:text-yellow-500">
                      {c.bullets.length}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-8 text-right">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-deep rounded-[40px] p-10 border border-white/5 shadow-xl flex-1"
              >
                <div className="text-[10px] text-white/30 font-black uppercase tracking-[3px] mb-8">عمليات التحقق</div>
                <motion.div
                  className="space-y-6"
                  initial="hidden"
                  animate="show"
                  variants={{
                    hidden: { opacity: 0 },
                    show: {
                      opacity: 1,
                      transition: { staggerChildren: 0.1 }
                    }
                  }}
                >
                  {missionDetails.map((m, idx) => (
                    <motion.div
                      key={idx}
                      variants={{
                        hidden: { opacity: 0, x: 20 },
                        show: { opacity: 1, x: 0 }
                      }}
                      className="p-6 rounded-[28px] bg-white/[0.02] border border-white/5 hover:bg-white/5 hover-lift transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-md font-black text-white/80 group-hover:text-yellow-500 transition-colors">{m.title}</span>
                      </div>
                      <div className="flex gap-2">
                        {m.steps.map((_, sidx) => (
                          <div key={sidx} className="h-1 flex-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-yellow-500/20"
                              initial={{ width: 0 }}
                              whileInView={{ width: "100%" }}
                            />
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="activities"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="min-h-0 flex-1"
          >
            <Activities lesson={lesson} onEarnBadge={onEarnBadge} onCompleteActivity={onCompleteActivity} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
