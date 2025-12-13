import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  Apple, 
  Dumbbell, 
  Stethoscope, 
  Phone, 
  ArrowLeft,
  Droplets,
  Salad,
  ChefHat,
  Scan,
  Heart,
  Moon,
  Clipboard,
  MapPin,
  Star,
  AlertCircle,
  CheckCircle,
  Clock,
  MessageCircle,
  Activity,
  Zap,
  ThermometerSun
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import FloatingFeathers from "@/components/FloatingFeathers";
import ParticleBackground from "@/components/ParticleBackground";
import GlassCard from "@/components/GlassCard";

type FlagType = "green" | "yellow" | "red";

const NextActions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("nutrition");
  const [showFaceScan, setShowFaceScan] = useState(false);
  const [faceScanProgress, setFaceScanProgress] = useState(0);
  const [faceScanComplete, setFaceScanComplete] = useState(false);
  const [showHydrationGuide, setShowHydrationGuide] = useState(false);
  const [showDailyDiet, setShowDailyDiet] = useState(false);

  // Get flag from navigation state or default to yellow
  const flag: FlagType = location.state?.flag || "yellow";

  const flagColors = {
    green: { bg: "bg-green-100", text: "text-green-700", border: "border-green-300", glow: "green" as const },
    yellow: { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-300", glow: "yellow" as const },
    red: { bg: "bg-red-100", text: "text-red-700", border: "border-red-300", glow: "red" as const },
  };

  const flagLabels = {
    green: "Mild PMS",
    yellow: "Moderate PMS / Mild PCOS",
    red: "Strong PCOS Markers",
  };

  // Face scan animation
  useEffect(() => {
    if (showFaceScan && !faceScanComplete) {
      const interval = setInterval(() => {
        setFaceScanProgress((prev) => {
          if (prev >= 100) {
            setFaceScanComplete(true);
            clearInterval(interval);
            return 100;
          }
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [showFaceScan, faceScanComplete]);

  const startFaceScan = () => {
    setShowFaceScan(true);
    setFaceScanProgress(0);
    setFaceScanComplete(false);
  };

  // Face scan results with numeric values for dynamic meal planning
  const [faceScanResults, setFaceScanResults] = useState({
    hydration: 0,
    iron: 0,
    fatigue: 0,
  });

  useEffect(() => {
    if (faceScanComplete) {
      setFaceScanResults({
        hydration: flag === "red" ? Math.floor(Math.random() * 20) + 30 : flag === "yellow" ? Math.floor(Math.random() * 20) + 45 : Math.floor(Math.random() * 20) + 60,
        iron: flag === "red" ? Math.floor(Math.random() * 20) + 25 : flag === "yellow" ? Math.floor(Math.random() * 20) + 40 : Math.floor(Math.random() * 20) + 55,
        fatigue: flag === "red" ? Math.floor(Math.random() * 20) + 60 : flag === "yellow" ? Math.floor(Math.random() * 20) + 45 : Math.floor(Math.random() * 20) + 25,
      });
    }
  }, [faceScanComplete, flag]);

  // Dynamic meal plans based on scan results
  const getMealPlan = () => {
    const ironLow = faceScanResults.iron < 50;
    const fatigueLow = faceScanResults.fatigue < 50;
    const hydrationLow = faceScanResults.hydration < 50;

    if (ironLow) {
      return {
        title: "Iron-Boosting Diet Plan",
        breakfast: { meal: "Ragi dosa with jaggery, dates, sesame chutney", icon: "🫓" },
        snacks: { meal: "Roasted chana, peanuts, dry dates", icon: "🥜" },
        lunch: { meal: "Spinach sambar, brown rice, beetroot poriyal", icon: "🍚" },
        dinner: { meal: "Ragi mudde, greens curry, dal", icon: "🥘" },
      };
    } else if (!fatigueLow) {
      return {
        title: "Energy-Boosting Diet Plan",
        breakfast: { meal: "Vegetable upma, banana, nuts", icon: "🍌" },
        snacks: { meal: "Sprouts sundal, groundnuts", icon: "🌱" },
        lunch: { meal: "Lemon rice, curd, vegetable poriyal", icon: "🍋" },
        dinner: { meal: "Vegetable dosa, warm milk", icon: "🥛" },
      };
    } else if (hydrationLow) {
      return {
        title: "Hydration-Focused Diet Plan",
        breakfast: { meal: "Tender coconut water, watermelon, idli", icon: "🥥" },
        snacks: { meal: "Coconut water, cucumber slices, lemon water", icon: "🥒" },
        lunch: { meal: "Curd rice, cucumber, rasam", icon: "🍶" },
        dinner: { meal: "Vegetable soup, kanji, buttermilk", icon: "🥣" },
      };
    } else {
      return {
        title: "Balanced Wellness Diet Plan",
        breakfast: { meal: "Idli, sambar, coconut chutney", icon: "🫕" },
        snacks: { meal: "Fruit bowl, buttermilk", icon: "🍇" },
        lunch: { meal: "Rice, dal, vegetable curry", icon: "🍛" },
        dinner: { meal: "Chapati, vegetable kurma", icon: "🫓" },
      };
    }
  };

  // Hydration foods
  const hydrationFoods = [
    { name: "Tender Coconut Water", benefit: "Natural electrolytes", icon: "🥥" },
    { name: "Watermelon", benefit: "92% water content", icon: "🍉" },
    { name: "Cucumber", benefit: "Cooling & hydrating", icon: "🥒" },
    { name: "Buttermilk", benefit: "Probiotics + hydration", icon: "🥛" },
    { name: "Rasam", benefit: "Warm hydration + digestion", icon: "🍲" },
    { name: "Lemon Water", benefit: "Vitamin C + fluids", icon: "🍋" },
  ];

  // Dynamic content based on flag
  const nutritionContent = {
    green: {
      title: "Calming PMS Relief Diet",
      video: "/videos/green_flag_plate.mp4",
      foods: [
        { name: "Magnesium-rich foods", items: "Dark chocolate, almonds, spinach", icon: "🍫" },
        { name: "Hydrating fruits", items: "Watermelon, cucumber, oranges", icon: "🍉" },
        { name: "Anti-inflammatory", items: "Turmeric, ginger, fatty fish", icon: "🐟" },
      ],
      animation: "soft-pulse",
    },
    yellow: {
      title: "Hormone Balance Diet",
      video: "/videos/yellow_flag_plate.mp4",
      foods: [
        { name: "Hormone-supportive", items: "Flaxseeds, avocado, eggs", icon: "🥑" },
        { name: "Iron boost", items: "Lean red meat, lentils, tofu", icon: "🥩" },
        { name: "Hydration boost", items: "Coconut water, herbal teas", icon: "🥥" },
      ],
      animation: "gentle-glow",
    },
    red: {
      title: "PCOS Healing Diet",
      video: "/videos/red_flag_plate.mp4",
      foods: [
        { name: "Low-GI foods", items: "Quinoa, sweet potato, legumes", icon: "🍠" },
        { name: "High-fiber meals", items: "Oats, broccoli, berries", icon: "🥦" },
        { name: "Anti-androgenic", items: "Spearmint tea, green tea, nuts", icon: "🍵" },
      ],
      animation: "healing-sparkle",
    },
  };

  // Yoga pose SVG paths for vector-based illustrations
  const yogaPoseSvg: Record<string, JSX.Element> = {
    "Butterfly Pose": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="30" cy="12" r="6" fill="hsl(270, 50%, 40%)" />
        <path d="M30 18 L30 32" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" fill="none" />
        <path d="M30 32 L18 42 Q10 48 5 42" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" fill="none" />
        <path d="M30 32 L42 42 Q50 48 55 42" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" fill="none" />
        <ellipse cx="16" cy="38" rx="8" ry="4" fill="hsl(270, 30%, 85%)" stroke="hsl(270, 50%, 40%)" strokeWidth="1.5" />
        <ellipse cx="44" cy="38" rx="8" ry="4" fill="hsl(270, 30%, 85%)" stroke="hsl(270, 50%, 40%)" strokeWidth="1.5" />
      </svg>
    ),
    "Cat-Cow Stretch": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="50" cy="25" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M10 35 Q30 20 45 30" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" fill="none" />
        <path d="M15 35 L15 50" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M25 30 L25 50" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M35 32 L35 50" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M45 35 L45 50" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Child's Pose": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <ellipse cx="35" cy="35" rx="15" ry="10" fill="hsl(270, 30%, 85%)" stroke="hsl(270, 50%, 40%)" strokeWidth="2" />
        <circle cx="20" cy="32" r="6" fill="hsl(270, 50%, 40%)" />
        <path d="M10 45 L5 55" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M15 48 L12 58" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Gentle Stretches": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="30" cy="12" r="6" fill="hsl(270, 50%, 40%)" />
        <path d="M30 18 L30 35" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 22 L15 15" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 22 L45 15" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 35 L20 55" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 35 L40 55" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Bridge Pose": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <path d="M10 45 Q30 15 50 45" stroke="hsl(270, 50%, 40%)" strokeWidth="3" fill="none" />
        <circle cx="50" cy="42" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M10 45 L5 55" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M20 32 L15 50" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Cobra Pose": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="45" cy="15" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M10 45 Q20 45 30 40 Q40 30 45 20" stroke="hsl(270, 50%, 40%)" strokeWidth="3" fill="none" />
        <path d="M40 25 L35 35" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M45 28 L50 38" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Seated Twist": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="30" cy="15" r="6" fill="hsl(270, 50%, 40%)" />
        <path d="M30 21 L30 40" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 26 L45 20" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 26 L18 32" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 40 L20 55" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 40 L40 50 L50 50" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" fill="none" />
      </svg>
    ),
    "Legs Up Wall": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <rect x="48" y="5" width="4" height="50" fill="hsl(270, 30%, 85%)" stroke="hsl(270, 50%, 40%)" strokeWidth="1" />
        <circle cx="25" cy="45" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M25 40 L25 25" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M25 25 L48 10" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M25 25 L48 20" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Reclining Bound Angle": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="10" cy="30" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M15 30 L45 30" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M45 30 L55 20 Q58 25 52 35 L45 30" stroke="hsl(270, 50%, 40%)" strokeWidth="2" fill="hsl(270, 30%, 85%)" />
        <path d="M45 30 L55 40 Q58 35 52 25 L45 30" stroke="hsl(270, 50%, 40%)" strokeWidth="2" fill="hsl(270, 30%, 85%)" />
      </svg>
    ),
    "Supine Twist": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="10" cy="25" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M15 25 L35 25" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M35 25 L40 45" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M35 25 L30 45" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M25 25 L10 40" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M25 25 L40 15" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Wide-Legged Forward Bend": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="30" cy="48" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M30 43 L30 25" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 25 L10 10" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 25 L50 10" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 35 L20 30" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 35 L40 30" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Supported Fish Pose": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <ellipse cx="30" cy="35" rx="20" ry="8" fill="hsl(270, 30%, 85%)" stroke="hsl(270, 50%, 40%)" strokeWidth="1.5" />
        <circle cx="10" cy="28" r="5" fill="hsl(270, 50%, 40%)" />
        <path d="M15 30 L25 32" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M35 30 L50 20" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M35 30 L50 25" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
      </svg>
    ),
    "Meditation Breathing": (
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <circle cx="30" cy="15" r="6" fill="hsl(270, 50%, 40%)" />
        <path d="M30 21 L30 38" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 38 L18 52" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 38 L42 52" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M18 52 L30 48 L42 52" stroke="hsl(270, 50%, 40%)" strokeWidth="2" fill="none" />
        <path d="M30 28 L20 35" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <path d="M30 28 L40 35" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
        <circle cx="30" cy="30" r="12" stroke="hsl(270, 40%, 70%)" strokeWidth="1" fill="none" opacity="0.5" />
      </svg>
    ),
  };

  const exerciseContent = {
    green: {
      title: "Gentle PMS Relief Yoga",
      poses: [
        { name: "Butterfly Pose", benefits: "Relieves menstrual cramps, opens hips", duration: "3 min" },
        { name: "Cat-Cow Stretch", benefits: "Eases back pain, improves spine flexibility", duration: "2 min" },
        { name: "Child's Pose", benefits: "Calms mind, relieves tension", duration: "3 min" },
        { name: "Gentle Stretches", benefits: "Reduces bloating, improves circulation", duration: "5 min" },
      ],
    },
    yellow: {
      title: "Hormonal Balance Yoga Set",
      poses: [
        { name: "Bridge Pose", benefits: "Stimulates thyroid, balances hormones", duration: "3 min" },
        { name: "Cobra Pose", benefits: "Strengthens reproductive organs", duration: "2 min" },
        { name: "Seated Twist", benefits: "Detoxifies, improves digestion", duration: "3 min" },
        { name: "Legs Up Wall", benefits: "Improves circulation, reduces stress", duration: "5 min" },
      ],
    },
    red: {
      title: "PCOS Therapeutic Flow",
      poses: [
        { name: "Reclining Bound Angle", benefits: "Opens pelvis, improves blood flow", duration: "4 min" },
        { name: "Supine Twist", benefits: "Massages reproductive organs", duration: "3 min" },
        { name: "Wide-Legged Forward Bend", benefits: "Reduces cortisol, calms mind", duration: "3 min" },
        { name: "Supported Fish Pose", benefits: "Opens chest, reduces anxiety", duration: "4 min" },
        { name: "Meditation Breathing", benefits: "Balances hormones, reduces stress", duration: "5 min" },
      ],
      specialButton: "Daily 7-Min PCOS Flow",
    },
  };

  const diagnosisContent = {
    green: {
      title: "PMS Management Tips",
      items: [
        { icon: Moon, text: "Improve sleep quality - aim for 8 hours", type: "tip" },
        { icon: Heart, text: "Practice stress-reduction techniques", type: "tip" },
        { icon: Clipboard, text: "Access your stress diary", type: "action" },
      ],
    },
    yellow: {
      title: "Hormonal Assessment",
      items: [
        { icon: AlertCircle, text: "Repeat scan for 5 consecutive days for accurate analysis", type: "warning" },
        { icon: Activity, text: "Possible hormonal imbalance detected", type: "info" },
        { icon: Stethoscope, text: "Consider consulting a gynecologist", type: "action" },
      ],
    },
    red: {
      title: "PCOS Action Plan",
      badge: "High PCOS Probability",
      items: [
        { icon: Clock, text: "Daily patch scan for 3 weeks recommended", type: "critical" },
        { icon: Clipboard, text: "Recommended investigations: LH/FSH ratio, fasting insulin, DHEA-S", type: "action" },
        { icon: Stethoscope, text: "Find a gynecologist near you", type: "urgent" },
      ],
    },
  };

  const doctors = [
    { name: "Dr. Priya Sharma", hospital: "City Women's Hospital", distance: "1.2 km", phone: "+91 98765 43210", rating: 4.8, recommended: flag === "red" },
    { name: "Dr. Anita Verma", hospital: "Care & Cure Clinic", distance: "2.5 km", phone: "+91 87654 32109", rating: 4.6, recommended: false },
    { name: "Dr. Meera Patel", hospital: "LifeCare Medical Center", distance: "3.8 km", phone: "+91 76543 21098", rating: 4.9, recommended: flag === "red" },
  ];

  // Removed duplicate faceScanResults - now using useState above

  return (
    <div className="min-h-screen gradient-background relative overflow-hidden">
      <ParticleBackground />
      <FloatingFeathers />

      <div className="relative z-10 p-4 md:p-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/results")}
              className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm shadow-soft flex items-center justify-center hover:shadow-card transition-all"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">Next Actions</h1>
              <div className={cn(
                "inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium mt-1",
                flagColors[flag].bg,
                flagColors[flag].text,
                flagColors[flag].border,
                "border"
              )}>
                {flag === "green" && <CheckCircle className="w-4 h-4" />}
                {flag === "yellow" && <AlertCircle className="w-4 h-4" />}
                {flag === "red" && <AlertCircle className="w-4 h-4" />}
                {flagLabels[flag]}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-4 bg-white/60 backdrop-blur-xl rounded-2xl p-1 mb-6 shadow-soft border border-rose-medium/20">
            <TabsTrigger 
              value="nutrition" 
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-medium data-[state=active]:to-coral data-[state=active]:text-white font-medium"
            >
              <Apple className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Nutrition</span>
            </TabsTrigger>
            <TabsTrigger 
              value="exercises"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-medium data-[state=active]:to-coral data-[state=active]:text-white font-medium"
            >
              <Dumbbell className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Exercises</span>
            </TabsTrigger>
            <TabsTrigger 
              value="diagnosis"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-medium data-[state=active]:to-coral data-[state=active]:text-white font-medium"
            >
              <Stethoscope className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Diagnosis</span>
            </TabsTrigger>
            <TabsTrigger 
              value="doctor"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-medium data-[state=active]:to-coral data-[state=active]:text-white font-medium"
            >
              <Phone className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Call Doctor</span>
            </TabsTrigger>
          </TabsList>

          {/* NUTRITION TAB */}
          <TabsContent value="nutrition" className="space-y-6 animate-fade-in-up">
            <GlassCard className="p-6" glowColor={flagColors[flag].glow}>
              <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                <Salad className="w-5 h-5 text-primary" />
                {nutritionContent[flag].title}
              </h2>
              
              {/* AI Food Plate Video */}
              <div className="relative rounded-2xl overflow-hidden mb-6 bg-gradient-to-br from-rose-light to-cream">
                <video 
                  src={nutritionContent[flag].video}
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="w-full h-48 md:h-64 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white font-display font-bold text-lg drop-shadow-lg">
                  AI-Generated Meal Plate
                </div>
              </div>

              {/* Food Categories */}
              <div className="grid gap-4">
                {nutritionContent[flag].foods.map((food, i) => (
                  <GlassCard key={i} className="p-4 flex items-center gap-4" glowColor="pink">
                    <span className="text-3xl">{food.icon}</span>
                    <div>
                      <h3 className="font-semibold text-foreground">{food.name}</h3>
                      <p className="text-sm text-muted-foreground">{food.items}</p>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </GlassCard>

            {/* Face Scan Section */}
            <GlassCard className="p-6" glowColor="blue">
              <h3 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
                <Scan className="w-5 h-5 text-blue-500" />
                Face Scan for Nutrition Analysis
              </h3>

              {!showFaceScan ? (
                <Button 
                  onClick={startFaceScan}
                  className="w-full bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 text-white shadow-lg"
                >
                  <Scan className="w-4 h-4 mr-2" />
                  Scan Face for Hydration & Nutrient Levels
                </Button>
              ) : (
                <div className="space-y-4">
                  {/* Face Outline with Scan Animation */}
                  <div className="relative w-48 h-48 mx-auto">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      {/* Face outline */}
                      <ellipse cx="50" cy="50" rx="35" ry="45" fill="none" stroke="hsl(200, 80%, 60%)" strokeWidth="2" />
                      {/* Eyes */}
                      <circle cx="38" cy="40" r="3" fill="hsl(200, 80%, 60%)" />
                      <circle cx="62" cy="40" r="3" fill="hsl(200, 80%, 60%)" />
                      {/* Nose */}
                      <line x1="50" y1="45" x2="50" y2="55" stroke="hsl(200, 80%, 60%)" strokeWidth="2" />
                      {/* Mouth */}
                      <path d="M 40 65 Q 50 72 60 65" fill="none" stroke="hsl(200, 80%, 60%)" strokeWidth="2" />
                      
                      {/* Scanning line */}
                      {!faceScanComplete && (
                        <line 
                          x1="10" 
                          y1={5 + (faceScanProgress * 0.9)} 
                          x2="90" 
                          y2={5 + (faceScanProgress * 0.9)}
                          stroke="hsl(200, 100%, 70%)"
                          strokeWidth="2"
                          className="drop-shadow-[0_0_10px_hsl(200,100%,70%)]"
                        />
                      )}
                    </svg>
                    
                    {/* Glow effect */}
                    <div className="absolute inset-0 rounded-full bg-blue-400/20 animate-pulse" />
                  </div>

                  {/* Progress */}
                  {!faceScanComplete && (
                    <div className="text-center">
                      <div className="w-full bg-blue-100 rounded-full h-2 mb-2">
                        <div 
                          className="bg-gradient-to-r from-blue-400 to-cyan-400 h-2 rounded-full transition-all"
                          style={{ width: `${faceScanProgress}%` }}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">Analyzing... {faceScanProgress}%</p>
                    </div>
                  )}

                  {/* Results */}
                  {faceScanComplete && (
                    <div className="grid grid-cols-3 gap-3 animate-fade-in-up">
                      <GlassCard className="p-3 text-center" glowColor="blue">
                        <Droplets className="w-6 h-6 mx-auto text-blue-500 mb-1" />
                        <div className="text-2xl font-bold text-blue-600">{faceScanResults.hydration}%</div>
                        <div className="text-xs text-muted-foreground">Hydration</div>
                      </GlassCard>
                      <GlassCard className="p-3 text-center" glowColor="pink">
                        <Zap className="w-6 h-6 mx-auto text-rose-500 mb-1" />
                        <div className="text-lg font-bold text-rose-600">{faceScanResults.iron}%</div>
                        <div className="text-xs text-muted-foreground">Iron Level</div>
                      </GlassCard>
                      <GlassCard className="p-3 text-center" glowColor="yellow">
                        <ThermometerSun className="w-6 h-6 mx-auto text-amber-500 mb-1" />
                        <div className="text-lg font-bold text-amber-600">{faceScanResults.fatigue}%</div>
                        <div className="text-xs text-muted-foreground">Fatigue</div>
                      </GlassCard>
                    </div>
                  )}
                </div>
              )}
            </GlassCard>

            {/* Additional Nutrition Videos - Now Clickable */}
            <div className="grid md:grid-cols-3 gap-4">
              <GlassCard 
                className="overflow-hidden cursor-pointer hover:scale-105 transition-transform" 
                glowColor="blue"
                onClick={() => setShowHydrationGuide(!showHydrationGuide)}
              >
                <video src="/videos/hydration_plate.mp4" autoPlay loop muted playsInline className="w-full h-32 object-cover" />
                <div className="p-3">
                  <h4 className="font-semibold text-sm">Hydration Guide</h4>
                  <p className="text-xs text-muted-foreground">Tap to see hydration foods</p>
                </div>
              </GlassCard>
              <GlassCard 
                className={cn(
                  "overflow-hidden cursor-pointer hover:scale-105 transition-transform",
                  !faceScanComplete && "opacity-50"
                )}
                glowColor="pink"
                onClick={() => faceScanComplete && setShowDailyDiet(!showDailyDiet)}
              >
                <video src="/videos/daily_diet_plate.mp4" autoPlay loop muted playsInline className="w-full h-32 object-cover" />
                <div className="p-3">
                  <h4 className="font-semibold text-sm">Daily Diet Planner</h4>
                  <p className="text-xs text-muted-foreground">
                    {faceScanComplete ? "Tap for personalized meals" : "Complete face scan first"}
                  </p>
                </div>
              </GlassCard>
              <GlassCard className="overflow-hidden" glowColor="pink">
                <video src="/videos/build_plate.mp4" autoPlay loop muted playsInline className="w-full h-32 object-cover" />
                <div className="p-3">
                  <h4 className="font-semibold text-sm">Build Your Plate</h4>
                  <p className="text-xs text-muted-foreground">Interactive meal builder</p>
                </div>
              </GlassCard>
            </div>

            {/* Hydration Guide Popup */}
            {showHydrationGuide && (
              <GlassCard className="p-6 animate-fade-in-up" glowColor="blue">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-bold flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-blue-500" />
                    Hydration Foods Guide
                  </h3>
                  <button 
                    onClick={() => setShowHydrationGuide(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {hydrationFoods.map((food, i) => (
                    <GlassCard key={i} className="p-3 text-center" glowColor="blue">
                      <span className="text-2xl">{food.icon}</span>
                      <h4 className="font-semibold text-sm mt-1">{food.name}</h4>
                      <p className="text-xs text-muted-foreground">{food.benefit}</p>
                    </GlassCard>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Daily Diet Planner Popup */}
            {showDailyDiet && faceScanComplete && (
              <GlassCard className="p-6 animate-fade-in-up" glowColor="pink">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-bold flex items-center gap-2">
                    <ChefHat className="w-5 h-5 text-primary" />
                    {getMealPlan().title}
                  </h3>
                  <button 
                    onClick={() => setShowDailyDiet(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Based on: Hydration {faceScanResults.hydration}% | Iron {faceScanResults.iron}% | Fatigue {faceScanResults.fatigue}%
                </p>
                <div className="space-y-3">
                  {[
                    { time: "Breakfast", ...getMealPlan().breakfast },
                    { time: "Snacks", ...getMealPlan().snacks },
                    { time: "Lunch", ...getMealPlan().lunch },
                    { time: "Dinner", ...getMealPlan().dinner },
                  ].map((meal, i) => (
                    <GlassCard key={i} className="p-4 flex items-center gap-4" glowColor="pink">
                      <span className="text-3xl">{meal.icon}</span>
                      <div>
                        <h4 className="font-semibold text-primary">{meal.time}</h4>
                        <p className="text-sm text-foreground">{meal.meal}</p>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </GlassCard>
            )}
          </TabsContent>

          {/* EXERCISES TAB */}
          <TabsContent value="exercises" className="space-y-6 animate-fade-in-up">
            <GlassCard className="p-6" glowColor={flagColors[flag].glow}>
              <h2 className="font-display text-xl font-bold mb-2 flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-primary" />
                Your AI Yoga Coach
              </h2>
              <h3 className="text-lg text-muted-foreground mb-6">{exerciseContent[flag].title}</h3>

              {/* Yoga Poses Grid */}
              <div className="grid gap-4">
                {exerciseContent[flag].poses.map((pose, i) => (
                  <GlassCard 
                    key={i} 
                    className="p-4 flex items-center gap-4"
                    glowColor="pink"
                  >
                    {/* Vector Yoga Pose Illustration */}
                    <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-violet-100 to-purple-50 border-2 border-violet-300 flex items-center justify-center relative overflow-hidden shadow-lg">
                      <div className="absolute inset-0 bg-gradient-to-t from-violet-200/30 to-transparent" />
                      <div className="w-14 h-14">
                        {yogaPoseSvg[pose.name] || (
                          <svg viewBox="0 0 60 60" className="w-full h-full">
                            <circle cx="30" cy="15" r="6" fill="hsl(270, 50%, 40%)" />
                            <path d="M30 21 L30 38" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
                            <path d="M30 28 L20 35" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
                            <path d="M30 28 L40 35" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
                            <path d="M30 38 L20 52" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
                            <path d="M30 38 L40 52" stroke="hsl(270, 50%, 40%)" strokeWidth="2.5" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{pose.name}</h4>
                      <p className="text-sm text-muted-foreground">{pose.benefits}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">{pose.duration}</span>
                    </div>
                  </GlassCard>
                ))}
              </div>

              {/* Special Button for Red Flag */}
              {flag === "red" && exerciseContent.red.specialButton && (
                <Button 
                  className="w-full mt-6 bg-gradient-to-r from-rose-dark to-coral text-white shadow-button"
                  onClick={() => toast.success("Starting 7-minute PCOS flow!")}
                >
                  <Activity className="w-4 h-4 mr-2" />
                  {exerciseContent.red.specialButton}
                </Button>
              )}

              {/* Breathing Animation Overlay for Green */}
              {flag === "green" && (
                <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-teal/10 to-blue-100/50 text-center">
                  <div className="w-20 h-20 mx-auto rounded-full bg-teal/20 flex items-center justify-center animate-pulse-ring">
                    <span className="text-teal font-display text-sm">Breathe</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Deep breathing helps relieve cramps</p>
                </div>
              )}

              {/* Pelvic Circulation Animation for Red */}
              {flag === "red" && (
                <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-rose-light/50 to-coral/20 text-center">
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-rose-medium/50 animate-pulse-ring" />
                    <div className="absolute inset-2 rounded-full border-2 border-coral/50 animate-pulse-ring" style={{ animationDelay: "0.5s" }} />
                    <div className="absolute inset-4 rounded-full bg-rose-medium/20 flex items-center justify-center">
                      <Heart className="w-8 h-8 text-rose-dark animate-heartbeat" />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Improving pelvic circulation</p>
                </div>
              )}
            </GlassCard>
          </TabsContent>

          {/* DIAGNOSIS TAB */}
          <TabsContent value="diagnosis" className="space-y-6 animate-fade-in-up">
            <GlassCard className="p-6" glowColor={flagColors[flag].glow}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  {diagnosisContent[flag].title}
                </h2>
                {flag === "red" && diagnosisContent.red.badge && (
                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium border border-red-300 animate-pulse">
                    {diagnosisContent.red.badge}
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {diagnosisContent[flag].items.map((item, i) => (
                  <GlassCard 
                    key={i} 
                    className={cn(
                      "p-4 flex items-start gap-4",
                      item.type === "critical" && "border-red-300 bg-red-50/50",
                      item.type === "urgent" && "border-orange-300 bg-orange-50/50",
                      item.type === "warning" && "border-yellow-300 bg-yellow-50/50"
                    )}
                    glowColor={item.type === "critical" || item.type === "urgent" ? "red" : item.type === "warning" ? "yellow" : "pink"}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      item.type === "critical" || item.type === "urgent" ? "bg-red-100" : 
                      item.type === "warning" ? "bg-yellow-100" : "bg-rose-light"
                    )}>
                      <item.icon className={cn(
                        "w-5 h-5",
                        item.type === "critical" || item.type === "urgent" ? "text-red-600" :
                        item.type === "warning" ? "text-yellow-600" : "text-primary"
                      )} />
                    </div>
                    <div className="flex-1">
                      <p className="text-foreground">{item.text}</p>
                    </div>
                  </GlassCard>
                ))}
              </div>

              {/* Find Gynecologist Button for Red Flag */}
              {flag === "red" && (
                <Button 
                  onClick={() => setActiveTab("doctor")}
                  className="w-full mt-6 bg-gradient-to-r from-red-500 to-rose-dark text-white shadow-lg"
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  Find Gynecologist Near You
                </Button>
              )}
            </GlassCard>

            {/* AI Chatbot Bubble */}
            <div className="fixed bottom-6 right-6 z-50">
              <button 
                onClick={() => toast.info("AI Health Assistant coming soon!")}
                className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400 text-white shadow-lg flex items-center justify-center animate-float"
                style={{ boxShadow: "0 0 30px hsl(200, 80%, 60%, 0.5)" }}
              >
                <MessageCircle className="w-6 h-6" />
              </button>
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
            </div>
          </TabsContent>

          {/* CALL DOCTOR TAB */}
          <TabsContent value="doctor" className="space-y-6 animate-fade-in-up">
            <GlassCard className="p-6" glowColor="blue">
              <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-500" />
                Gynecologists Near You
              </h2>

              {/* Map Preview */}
              <div className="relative h-48 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-50 mb-6 overflow-hidden">
                <div className="absolute inset-0 opacity-30">
                  {/* Grid pattern for map feel */}
                  <div className="w-full h-full" style={{ 
                    backgroundImage: "linear-gradient(hsl(200, 50%, 80%) 1px, transparent 1px), linear-gradient(90deg, hsl(200, 50%, 80%) 1px, transparent 1px)",
                    backgroundSize: "20px 20px"
                  }} />
                </div>
                
                {/* Map pins */}
                {doctors.map((doc, i) => (
                  <div 
                    key={i}
                    className={cn(
                      "absolute w-8 h-8 rounded-full flex items-center justify-center animate-float",
                      doc.recommended 
                        ? "bg-red-500 shadow-[0_0_20px_hsl(0,70%,60%)]" 
                        : "bg-blue-500 shadow-[0_0_15px_hsl(200,80%,60%)]"
                    )}
                    style={{ 
                      left: `${20 + i * 30}%`, 
                      top: `${30 + (i % 2) * 25}%`,
                      animationDelay: `${i * 0.2}s`
                    }}
                  >
                    <MapPin className="w-4 h-4 text-white" />
                  </div>
                ))}

                <div className="absolute bottom-2 left-2 px-2 py-1 bg-white/80 backdrop-blur-sm rounded-lg text-xs text-muted-foreground">
                  GPS-based results
                </div>
              </div>

              {/* Doctor Cards */}
              <div className="space-y-4">
                {doctors.map((doctor, i) => (
                  <GlassCard 
                    key={i} 
                    className={cn(
                      "p-4",
                      doctor.recommended && "border-red-300"
                    )}
                    glowColor={doctor.recommended ? "red" : "pink"}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">{doctor.name}</h3>
                          {doctor.recommended && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-medium animate-pulse">
                              Recommended
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{doctor.hospital}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            {doctor.distance}
                          </span>
                          <span className="flex items-center gap-1 text-amber-600">
                            <Star className="w-3 h-3 fill-current" />
                            {doctor.rating}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button 
                          size="sm"
                          onClick={() => window.open(`tel:${doctor.phone.replace(/\s/g, '')}`)}
                          className="bg-gradient-to-r from-green-400 to-emerald-500 text-white"
                        >
                          <Phone className="w-3 h-3 mr-1" />
                          Call
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => toast.success(`Booking with ${doctor.name}...`)}
                        >
                          Book
                        </Button>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </GlassCard>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default NextActions;
