import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

import GlowBackground from "./components/GlowBackground";
import Home from "./components/Home";
import MapView from "./components/MapView";
import LessonPanel from "./components/LessonPanel";
import QuickQuestions from "./components/QuickQuestions";
import TopBar from "./components/TopBar";
import StatsStrip from "./components/StatsStrip";
import Toasts, { Toast } from "./components/Toasts";
import LayerControls, { Layers } from "./components/LayerControls";
import FilterControls, { CategoryFilter } from "./components/FilterControls";
import BaseMapControls, { BaseMapId } from "./components/BaseMapControls";
import PlaceDrawer from "./components/PlaceDrawer";
import MapGalleryPanel from "./components/MapGalleryPanel";
import InsightsPanel from "./components/InsightsPanel";

import type { Lesson, PlaceCategory } from "./types";
import { withLessonMedia } from "./utils/placeMedia";
import { BUILTIN_GIS_SERVICES } from "./gis/catalog";
import type { GisState } from "./gis/types";
import water from "./data/lessons/water.json";
import minerals from "./data/lessons/minerals.json";
import projects from "./data/lessons/projects.json";

type View = "home" | "lesson";

function radiusFromImportance(importance: number) {
  return 12000 + importance * 260;
}

function allCategories(): CategoryFilter {
  const cats: PlaceCategory[] = [
    "fresh",
    "salty",
    "mineral",
    "energy",
    "renewable",
    "problem",
    "project",
    "agri",
    "transport",
    "urban",
    "aquaculture",
    "waterway",
    "mega",
  ];
  return cats.reduce((acc, c) => ({ ...acc, [c]: true }), {} as CategoryFilter);
}

const DEFAULT_LAYERS: Layers = {
  showPlaces: true,
  showLabels: false,
  showEgypt: true,
  showNile: true,
  showDelta: true,
  showHeat: false,
  showCoords: false,
};

function defaultGisState(): GisState {
  const byServiceId: GisState["byServiceId"] = {};
  for (const s of BUILTIN_GIS_SERVICES) {
    const isRoot = s.kind === "arcgis-root";
    const defaultArcgis = s.kind === "arcgis" ? (s.defaultLayerIds ?? []) : [];
    const defaultWms = s.kind === "wms" ? (s.defaultLayers ?? []) : [];
    byServiceId[s.id] = {
      enabled: s.enabledByDefault ?? false,
      opacity: typeof s.defaultOpacity === "number" ? Math.min(1, Math.max(0, s.defaultOpacity)) : (s.kind === "wms" ? 0.45 : 0.72),
      selectedArcgisLayerIds: defaultArcgis,
      selectedWmsLayers: defaultWms,
      whereByArcgisLayerId: s.kind === "arcgis" ? (s.defaultWhereByLayerId ?? {}) : {},
    };
  }
  return { byServiceId, customServices: [] };
}

