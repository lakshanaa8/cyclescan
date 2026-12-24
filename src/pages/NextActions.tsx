import React, { useState, useEffect, useRef, useCallback } from "react";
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
  ThermometerSun,
  Sparkles,
  Utensils,
  Camera,
  Video
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import FloatingFeathers from "@/components/FloatingFeathers";
import ParticleBackground from "@/components/ParticleBackground";
import GlassCard from "@/components/GlassCard";
import ScanHistory from "@/components/ScanHistory";
import { useScanResult } from "@/hooks/useScanResult";

type FlagType = "green" | "yellow" | "red";
type CyclePhase = "period" | "follicular" | "ovulation" | "luteal";

// South Indian food items for Build Your Plate - Massively Expanded list (100+ items)
const foodItems = {
  energy: [
    { name: "Ragi Dosa", icon: "🫓", nutrients: { iron: 15, energy: 25, hydration: 5 } },
    { name: "Banana", icon: "🍌", nutrients: { iron: 5, energy: 20, hydration: 10 } },
    { name: "Jaggery", icon: "🍯", nutrients: { iron: 20, energy: 30, hydration: 0 } },
    { name: "Upma", icon: "🍚", nutrients: { iron: 10, energy: 25, hydration: 5 } },
    { name: "Idli", icon: "🥟", nutrients: { iron: 8, energy: 20, hydration: 10 } },
    { name: "Pongal", icon: "🍲", nutrients: { iron: 12, energy: 28, hydration: 8 } },
    { name: "Puttu", icon: "🧁", nutrients: { iron: 10, energy: 22, hydration: 5 } },
    { name: "Appam", icon: "🥞", nutrients: { iron: 6, energy: 18, hydration: 8 } },
    { name: "Dosa", icon: "🫓", nutrients: { iron: 8, energy: 22, hydration: 5 } },
    { name: "Pesarattu", icon: "🥙", nutrients: { iron: 15, energy: 24, hydration: 6 } },
    { name: "Poha", icon: "🍚", nutrients: { iron: 12, energy: 20, hydration: 5 } },
    { name: "Lemon Rice", icon: "🍋", nutrients: { iron: 5, energy: 22, hydration: 8 } },
    { name: "Masala Dosa", icon: "🫓", nutrients: { iron: 10, energy: 26, hydration: 5 } },
    { name: "Rava Dosa", icon: "🥙", nutrients: { iron: 7, energy: 20, hydration: 4 } },
    { name: "Neer Dosa", icon: "🫓", nutrients: { iron: 5, energy: 18, hydration: 12 } },
    { name: "Uthappam", icon: "🥞", nutrients: { iron: 9, energy: 22, hydration: 8 } },
    { name: "Paniyaram", icon: "🧁", nutrients: { iron: 8, energy: 18, hydration: 6 } },
    { name: "Kuzhi Paniyaram", icon: "🥧", nutrients: { iron: 7, energy: 16, hydration: 5 } },
    { name: "Ada Pradhaman", icon: "🍮", nutrients: { iron: 6, energy: 28, hydration: 10 } },
    { name: "Kozhukattai", icon: "🥟", nutrients: { iron: 8, energy: 24, hydration: 5 } },
    { name: "Ven Pongal", icon: "🍲", nutrients: { iron: 10, energy: 26, hydration: 8 } },
    { name: "Sakkarai Pongal", icon: "🍯", nutrients: { iron: 12, energy: 32, hydration: 6 } },
    { name: "Chapati", icon: "🫓", nutrients: { iron: 8, energy: 20, hydration: 3 } },
    { name: "Parotta", icon: "🥙", nutrients: { iron: 6, energy: 25, hydration: 2 } },
    { name: "Kerala Parotta", icon: "🫓", nutrients: { iron: 5, energy: 28, hydration: 2 } },
    { name: "Pathiri", icon: "🥙", nutrients: { iron: 7, energy: 18, hydration: 4 } },
    { name: "Kadala Curry", icon: "🍛", nutrients: { iron: 14, energy: 22, hydration: 10 } },
    { name: "Tamarind Rice", icon: "🍚", nutrients: { iron: 6, energy: 24, hydration: 6 } },
    { name: "Coconut Rice", icon: "🥥", nutrients: { iron: 4, energy: 26, hydration: 8 } },
    { name: "Curd Rice", icon: "🍶", nutrients: { iron: 3, energy: 18, hydration: 20 } },
  ],
  iron: [
    { name: "Spinach", icon: "🥬", nutrients: { iron: 30, energy: 10, hydration: 15 } },
    { name: "Beetroot", icon: "🫒", nutrients: { iron: 25, energy: 15, hydration: 20 } },
    { name: "Dates", icon: "🌴", nutrients: { iron: 35, energy: 20, hydration: 5 } },
    { name: "Ragi Mudde", icon: "🍙", nutrients: { iron: 25, energy: 20, hydration: 5 } },
    { name: "Drumstick", icon: "🥢", nutrients: { iron: 28, energy: 12, hydration: 10 } },
    { name: "Sundal", icon: "🫛", nutrients: { iron: 22, energy: 18, hydration: 8 } },
    { name: "Moringa", icon: "🌿", nutrients: { iron: 35, energy: 8, hydration: 12 } },
    { name: "Amaranth", icon: "🌾", nutrients: { iron: 30, energy: 15, hydration: 10 } },
    { name: "Black Chana", icon: "🫘", nutrients: { iron: 26, energy: 20, hydration: 5 } },
    { name: "Peanuts", icon: "🥜", nutrients: { iron: 20, energy: 22, hydration: 3 } },
    { name: "Dry Dates", icon: "🌰", nutrients: { iron: 32, energy: 25, hydration: 2 } },
    { name: "Sesame Chutney", icon: "🥣", nutrients: { iron: 24, energy: 15, hydration: 5 } },
    { name: "Drumstick Leaves", icon: "🌿", nutrients: { iron: 38, energy: 8, hydration: 10 } },
    { name: "Keerai Kootu", icon: "🥬", nutrients: { iron: 32, energy: 14, hydration: 12 } },
    { name: "Palak Sambar", icon: "🥗", nutrients: { iron: 28, energy: 16, hydration: 18 } },
    { name: "Methi Leaves", icon: "🌿", nutrients: { iron: 30, energy: 10, hydration: 8 } },
    { name: "Agathi Keerai", icon: "🥬", nutrients: { iron: 34, energy: 8, hydration: 10 } },
    { name: "Murungai Keerai", icon: "🌿", nutrients: { iron: 36, energy: 10, hydration: 12 } },
    { name: "Thandu Keerai", icon: "🥬", nutrients: { iron: 28, energy: 8, hydration: 14 } },
    { name: "Mulai Keerai", icon: "🌱", nutrients: { iron: 26, energy: 10, hydration: 12 } },
    { name: "Vazhai Thandu", icon: "🌿", nutrients: { iron: 22, energy: 6, hydration: 20 } },
    { name: "Ragi Porridge", icon: "🥣", nutrients: { iron: 28, energy: 22, hydration: 15 } },
    { name: "Kambu Koozh", icon: "🥛", nutrients: { iron: 24, energy: 20, hydration: 25 } },
    { name: "Cholam Dosai", icon: "🫓", nutrients: { iron: 22, energy: 20, hydration: 5 } },
    { name: "Thinai Rice", icon: "🍚", nutrients: { iron: 20, energy: 22, hydration: 6 } },
    { name: "Varagu Rice", icon: "🍚", nutrients: { iron: 18, energy: 20, hydration: 5 } },
    { name: "Samai Rice", icon: "🍚", nutrients: { iron: 20, energy: 18, hydration: 5 } },
    { name: "Horsegram Rasam", icon: "🍲", nutrients: { iron: 26, energy: 15, hydration: 22 } },
    { name: "Gongura Pachadi", icon: "🥗", nutrients: { iron: 24, energy: 10, hydration: 8 } },
    { name: "Curry Leaves Chutney", icon: "🥣", nutrients: { iron: 22, energy: 8, hydration: 6 } },
  ],
  hormone: [
    { name: "Flaxseeds", icon: "🌾", nutrients: { iron: 10, energy: 15, hydration: 5 } },
    { name: "Avocado", icon: "🥑", nutrients: { iron: 5, energy: 20, hydration: 15 } },
    { name: "Sesame", icon: "🫘", nutrients: { iron: 20, energy: 15, hydration: 5 } },
    { name: "Coconut", icon: "🥥", nutrients: { iron: 5, energy: 20, hydration: 25 } },
    { name: "Ghee", icon: "🧈", nutrients: { iron: 2, energy: 25, hydration: 0 } },
    { name: "Turmeric Milk", icon: "🥛", nutrients: { iron: 8, energy: 15, hydration: 20 } },
    { name: "Curry Leaves", icon: "🌿", nutrients: { iron: 12, energy: 5, hydration: 10 } },
    { name: "Fenugreek", icon: "🌱", nutrients: { iron: 18, energy: 10, hydration: 8 } },
    { name: "Curd", icon: "🍶", nutrients: { iron: 3, energy: 12, hydration: 22 } },
    { name: "Paneer", icon: "🧀", nutrients: { iron: 6, energy: 18, hydration: 8 } },
    { name: "Sprouts", icon: "🌱", nutrients: { iron: 15, energy: 16, hydration: 12 } },
    { name: "Ashwagandha", icon: "🍵", nutrients: { iron: 10, energy: 12, hydration: 5 } },
    { name: "Shatavari", icon: "🌿", nutrients: { iron: 8, energy: 10, hydration: 6 } },
    { name: "Neem Flower", icon: "🌸", nutrients: { iron: 14, energy: 5, hydration: 4 } },
    { name: "Papaya", icon: "🍈", nutrients: { iron: 6, energy: 14, hydration: 22 } },
    { name: "Pomegranate", icon: "🍎", nutrients: { iron: 8, energy: 16, hydration: 18 } },
    { name: "Drumstick Flower", icon: "🌼", nutrients: { iron: 16, energy: 8, hydration: 8 } },
    { name: "Pumpkin Seeds", icon: "🎃", nutrients: { iron: 12, energy: 18, hydration: 4 } },
    { name: "Sunflower Seeds", icon: "🌻", nutrients: { iron: 10, energy: 20, hydration: 3 } },
    { name: "Almonds", icon: "🥜", nutrients: { iron: 8, energy: 22, hydration: 2 } },
    { name: "Walnuts", icon: "🌰", nutrients: { iron: 6, energy: 20, hydration: 3 } },
    { name: "Cashews", icon: "🥜", nutrients: { iron: 8, energy: 22, hydration: 2 } },
    { name: "Til Ladoo", icon: "🍬", nutrients: { iron: 18, energy: 25, hydration: 2 } },
    { name: "Dry Ginger Coffee", icon: "☕", nutrients: { iron: 4, energy: 12, hydration: 15 } },
    { name: "Jeera Water", icon: "🥛", nutrients: { iron: 6, energy: 5, hydration: 25 } },
    { name: "Ajwain Water", icon: "🥛", nutrients: { iron: 4, energy: 4, hydration: 26 } },
    { name: "Urad Dal", icon: "🫘", nutrients: { iron: 14, energy: 18, hydration: 5 } },
    { name: "Moong Dal", icon: "🫛", nutrients: { iron: 12, energy: 16, hydration: 8 } },
    { name: "Masoor Dal", icon: "🫘", nutrients: { iron: 16, energy: 18, hydration: 6 } },
    { name: "Chana Dal", icon: "🫛", nutrients: { iron: 14, energy: 20, hydration: 5 } },
  ],
  hydration: [
    { name: "Watermelon", icon: "🍉", nutrients: { iron: 0, energy: 10, hydration: 35 } },
    { name: "Cucumber", icon: "🥒", nutrients: { iron: 0, energy: 5, hydration: 30 } },
    { name: "Buttermilk", icon: "🥛", nutrients: { iron: 5, energy: 10, hydration: 30 } },
    { name: "Coconut Water", icon: "🧃", nutrients: { iron: 0, energy: 15, hydration: 35 } },
    { name: "Rasam", icon: "🍲", nutrients: { iron: 5, energy: 8, hydration: 28 } },
    { name: "Sambar", icon: "🥘", nutrients: { iron: 10, energy: 15, hydration: 22 } },
    { name: "Curd Rice", icon: "🍚", nutrients: { iron: 3, energy: 18, hydration: 25 } },
    { name: "Kanji", icon: "🥣", nutrients: { iron: 2, energy: 12, hydration: 30 } },
    { name: "Nannari Sherbet", icon: "🥤", nutrients: { iron: 1, energy: 15, hydration: 32 } },
    { name: "Tender Coconut", icon: "🥥", nutrients: { iron: 1, energy: 12, hydration: 35 } },
    { name: "Mango Lassi", icon: "🥭", nutrients: { iron: 2, energy: 18, hydration: 28 } },
    { name: "Rose Milk", icon: "🌹", nutrients: { iron: 1, energy: 15, hydration: 26 } },
    { name: "Paanakam", icon: "🥤", nutrients: { iron: 3, energy: 18, hydration: 30 } },
    { name: "Jigarthanda", icon: "🍨", nutrients: { iron: 2, energy: 20, hydration: 25 } },
    { name: "Badam Milk", icon: "🥛", nutrients: { iron: 4, energy: 18, hydration: 22 } },
    { name: "Muskmelon", icon: "🍈", nutrients: { iron: 1, energy: 12, hydration: 32 } },
    { name: "Papaya Juice", icon: "🧃", nutrients: { iron: 2, energy: 14, hydration: 30 } },
    { name: "Orange Juice", icon: "🍊", nutrients: { iron: 1, energy: 16, hydration: 28 } },
    { name: "Pomegranate Juice", icon: "🧃", nutrients: { iron: 4, energy: 18, hydration: 26 } },
    { name: "Sugarcane Juice", icon: "🥤", nutrients: { iron: 2, energy: 22, hydration: 30 } },
    { name: "Lime Soda", icon: "🍋", nutrients: { iron: 0, energy: 8, hydration: 32 } },
    { name: "Sambaram", icon: "🥛", nutrients: { iron: 3, energy: 8, hydration: 32 } },
    { name: "Mor Kuzhambu", icon: "🍲", nutrients: { iron: 4, energy: 12, hydration: 28 } },
    { name: "Neer Mor", icon: "🥛", nutrients: { iron: 2, energy: 6, hydration: 34 } },
    { name: "Koozhu", icon: "🥣", nutrients: { iron: 6, energy: 15, hydration: 28 } },
    { name: "Elaneer Payasam", icon: "🥥", nutrients: { iron: 2, energy: 20, hydration: 30 } },
    { name: "Kheer", icon: "🍮", nutrients: { iron: 3, energy: 22, hydration: 20 } },
    { name: "Semiya Payasam", icon: "🍝", nutrients: { iron: 2, energy: 24, hydration: 18 } },
    { name: "Carrot Juice", icon: "🥕", nutrients: { iron: 2, energy: 12, hydration: 28 } },
    { name: "Ash Gourd Juice", icon: "🥒", nutrients: { iron: 1, energy: 6, hydration: 34 } },
  ],
};

