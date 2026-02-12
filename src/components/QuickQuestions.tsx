import { useMemo } from "react";
import type { Lesson, Place } from "../types";
import { normalizeArabic } from "../utils/text";

function findPlace(lesson: Lesson, q: string): Place | null {
    const nq = normalizeArabic(q);
    for (const p of lesson.places) {
        const name = normalizeArabic(p.title);
        if (name && nq.includes(name)) return p;
        for (const a of p.aliases ?? []) {
            const na = normalizeArabic(a);
            if (na && nq.includes(na)) return p;
        }
    }
    const tokens = nq.split(/\s+/).filter(Boolean).filter((t) => t.length >= 3);
    if (!tokens.length) return null;
    let best: { p: Place; score: number } | null = null;
    for (const p of lesson.places) {
        const hay = normalizeArabic(`${p.title} ${(p.aliases ?? []).join(" ")}`);
        const score = tokens.slice(0, 6).reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
        if (score >= 2 && (!best || score > best.score)) best = { p, score };
    }
    return best?.p ?? null;
}

export default function QuickQuestions(props: {
    lesson: Lesson;
    onNavigate: (placeId: string) => void;
    onToast: (title: string, body?: string) => void;
}) {
    const { lesson, onNavigate, onToast } = props;

    const quickChips = useMemo(() => {
        if (lesson.id === "projects")
            return [
                "مشروع الدلتا الجديدة 🌾",
                "العاصمة الإدارية الجديدة 🏙️",
                "توشكى الخير 🌊",
                "مشروع شرق العوينات 🏜️",
                "مدينة العلمين الجديدة 🌊",
                "مدينة الجلالة ⛰️",
                "بركة غليون (مدينة الأسماك) 🐟",
                "قطار المونوريل 🚆",
                "القطار الكهربائي السريع ⚡",
                "محور قناة السويس 🚢",
                "مشروع الـ 100 ألف صوبة 🌱",
                "مشروع الـ 1.5 مليون فدان 🌾",
                "فين الدلتا الجديدة؟ 🗺️",
                "فين العاصمة الإدارية؟ 📍",
                "فين توشكى؟ 🌴",
                "فين العلمين الجديدة؟ 🏖️",
                "فين الجلالة؟ 🏔️",
                "فين قناة السويس؟ 🛳️",
                "فين المونوريل؟ 🚝",
                "فين القطار الكهربائي؟ 🚄",
                "يعني إيه تنمية مستدامة؟ 🌱",
                "إيه أثر المشروعات القومية؟ 🚀",
                "مستقبل الزراعة في مصر 🚜",
                "ليه بنبني مدن جديدة؟ 🏘️",
                "إزاي نحمي البيئة؟ 🌳",
                "الأمن الغذائي المصري 🌾",
                "النقل الذكي في مصر 🚇",
                "المدن الذكية 💻",
                "الصوب الزراعية 🏗️",
                "الاستزراع السمكي 🦐",
                "اشرحلي الدرس ببساطة 📖",
            ];
        if (lesson.id === "minerals")
            return [
                "مجمع بنبان للطاقة الشمسية ☀️",
                "محطة الزعفرانة للرياح 🌬️",
                "منجم السكري (الذهب) 🟡",
                "منجم أبو طرطور (الفوسفات) ⚪",
                "مناجم حديد الواحات البحرية 🏭",
                "حقل ظهر (الغاز الطبيعي) 🔥",
                "أم بجمة (المنجنيز) 🪨",
                "جبل المغارة (الفحم) ⚫",
                "الرمال السوداء (البرلس) 🖤",
                "النحاس (الصحراء الشرقية) 🔶",
                "الرمال البيضاء (سيناء) ⚪",
                "محاجر الجرانيت (أسوان) 🗿",
                "فين بنبان؟ 🔋",
                "فين الزعفرانة؟ 🎐",
                "فين منجم السكري؟ 💰",
                "فين أبو طرطور؟ 🏜️",
                "فين الواحات البحرية؟ ⛰️",
                "فين حقل ظهر؟ 🌊",
                "فين جبل المغارة؟ 🏔️",
                "فين الرمال السوداء؟ 🏖️",
                "فين محاجر الجرانيت؟ 🪨",
                "اشرحلي الموارد المعدنية ⛏️",
                "فرق فلزية ولافلزية؟ 💎",
                "طاقة متجددة في مصر؟ ♻️",
                "قصة الذهب في مصر 🏺",
                "أهمية الفوسفات للزراعة 🌾",
                "الغاز الطبيعي في المتوسط 🌊",
                "أهمية المعادن للاقتصاد 📈",
                "إزاي بنستخرج المعادن؟ 🚜",
                "تحويل مصر لمركز طاقة ⚡",
                "ليه الطاقة مهمة؟ 💡",
                "المعادن والصناعات الثقيلة 🔨",
                "حماية الثروة المعدنية 🛡️",
                "كنوز باطن الأرض 🌍",
            ];
        return [
            "نهر النيل (شريان الحياة) 🛶",
            "بحيرة ناصر 🐊",
            "السد العالي ⚡",
            "البحر المتوسط 🏖️",
            "البحر الأحمر 🐠",
            "بحيرة البردويل 🦆",
            "محطة الحمام (الدلتا الجديدة) 🏗️",
            "محطة بحر البقر 🏭",
            "بحيرة قارون 🦢",
            "واحة سيوة (المياه الجوفية) 🌴",
            "محطة تحلية العلمين 💧",
            "ترعة السلام 💦",
            "وادي الريان 🌊",
            "دلتا النيل 🌾",
            "بحيرة البرلس 🐟",
            "فين نهر النيل؟ 🗺️",
            "فين بحيرة ناصر؟ 📍",
            "فين السد العالي؟ 🏗️",
            "فين البحر المتوسط؟ 🌊",
            "فين البحر الأحمر؟ 🏖️",
            "فين بحيرة قارون؟ 🦆",
            "فين وادي الريان؟ 🏞️",
            "فين ترعة السلام؟ 💦",
            "فين محطة بحر البقر؟ 🏭",
            "فين محطة الحمام؟ 🏗️",
            "فين واحة سيوة؟ 🌴",
            "فين بحيرة البردويل؟ 🐟",
            "فين دلتا النيل؟ 🌾",
            "اشرحلي مصادر المياه 💧",
            "الفرق عذبة ومالحة؟ 🌊",
            "إيه استخدامات المياه؟ 🥛",
            "إيه مشاكل المياه؟ ⚠️",
            "إزاي نحافظ على المياه؟ 🛡️",
            "عظمة النيل للمصريين 🇪🇬",
            "توليد الكهرباء من المياه 💡",
            "محطات تحلية المياه 💧",
            "إزاي نحمي النيل؟ 🧼",
            "المياه ومستقبل مصر 🔝",
        ];
    }, [lesson.id]);

    const handleQuestionClick = (question: string) => {
        const place = findPlace(lesson, question);
        if (place) {
            onNavigate(place.id);
            onToast("انتقال للخريطة", `روّحتك لـ ${place.title}`);
        } else {
            onToast("سؤال", question);
        }
    };

    return (
        <div className="glass-deep rounded-[40px] p-8 shadow-2xl relative overflow-hidden h-full flex flex-col border border-white/5 bg-slate-900/40" dir="rtl">
            <div className="flex items-center justify-between mb-8">
                <div className="flex flex-col text-right">
                    <span className="text-[10px] text-yellow-500/50 font-black tracking-[4px] uppercase mb-1">الوصول السريع</span>
                    <span className="text-2xl font-black text-white">الاستعلام</span>
                </div>
                <div className="badge bg-yellow-500/10 text-yellow-500 border-yellow-500/20 px-4 py-1 text-[9px] font-black tracking-widest">ACTIVE</div>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
                <div className="grid grid-cols-1 gap-3">
                    {quickChips.map((c) => (
                        <button
                            key={c}
                            className="group flex items-center justify-between p-5 rounded-[24px] bg-white/[0.02] border border-white/5 hover:bg-white/10 transition-all hover:border-yellow-500/30 text-right"
                            onClick={() => handleQuestionClick(c)}
                        >
                            <span className="text-sm font-bold text-white/60 group-hover:text-white transition-colors">{c}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