export default function App() {
  const lessons = useMemo(
    () => [water as Lesson, minerals as Lesson, projects as Lesson].map(withLessonMedia),
    []
  );

  const [view, setView] = useState<View>("home");
  const [lessonId, setLessonId] = useState<string>(lessons[0].id);
  const lesson = useMemo(() => lessons.find((l) => l.id === lessonId)!, [lessons, lessonId]);

  const [activePlaceId, setActivePlaceId] = useState<string | null>(lesson.places[0]?.id ?? null);
  const [discovered, setDiscovered] = useState<Set<string>>(new Set<string>());
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set<string>());
  const [, setBadges] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const [layers, setLayers] = useState<Layers>(DEFAULT_LAYERS);
  const [filters, setFilters] = useState<CategoryFilter>(allCategories());
  const [baseMap, setBaseMap] = useState<BaseMapId>("kids");
  const [gis, setGis] = useState<GisState>(() => defaultGisState());
  const [dashboardTab, setDashboardTab] = useState<"stats" | "gallery">("stats");
  const [focusToken, setFocusToken] = useState(0);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [mapResetToken, setMapResetToken] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [timeline, setTimeline] = useState<{ t: number; visible: number; highlights: number }[]>([]);

  const filtersActive = useMemo(() => Object.values(filters).some((v) => !v), [filters]);
  const visiblePlaces = useMemo(
    () => lesson.places.filter((p) => filters[p.category] ?? true),
    [lesson.places, filters]
  );

  const mapMetrics = useMemo(() => {
    const categoryCount = new Set(visiblePlaces.map((p) => p.category)).size;
    const importanceValues = visiblePlaces
      .map((p) => p.metrics?.importance)
      .filter((v): v is number => typeof v === "number");
    const avgImportance = importanceValues.length
      ? Math.round(importanceValues.reduce((acc, v) => acc + v, 0) / importanceValues.length)
      : 0;
    const highlightCount = visiblePlaces.filter((p) => (p.metrics?.importance ?? 0) >= 80).length;
    const areaSum = visiblePlaces.reduce((acc, p) => {
      const importance = p.metrics?.importance ?? 55;
      const r = radiusFromImportance(importance);
      return acc + Math.PI * r * r;
    }, 0);
    const totalAreaKm2 = Math.round(areaSum / 1_000_000);
    const hiddenCount = Math.max(0, lesson.places.length - visiblePlaces.length);
    return { categoryCount, avgImportance, highlightCount, totalAreaKm2, hiddenCount };
  }, [visiblePlaces, lesson.places.length]);

  useEffect(() => {
    const point = {
      t: Date.now(),
      visible: visiblePlaces.length,
      highlights: mapMetrics.highlightCount,
    };
    setTimeline((prev) => [...prev.slice(-19), point]);
  }, [visiblePlaces.length, mapMetrics.highlightCount]);

  const toast = (title: string, body?: string) => {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const t = { id, title, body };
    setToasts((p) => [t, ...p].slice(0, 4));
    window.setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 3200);
  };

  const earnBadge = (b: string) => {
    setBadges((prev) => (prev.includes(b) ? prev : [b, ...prev].slice(0, 10)));
    toast("تحديث", b);
  };

  const completeActivity = (id: string) => {
    setCompletedActivities((prev) => new Set([...Array.from(prev), id]));
  };

  const openLesson = (id: string) => {
    setLessonId(id);
    const l = lessons.find((x) => x.id === id)!;
    setActivePlaceId(l.places[0]?.id ?? null);
    setFocusToken((t) => t + 1);
    setDiscovered(new Set<string>());
    setCompletedActivities(new Set<string>());
    setBadges([]);
    setFilters(allCategories());
    setLayers(DEFAULT_LAYERS);
    setBaseMap("kids");
    setDrawerOpen(true);
    setView("lesson");
    toast("بدأنا!", `أنت داخل درس: ${l.title}`);
  };

  const navigateToPlace = (placeId: string) => {
    const p = lesson.places.find((x) => x.id === placeId);
    if (!p) return;
    setFilters((prev) => (prev[p.category] ? prev : { ...prev, [p.category]: true }));
    setActivePlaceId(placeId);
    setDrawerOpen(true);
    setFocusToken((t) => t + 1);
    setDiscovered((s) => new Set([...Array.from(s), placeId]));
  };

  const resetFilters = () => {
    setFilters(allCategories());
    toast("تم", "رجّعنا الفلاتر للوضع الافتراضي");
  };

  const resetMapView = () => {
    setLayers(DEFAULT_LAYERS);
    setFilters(allCategories());
    setBaseMap("kids");
    setMapResetToken((t) => t + 1);
    if (lesson.places[0]?.id) setActivePlaceId(lesson.places[0].id);
    setDrawerOpen(true);
    setFocusToken((t) => t + 1);
    toast("تم", "إعادة ضبط الخريطة واللوحات");
  };

  const activePlace = useMemo(
    () => lesson.places.find((p) => p.id === activePlaceId) ?? null,
    [lesson.places, activePlaceId]
  );

  const nextPlace = () => {
    if (!activePlaceId) return;
    const idx = lesson.places.findIndex((p) => p.id === activePlaceId);
    const next = lesson.places[(idx + 1) % lesson.places.length];
    navigateToPlace(next.id);
    toast("استكشاف", `روّحتك لـ ${next.title}`);
  };

  const stats = useMemo(() => {
    return [
      { label: "المعالم", value: `${visiblePlaces.length}` },
      { label: "الأنواع", value: `${mapMetrics.categoryCount}` },
      { label: "التغطية", value: "100%" },
      { label: "المساحة", value: `${mapMetrics.totalAreaKm2.toLocaleString()}` },
    ];
  }, [visiblePlaces.length, filtersActive, mapMetrics.categoryCount, mapMetrics.totalAreaKm2]);

  const topSummary = useMemo(() => {
    return [
      { label: "معالم", value: `${visiblePlaces.length}` },
      { label: "طبقات", value: `${mapMetrics.categoryCount}` },
      { label: "رئيسي", value: `${mapMetrics.highlightCount}` },
    ];
  }, [visiblePlaces.length, mapMetrics.categoryCount, mapMetrics.highlightCount]);

  return (
    <div className="relative min-h-screen w-screen overflow-x-hidden font-display">
      <GlowBackground />
      <Toasts toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />

      <div className="relative z-10 p-4 md:p-6 flex flex-col gap-6">
        <TopBar
          lesson={view === "lesson" ? lesson : null}
          view={view}
          lessons={lessons}
          onSwitchLesson={(id) => openLesson(id)}
          onGoHome={() => setView("home")}
          summary={view === "lesson" ? topSummary : []}
        />

        <AnimatePresence mode="wait">
          {view === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="flex-1"
            >
              <Home lessons={lessons} onStartLesson={openLesson} />
            </motion.div>
          ) : (
            <motion.div
              key="lesson"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="flex-1 grid grid-cols-1 xl:grid-cols-12 items-start gap-5 2xl:gap-8"
            >
              {/* [ZONE 1: NAVIGATION & CONTROLS] */}
              <div className="xl:col-span-2 flex flex-col gap-6 glass-deep rounded-[32px] p-6 border border-white/5 h-fit xl:sticky xl:top-24 shadow-2xl">
                <div className="zone-title">
                  مركز التحكم
                </div>

                {/* Simplified Progress Card */}
                <div className="bg-white/[0.02] rounded-[24px] p-6 border border-white/5">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black text-white/20 uppercase tracking-[2px]">نسبة الاكتشاف</span>
                    <span className="text-sm font-black text-yellow-500">{Math.round((discovered.size / lesson.places.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
                    <div
                      className="h-full bg-yellow-500 transition-all duration-700"
                      style={{ width: `${(discovered.size / lesson.places.length) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="px-2">
                    <div className="panel-title mb-4">طبقات الخريطة</div>
                    <BaseMapControls baseMap={baseMap} setBaseMap={setBaseMap} />
                    <div className="mt-4">
                      <LayerControls layers={layers} setLayers={setLayers} />
                    </div>
                  </div>

                  <div className="px-2">
                    <FilterControls filters={filters} setFilters={setFilters} />
                  </div>

                  <div className="bg-white/[0.02] rounded-[24px] p-6 border border-white/5">
                    <div className="panel-title mb-4">الإعدادات</div>
                    <div className="grid grid-cols-1 gap-3">
                      <button className="flex justify-between items-center group hover-lift click-bounce" onClick={() => setLayers((prev) => ({ ...prev, showLabels: !prev.showLabels }))}>
                        <span className="text-xs text-white/40 group-hover:text-white transition-colors">عرض الأسماء</span>
                        <div className={clsx("w-8 h-4 rounded-full transition-colors relative", layers.showLabels ? "bg-yellow-500" : "bg-white/10")}>
                          <div className={clsx("absolute top-1 w-2 h-2 rounded-full bg-white transition-all", layers.showLabels ? "right-1" : "right-5")} />
                        </div>
                      </button>
                      <button className="flex justify-between items-center group hover-lift click-bounce" onClick={() => setAutoSpeak((v) => !v)}>
                        <span className="text-xs text-white/40 group-hover:text-white transition-colors">الشرح التلقائي</span>
                        <div className={clsx("w-8 h-4 rounded-full transition-colors relative", autoSpeak ? "bg-yellow-500" : "bg-white/10")}>
                          <div className={clsx("absolute top-1 w-2 h-2 rounded-full bg-white transition-all", autoSpeak ? "right-1" : "right-5")} />
                        </div>
                      </button>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/5 flex gap-2">
                      <button className="text-[10px] font-bold text-white/30 hover:text-white transition-colors hover-lift click-bounce px-2 py-1" onClick={resetMapView}>إعادة الضبط</button>
                      <span className="text-white/10">|</span>
                      <button className="text-[10px] font-bold text-white/30 hover:text-white transition-colors hover-lift click-bounce px-2 py-1" onClick={resetFilters}>مسح الفلاتر</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* [ZONE 2: DISCOVERY & EXPLORATION] */}
              <div className="xl:col-span-10 flex flex-col gap-6 2xl:gap-8">
                <div className="glass-deep rounded-[32px] p-3 flex flex-col gap-2 shadow-2xl border border-white/10">
                  <StatsStrip stats={stats} />
                </div>

                <div className="flex flex-col xl:flex-row gap-6 h-fit xl:h-[750px] 2xl:h-[900px]">
                  <div className="flex-[8] relative rounded-[40px] overflow-hidden border-2 border-white/10 shadow-2xl group flex bg-slate-900/40">
                    <div className="absolute inset-0 bg-yellow-500/5 pointer-events-none z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex-1 relative">
                      <MapView
                        lesson={lesson}
                        activePlaceId={activePlaceId}
                        onSelectPlace={(id) => {
                          navigateToPlace(id);
                          toast("انتقال", "روّحتك للمكان");
                        }}
                        focusToken={focusToken}
                        resetToken={mapResetToken}
                        layers={layers}
                        filters={filters}
                        baseMap={baseMap}
                        gis={gis}
                      />
                    </div>

                    {drawerOpen ? (
                      <PlaceDrawer
                        lesson={lesson}
                        place={activePlace}
                        discovered={discovered}
                        autoSpeak={autoSpeak}
                        focusToken={focusToken}
                        onClose={() => setDrawerOpen(false)}
                        onNavigateNext={nextPlace}
                      />
                    ) : null}

                    {!drawerOpen && activePlace ? (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute right-6 top-6 z-[999] map-panel rounded-2xl px-5 py-2.5 text-sm font-black shadow-2xl border border-white/20 hover:scale-105 transition-transform"
                        onClick={() => setDrawerOpen(true)}
                      >
                        فتح بطاقة المعلومات 📖
                      </motion.button>
                    ) : null}
                  </div>

                  <div className="flex-[3] h-full min-h-[500px]">
                    <QuickQuestions
                      lesson={lesson}
                      onNavigate={navigateToPlace}
                      onToast={toast}
                    />
                  </div>
                </div>
                <div className="flex flex-col bg-black/20 rounded-[32px] p-6 border border-white/5 shadow-xl">
                  <div className="flex items-center justify-between gap-2 px-1 mb-5">
                    <div className="zone-title !mb-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 shadow-glow animate-pulse" />
                      التحليلات والمعرض الشامل
                    </div>
                    <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 backdrop-blur-md">
                      <button
                        className={clsx("px-5 py-1.5 rounded-xl text-xs font-bold transition-all", dashboardTab === "stats" ? "bg-white/10 text-white shadow-inner border border-white/10" : "text-white/40 hover:text-white")}
                        onClick={() => setDashboardTab("stats")}
                      >
                        الإحصائيات
                      </button>
                      <button
                        className={clsx("px-5 py-1.5 rounded-xl text-xs font-bold transition-all", dashboardTab === "gallery" ? "bg-white/10 text-white shadow-inner border border-white/10" : "text-white/40 hover:text-white")}
                        onClick={() => setDashboardTab("gallery")}
                      >
                        المعرض
                      </button>
                    </div>
                  </div>

                  <div className="w-full">
                    <AnimatePresence mode="wait">
                      {dashboardTab === "stats" ? (
                        <motion.div key="stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <InsightsPanel
                            lesson={lesson}
                            places={visiblePlaces}
                            timeline={timeline}
                            filtersActive={filtersActive}
                          />
                        </motion.div>
                      ) : (
                        <motion.div key="gallery" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <MapGalleryPanel
                            places={visiblePlaces}
                            activePlaceId={activePlaceId}
                            filtersActive={filtersActive}
                            onSelectPlace={(id) => {
                              navigateToPlace(id);
                              toast("انتقال", "روّحتك للمكان");
                            }}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* GUIDED LEARNING ZONE (FULL WIDTH BELOW) */}
        {view === "lesson" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 xl:grid-cols-12 gap-8"
          >
            <div className="xl:col-span-12 glass-deep rounded-[40px] p-6 border border-white/10 shadow-2xl">
              <div className="zone-title !mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-glow" />
                منصة التعلم التفاعلي
              </div>
              <LessonPanel
                lesson={lesson}
                activePlaceId={activePlaceId}
                onSelectPlace={navigateToPlace}
                onEarnBadge={earnBadge}
                onCompleteActivity={completeActivity}
              />
            </div>
          </motion.div>
        )}
      </div>
    </div >
  );
}
