import { motion } from "framer-motion";
import { useMemo } from "react";
import type { Lesson } from "../types";

export default function Home(props: { lessons: Lesson[]; onStartLesson: (id: string) => void }) {
  const { lessons, onStartLesson } = props;

  return (
    <div className="relative min-h-[90vh] flex flex-col items-center justify-center py-20 px-4 overflow-hidden bg-aurora">
      <div className="pattern-overlay absolute inset-0 pointer-events-none" />

      {/* Ambient Background Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[15%] w-64 h-64 bg-yellow-500/10 rounded-full blur-[100px] animate-breathe" />
        <div className="absolute bottom-[20%] right-[10%] w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] animate-breathe" style={{ animationDelay: '-4s' }} />
      </div>

      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 px-6 relative z-10" dir="rtl">
        {/* Main Stats Hub */}
        <motion.div
          initial={{ opacity: 0, x: 50, rotateY: 20 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="lg:col-span-12 xl:col-span-5 glass-deep rounded-[40px] p-10 shadow-2xl relative overflow-hidden border border-white/5 flex flex-col justify-center shimmer-overlay"
        >
          <div className="text-center">
            <motion.div
              className="badge bg-yellow-500/10 text-yellow-500 border-yellow-500/20 text-xs mb-8 inline-block"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              المركز الرئيسي
            </motion.div>

            <h1 className="text-5xl lg:text-7xl font-black text-white mb-8 leading-tight tracking-tighter">
              استكشف <br />
              <motion.span
                className="text-yellow-500 inline-block"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                عالمك
              </motion.span> الجديد
            </h1>

            <p className="text-lg text-white/40 mb-10 font-bold max-w-md mx-auto">
              ابدأ رحلة تعليمية تفاعلية بلمسات عصرية وتصميم بسيط يركز على المحتوى.
            </p>
          </div>
        </motion.div>

        {/* Lessons List Area */}
        <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between px-4"
          >
            <div className="flex flex-col text-right">
              <h2 className="text-2xl font-black text-white">الوحدات التعليمية</h2>
              <span className="text-[10px] text-white/20 uppercase font-black tracking-widest mt-1">اختر مسار التعلم الخاص بك</span>
            </div>
            <div className="badge bg-white/5 text-white/40 border-white/10 uppercase">Live Experience</div>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 h-fit max-h-[600px] overflow-y-auto pr-2 custom-scrollbar"
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.15 }
              }
            }}
          >
            {lessons.map((lesson, idx) => (
              <motion.div
                key={lesson.id}
                variants={{
                  hidden: { opacity: 0, y: 30, scale: 0.9 },
                  show: { opacity: 1, y: 0, scale: 1 }
                }}
                whileHover={{ y: -10, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onStartLesson(lesson.id)}
                className="group cursor-pointer hover-lift"
              >
                <div className="glass h-full rounded-[32px] p-8 border border-white/5 hover:border-yellow-500/30 transition-all duration-500 flex flex-col relative overflow-hidden bg-white/[0.01]">
                  <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
                    <span className="text-6xl font-black">{idx + 1}</span>
                  </div>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center text-2xl shadow-inner group-hover:rotate-12 transition-transform duration-500">
                      {lesson.icon || "📂"}
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-[8px] text-yellow-500/50 uppercase font-black tracking-[3px]">وحدة_{lesson.id}</span>
                      <h3 className="text-lg font-black text-white/90 group-hover:text-yellow-500 transition-colors leading-none">{lesson.title}</h3>
                    </div>
                  </div>

                  <p className="flex-1 text-sm text-white/30 font-bold mb-8 leading-relaxed text-right">
                    {lesson.description}
                  </p>

                  <div className="flex items-center justify-between pt-6 border-t border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                          <motion.div
                            key={i}
                            className="w-6 h-6 rounded-full border-2 border-[#1a162d] bg-indigo-500/20"
                            whileHover={{ scale: 1.2, zIndex: 10 }}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-white/20 font-black">+{lesson.places.length}</span>
                    </div>
                    <div className="text-[10px] font-black py-2 px-4 rounded-xl bg-white/5 text-white/40 group-hover:bg-yellow-500 group-hover:text-black transition-all click-bounce">
                      ابدأ الآن
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