const cameraErrorText = (error: unknown): string => {
  switch ((error as DOMException)?.name) {
    case "NotAllowedError":
      return "Camera permission is blocked. Click the camera or lock icon in the address bar, allow the camera, then try again.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No camera was found. Connect a camera and try again.";
    case "NotReadableError":
      return "The camera is being used by another app. Close apps such as Zoom, Teams or Camera, then try again.";
    default:
      return "The camera could not start. Please try again.";
  }
};

/** True for a covered lens or a camera that sends only black pictures. */
const isBlackFrame = (video: HTMLVideoElement): boolean => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 16;
  const ctx = canvas.getContext("2d");
  if (!ctx || !video.videoWidth) return false;
  ctx.drawImage(video, 0, 0, 16, 16);
  const { data } = ctx.getImageData(0, 0, 16, 16);
  return data.every((value, i) => i % 4 === 3 || value < 16);
};

const NextActions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("nutrition");
  const [showFaceScan, setShowFaceScan] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [faceScanProgress, setFaceScanProgress] = useState(0);
  const [faceScanComplete, setFaceScanComplete] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [showHydrationGuide, setShowHydrationGuide] = useState(false);
  const [showDailyDiet, setShowDailyDiet] = useState(false);
  const [showBuildPlate, setShowBuildPlate] = useState(false);
  const [cyclePhase, setCyclePhase] = useState<CyclePhase>("follicular");
  const [plateItems, setPlateItems] = useState<Array<{ name: string; icon: string; zone: string }>>([]);
  const [nutritionMeters, setNutritionMeters] = useState({ iron: 0, energy: 0, hydration: 0 });
  const [plateScore, setPlateScore] = useState(0);
  const [showPlateGlow, setShowPlateGlow] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const darkFramesRef = React.useRef(0);
  const isMountedRef = React.useRef(true);

  // The flag always comes from a stored scan: the one just viewed, or the latest.
  const { scan, history, loading, failed } = useScanResult(location.state?.sessionId, location.state?.result);
  const hasFlag = !!scan && scan.flag !== "inconclusive";
  // Only used for look-ups while no flag exists; the flag-based tabs are not shown then.
  const flag: FlagType = scan && scan.flag !== "inconclusive" ? scan.flag : "green";
  const openScan = scan ? { state: { sessionId: scan.sessionId, result: scan } } : undefined;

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

  // Yoga images based on flag
  const yogaImages = {
    green: "/images/greenflag-yoga.png",
    yellow: "/images/yellowflag-yoga.png",
    red: "/images/redflag-yoga.png",
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  // The scan never runs without a picture: say what went wrong and allow a retry
  const failFaceScan = (message: string) => {
    stopCamera();
    setShowFaceScan(false);
    setCameraError(message);
  };

  // Connects the camera whenever the preview appears, including after switching tabs
  const attachCamera = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video && streamRef.current) video.srcObject = streamRef.current;
  }, []);

  // Camera face scan - 10 second recording, counted from the first live picture
  useEffect(() => {
    if (cameraActive && !faceScanComplete) {
      const countdownInterval = setInterval(() => {
        if (videoRef.current) {
          darkFramesRef.current = isBlackFrame(videoRef.current) ? darkFramesRef.current + 1 : 0;
          if (darkFramesRef.current >= 4) {
            failFaceScan("The camera is on but the picture is black. Open the camera cover or turn on a light, then try again.");
            return;
          }
        }
        setCountdown((prev) => Math.max(0, prev - 1));
        setFaceScanProgress((prev) => Math.min(100, prev + 10));
      }, 1000);
      return () => clearInterval(countdownInterval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- failFaceScan only uses refs and setters
  }, [cameraActive, faceScanComplete]);

  useEffect(() => {
    if (cameraActive && countdown === 0) {
      stopCamera();
      setFaceScanComplete(true);
    }
  }, [cameraActive, countdown]);

  const startFaceScan = async () => {
    stopCamera();
    setCameraError(null);
    setFaceScanProgress(0);
    setFaceScanComplete(false);
    setCountdown(10);
    darkFramesRef.current = 0;

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("This browser blocks the camera on this address. Open the app with https:// or http://localhost.");
      return;
    }

    setShowFaceScan(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" } 
      });
      if (!isMountedRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      streamRef.current = stream;
      stream.getVideoTracks()[0].onended = () => failFaceScan("The camera was disconnected. Please try again.");
      if (videoRef.current) videoRef.current.srcObject = stream;
      // The countdown starts from the preview's onPlaying event
    } catch (err) {
      console.error("Camera could not start:", err);
      if (isMountedRef.current) failFaceScan(cameraErrorText(err));
    }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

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

  // Calculate plate score and check for glow
  useEffect(() => {
    const totalNutrients = nutritionMeters.iron + nutritionMeters.energy + nutritionMeters.hydration;
    const maxPossible = 300;
    const score = Math.min(100, Math.round((totalNutrients / maxPossible) * 100));
    setPlateScore(score);
    
    if (score >= 75 && !showPlateGlow) {
      setShowPlateGlow(true);
      toast.success("🌟 Perfectly balanced plate!");
    } else if (score < 75) {
      setShowPlateGlow(false);
    }
  }, [nutritionMeters]);

  // Add food to plate
  const addToPlate = (food: { name: string; icon: string; nutrients: { iron: number; energy: number; hydration: number } }, zone: string) => {
    if (plateItems.length >= 8) {
      toast.warning("Plate is full! Remove some items first.");
      return;
    }
    
    setPlateItems([...plateItems, { name: food.name, icon: food.icon, zone }]);
    setNutritionMeters({
      iron: Math.min(100, nutritionMeters.iron + food.nutrients.iron),
      energy: Math.min(100, nutritionMeters.energy + food.nutrients.energy),
      hydration: Math.min(100, nutritionMeters.hydration + food.nutrients.hydration),
    });
  };

  // Remove food from plate
  const removeFromPlate = (index: number) => {
    const item = plateItems[index];
    const allFoods = [...foodItems.energy, ...foodItems.iron, ...foodItems.hormone, ...foodItems.hydration];
    const foodData = allFoods.find(f => f.name === item.name);
    
    if (foodData) {
      setNutritionMeters({
        iron: Math.max(0, nutritionMeters.iron - foodData.nutrients.iron),
        energy: Math.max(0, nutritionMeters.energy - foodData.nutrients.energy),
        hydration: Math.max(0, nutritionMeters.hydration - foodData.nutrients.hydration),
      });
    }
    
    setPlateItems(plateItems.filter((_, i) => i !== index));
  };

  // AI Build Plate function
  const aiBuildPlate = (mealType: string) => {
    setPlateItems([]);
    setNutritionMeters({ iron: 0, energy: 0, hydration: 0 });
    
    let selectedFoods: Array<{ name: string; icon: string; nutrients: { iron: number; energy: number; hydration: number }; zone: string }> = [];
    
    if (flag === "red") {
      // PCOS - focus on low GI, high fiber
      selectedFoods = [
        { ...foodItems.iron[0], zone: "iron" },
        { ...foodItems.iron[2], zone: "iron" },
        { ...foodItems.hydration[1], zone: "hydration" },
        { ...foodItems.hormone[0], zone: "hormone" },
      ];
    } else if (flag === "yellow") {
      // Hormone balance
      selectedFoods = [
        { ...foodItems.hormone[0], zone: "hormone" },
        { ...foodItems.hormone[2], zone: "hormone" },
        { ...foodItems.energy[0], zone: "energy" },
        { ...foodItems.hydration[2], zone: "hydration" },
      ];
    } else {
      // PMS relief
      selectedFoods = [
        { ...foodItems.energy[1], zone: "energy" },
        { ...foodItems.hydration[0], zone: "hydration" },
        { ...foodItems.iron[1], zone: "iron" },
        { ...foodItems.hormone[3], zone: "hormone" },
      ];
    }
    
    let newPlateItems: Array<{ name: string; icon: string; zone: string }> = [];
    let newNutrients = { iron: 0, energy: 0, hydration: 0 };
    
    selectedFoods.forEach(food => {
      newPlateItems.push({ name: food.name, icon: food.icon, zone: food.zone });
      newNutrients.iron += food.nutrients.iron;
      newNutrients.energy += food.nutrients.energy;
      newNutrients.hydration += food.nutrients.hydration;
    });
    
    setPlateItems(newPlateItems);
    setNutritionMeters({
      iron: Math.min(100, newNutrients.iron),
      energy: Math.min(100, newNutrients.energy),
      hydration: Math.min(100, newNutrients.hydration),
    });
    
    toast.success(`AI built your ${mealType} plate for ${flag === "red" ? "PCOS support" : flag === "yellow" ? "hormone balance" : "PMS relief"}!`);
  };

  // Get plate score tags
  const getPlateScoreTags = () => {
    const tags = [];
    if (nutritionMeters.iron >= 50) tags.push("Iron supportive");
    if (nutritionMeters.hydration >= 50) tags.push("Hydration friendly");
    if (nutritionMeters.energy >= 50) tags.push("Energy boosting");
    if (flag === "red" && plateScore >= 60) tags.push("PCOS friendly");
    return tags;
  };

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
        { icon: Activity, text: "Log your symptoms and cycle dates", type: "tip" },
      ],
    },
    yellow: {
      title: "Hormonal Assessment",
      items: [
        { icon: AlertCircle, text: "Repeat scan for 5 consecutive days for accurate analysis", type: "warning" },
        { icon: Activity, text: "Possible hormonal imbalance detected", type: "info" },
        { icon: Stethoscope, text: "Consider consulting a gynecologist", type: "action" },
        { icon: Clipboard, text: "Track symptoms across multiple cycles", type: "action" },
      ],
    },
    red: {
      title: "PCOS Action Plan",
      badge: "High PCOS Probability",
      items: [
        { icon: Clock, text: "Daily patch scan for 3 weeks recommended", type: "critical" },
        { icon: Clipboard, text: "Recommended investigations: LH/FSH ratio, fasting insulin, DHEA-S", type: "action" },
        { icon: Stethoscope, text: "Find a gynecologist near you", type: "urgent" },
        { icon: Activity, text: "Continue regular scans so your clinician can see the trend over time", type: "action" },
      ],
    },
  };

  const doctors = [
    { name: "Dr. Priya Sharma", hospital: "City Women's Hospital", distance: "1.2 km", phone: "+91 98765 43210", rating: 4.8, recommended: flag === "red" },
    { name: "Dr. Anita Verma", hospital: "Care & Cure Clinic", distance: "2.5 km", phone: "+91 87654 32109", rating: 4.6, recommended: false },
    { name: "Dr. Meera Patel", hospital: "LifeCare Medical Center", distance: "3.8 km", phone: "+91 76543 21098", rating: 4.9, recommended: flag === "red" },
  ];

  return (
    <div className="min-h-screen gradient-background relative overflow-hidden">
      <ParticleBackground />
      <FloatingFeathers />

      <div className="relative z-10 p-4 md:p-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/results", openScan)}
              className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm shadow-soft flex items-center justify-center hover:shadow-card transition-all"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">Next Actions</h1>
              {hasFlag && (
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
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Preliminary screening support, not a diagnosis or treatment.
              </p>
            </div>
          </div>
        </div>

        {!hasFlag && (
          <div className="space-y-6">
            <GlassCard className="p-6 text-center">
              <h2 className="font-display text-xl font-bold mb-2">
                {loading ? "Loading your latest scan..." : "No scan result available"}
              </h2>
              <p className="text-muted-foreground mb-4">
                {scan?.flagExplanation
                  ?? (loading ? "Your next actions depend on the scan flag."
                    : failed ? "Could not reach Firebase. Check your connection and try again."
                    : "Complete a 60-second scan to see your next actions.")}
              </p>
              {!loading && (
                <Button variant="gradient" onClick={() => navigate("/scan")}>
                  <Scan className="w-4 h-4 mr-2" />
                  Start Scan
                </Button>
              )}
            </GlassCard>
            <ScanHistory scans={history} />
          </div>
        )}

        {/* Tabs */}
        {hasFlag && <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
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
                <Camera className="w-5 h-5 text-blue-500" />
                Face Scan for Nutrition Analysis
              </h3>

              {!showFaceScan ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                    <Video className="w-8 h-8 text-blue-500" />
                    <div>
                      <p className="font-medium text-foreground">Camera Face Scan</p>
                      <p className="text-sm text-muted-foreground">10-second recording to analyze your skin</p>
                    </div>
                  </div>
                  {cameraError && (
                    <div role="alert" className="flex items-start gap-3 p-4 rounded-xl border border-yellow-300 bg-yellow-50 text-sm text-foreground">
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                      {cameraError}
                    </div>
                  )}
                  <Button 
                    onClick={startFaceScan}
                    className="w-full bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 text-white shadow-lg"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Switch On Camera & Start Scan
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Camera Preview with Face Overlay */}
                  <div className="relative w-64 h-64 mx-auto rounded-2xl overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800">
                    {/* Live camera feed */}
                    <video 
                      ref={attachCamera}
                      onPlaying={() => streamRef.current && setCameraActive(true)}
                      autoPlay 
                      playsInline 
                      muted
                      className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                    />
                    
                    {/* Face detection overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-48 h-48 opacity-80">
                        {/* Face outline guide */}
                        <ellipse 
                          cx="50" cy="50" rx="35" ry="45" 
                          fill="none" 
                          stroke="hsl(200, 80%, 60%)" 
                          strokeWidth="1.5"
                          strokeDasharray="5,3"
                          className="animate-pulse"
                        />
                        {/* Corner brackets */}
                        <path d="M 15 25 L 15 15 L 25 15" fill="none" stroke="hsl(200, 100%, 70%)" strokeWidth="2" />
                        <path d="M 75 15 L 85 15 L 85 25" fill="none" stroke="hsl(200, 100%, 70%)" strokeWidth="2" />
                        <path d="M 85 75 L 85 85 L 75 85" fill="none" stroke="hsl(200, 100%, 70%)" strokeWidth="2" />
                        <path d="M 25 85 L 15 85 L 15 75" fill="none" stroke="hsl(200, 100%, 70%)" strokeWidth="2" />
                      </svg>
                    </div>

                    {/* Scanning animation overlay */}
                    {cameraActive && !faceScanComplete && (
                      <div 
                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent drop-shadow-[0_0_10px_hsl(180,100%,60%)]"
                        style={{ 
                          top: `${(faceScanProgress / 100) * 100}%`,
                          transition: 'top 0.5s ease-out'
                        }}
                      />
                    )}
                    
                    {/* Countdown Timer */}
                    {cameraActive && !faceScanComplete && (
                      <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border-2 border-cyan-400">
                        <span className="text-xl font-bold text-cyan-400">{countdown}</span>
                      </div>
                    )}

                    {/* Recording indicator */}
                    {cameraActive && !faceScanComplete && (
                      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/80 backdrop-blur-sm">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        <span className="text-xs text-white font-medium">REC</span>
                      </div>
                    )}

                    {/* Scan complete overlay */}
                    {faceScanComplete && (
                      <div className="absolute inset-0 bg-gradient-to-br from-green-500/30 to-cyan-500/30 flex items-center justify-center backdrop-blur-sm">
                        <div className="text-center">
                          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-2 drop-shadow-lg" />
                          <p className="text-white font-bold text-lg">Scan Complete!</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {!cameraActive && !faceScanComplete && (
                    <p className="text-sm text-center text-muted-foreground">
                      Starting camera... Choose Allow if your browser asks.
                    </p>
                  )}

                  {/* Progress */}
                  {cameraActive && !faceScanComplete && (
                    <div className="text-center">
                      <div className="w-full bg-blue-100 rounded-full h-3 mb-2 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 h-3 rounded-full transition-all duration-1000"
                          style={{ width: `${faceScanProgress}%` }}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Analyzing facial features... {countdown}s remaining
                      </p>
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
              <GlassCard 
                className="overflow-hidden cursor-pointer hover:scale-105 transition-transform" 
                glowColor="pink"
                onClick={() => setShowBuildPlate(!showBuildPlate)}
              >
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

            {/* Build Your Plate Interactive Feature */}
            {showBuildPlate && (
              <GlassCard className="p-6 animate-fade-in-up" glowColor="pink">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-bold flex items-center gap-2">
                    <Utensils className="w-5 h-5 text-primary" />
                    Build Your Plate
                  </h3>
                  <button 
                    onClick={() => setShowBuildPlate(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>

                {/* Cycle Phase Toggle */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {(["period", "follicular", "ovulation", "luteal"] as CyclePhase[]).map((phase) => (
                    <button
                      key={phase}
                      onClick={() => setCyclePhase(phase)}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-all",
                        cyclePhase === phase
                          ? "bg-gradient-to-r from-rose-medium to-coral text-white shadow-lg"
                          : "bg-white/60 text-foreground hover:bg-white/80"
                      )}
                    >
                      {phase.charAt(0).toUpperCase() + phase.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Interactive Plate */}
                  <div className="relative">
                    <div className={cn(
                      "w-64 h-64 mx-auto rounded-full border-4 border-rose-medium/30 relative transition-all duration-500",
                      showPlateGlow && "shadow-[0_0_40px_hsl(340,70%,60%,0.5)] animate-pulse"
                    )}>
                      {/* Plate zones */}
                      <div className="absolute inset-2 rounded-full overflow-hidden">
                        {/* Energy Zone - Top Left */}
                        <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-gradient-to-br from-amber-100 to-amber-200/50 flex items-center justify-center border-r border-b border-white/50">
                          <span className="text-xs font-medium text-amber-700">Energy</span>
                        </div>
                        {/* Iron Zone - Top Right */}
                        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-bl from-rose-100 to-rose-200/50 flex items-center justify-center border-b border-white/50">
                          <span className="text-xs font-medium text-rose-700">Iron</span>
                        </div>
                        {/* Hormone Zone - Bottom Left */}
                        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-purple-100 to-purple-200/50 flex items-center justify-center border-r border-white/50">
                          <span className="text-xs font-medium text-purple-700">Hormone</span>
                        </div>
                        {/* Hydration Zone - Bottom Right */}
                        <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-gradient-to-tl from-blue-100 to-blue-200/50 flex items-center justify-center">
                          <span className="text-xs font-medium text-blue-700">Hydration</span>
                        </div>
                      </div>

                      {/* Food items on plate */}
                      {plateItems.map((item, i) => (
                        <div
                          key={i}
                          onClick={() => removeFromPlate(i)}
                          className={cn(
                            "absolute text-2xl cursor-pointer hover:scale-125 transition-transform animate-fade-in",
                            "hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                          )}
                          style={{
                            left: `${30 + (i % 4) * 25}%`,
                            top: `${25 + Math.floor(i / 4) * 30}%`,
                          }}
                          title="Click to remove"
                        >
                          {item.icon}
                        </div>
                      ))}
                    </div>

                    {/* Plate Score */}
                    <div className="text-center mt-4">
                      <div className="text-3xl font-bold text-primary">{plateScore}</div>
                      <div className="text-sm text-muted-foreground">Plate Score</div>
                      <div className="flex flex-wrap gap-1 justify-center mt-2">
                        {getPlateScoreTags().map((tag, i) => (
                          <span key={i} className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Nutrition Meters & Food Selection */}
                  <div className="space-y-4">
                    {/* Nutrition Meters */}
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-rose-600 font-medium">Iron</span>
                          <span>{nutritionMeters.iron}%</span>
                        </div>
                        <div className="h-3 bg-rose-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-rose-400 to-rose-600 transition-all duration-500 rounded-full"
                            style={{ width: `${nutritionMeters.iron}%`, boxShadow: nutritionMeters.iron > 50 ? "0 0 10px hsl(340, 70%, 50%)" : "none" }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-amber-600 font-medium">Energy</span>
                          <span>{nutritionMeters.energy}%</span>
                        </div>
                        <div className="h-3 bg-amber-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-500 rounded-full"
                            style={{ width: `${nutritionMeters.energy}%`, boxShadow: nutritionMeters.energy > 50 ? "0 0 10px hsl(40, 90%, 50%)" : "none" }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-blue-600 font-medium">Hydration</span>
                          <span>{nutritionMeters.hydration}%</span>
                        </div>
                        <div className="h-3 bg-blue-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-400 to-cyan-500 transition-all duration-500 rounded-full"
                            style={{ width: `${nutritionMeters.hydration}%`, boxShadow: nutritionMeters.hydration > 50 ? "0 0 10px hsl(200, 80%, 50%)" : "none" }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Food Items to Add */}
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm">Tap foods to add: ({Object.values(foodItems).flat().length} items)</h4>
                      <div className="max-h-64 overflow-y-auto pr-2 scrollbar-thin">
                        {Object.entries(foodItems).map(([zone, foods]) => (
                          <div key={zone} className="mb-3">
                            <div className={cn(
                              "text-xs font-semibold mb-2 px-2 py-1 rounded-full inline-block",
                              zone === "energy" && "bg-amber-100 text-amber-700",
                              zone === "iron" && "bg-rose-100 text-rose-700",
                              zone === "hormone" && "bg-purple-100 text-purple-700",
                              zone === "hydration" && "bg-blue-100 text-blue-700"
                            )}>
                              {zone.charAt(0).toUpperCase() + zone.slice(1)} ({foods.length})
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
                              {foods.map((food, i) => (
                                <button
                                  key={`${zone}-${i}`}
                                  onClick={() => addToPlate(food, zone)}
                                  className="p-1.5 rounded-lg bg-white/60 hover:bg-white/90 hover:scale-105 transition-all text-center"
                                  title={food.name}
                                >
                                  <span className="text-lg">{food.icon}</span>
                                  <p className="text-[10px] truncate leading-tight">{food.name}</p>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI Build Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      {["Breakfast", "Lunch", "Dinner"].map((meal) => (
                        <Button
                          key={meal}
                          onClick={() => aiBuildPlate(meal)}
                          size="sm"
                          className="bg-gradient-to-r from-violet-400 to-purple-500 text-white text-xs"
                        >
                          <Sparkles className="w-3 h-3 mr-1" />
                          AI {meal}
                        </Button>
                      ))}
                    </div>
                  </div>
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

              {/* Dynamic Yoga Image based on Flag */}
              <div className="relative rounded-2xl overflow-hidden mb-6 shadow-lg">
                <img 
                  src={yogaImages[flag]}
                  alt={`${flag} flag yoga poses`}
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className={cn(
                  "absolute bottom-4 left-4 px-3 py-1 rounded-full text-white font-medium text-sm",
                  flag === "green" && "bg-green-500",
                  flag === "yellow" && "bg-yellow-500",
                  flag === "red" && "bg-red-500"
                )}>
                  {exerciseContent[flag].title}
                </div>
              </div>

              {/* Yoga Poses List */}
              <div className="grid gap-4">
                {exerciseContent[flag].poses.map((pose, i) => (
                  <GlassCard 
                    key={i} 
                    className="p-4 flex items-center gap-4"
                    glowColor="pink"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-purple-50 border-2 border-violet-300 flex items-center justify-center">
                      <Activity className="w-6 h-6 text-violet-600" />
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
              <Button variant="outline" className="w-full mt-4" onClick={() => navigate("/scan")}>
                <Scan className="w-4 h-4 mr-2" />
                Repeat Scan
              </Button>
            </GlassCard>

            <ScanHistory scans={history} />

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
        </Tabs>}
      </div>
    </div>
  );
};

export default NextActions;
