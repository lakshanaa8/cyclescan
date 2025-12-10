import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  ChevronRight, 
  Upload, 
  User, 
  Activity,
  Moon,
  Coffee,
  Wine,
  Heart,
  Scale,
  Pill,
  FileText
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const ProfileSetup = () => {
  const navigate = useNavigate();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [lastPeriodDate, setLastPeriodDate] = useState<Date>();
  
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    cycleLength: "",
    cycleType: "regular",
    symptoms: [] as string[],
    sleepHours: "",
    caffeine: false,
    alcohol: false,
    bmi: "",
    weight: "",
    height: "",
    diagnoses: [] as string[],
    medications: [] as string[],
  });

  const symptoms = [
    { id: "cramps", label: "Cramps", icon: "💫" },
    { id: "bloating", label: "Bloating", icon: "🎈" },
    { id: "headache", label: "Headache", icon: "🤕" },
    { id: "fatigue", label: "Fatigue", icon: "😴" },
    { id: "mood_swings", label: "Mood Swings", icon: "🎭" },
    { id: "acne", label: "Acne", icon: "✨" },
  ];

  const diagnoses = ["PCOS", "Diabetes", "Thyroid", "Endometriosis"];
  const medications = ["OCP", "Metformin", "Thyroid Meds", "Iron Supplements"];

  const toggleSymptom = (symptomId: string) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptomId)
        ? prev.symptoms.filter(s => s !== symptomId)
        : [...prev.symptoms, symptomId]
    }));
  };

  const toggleDiagnosis = (diagnosis: string) => {
    setFormData(prev => ({
      ...prev,
      diagnoses: prev.diagnoses.includes(diagnosis)
        ? prev.diagnoses.filter(d => d !== diagnosis)
        : [...prev.diagnoses, diagnosis]
    }));
  };

  const toggleMedication = (medication: string) => {
    setFormData(prev => ({
      ...prev,
      medications: prev.medications.includes(medication)
        ? prev.medications.filter(m => m !== medication)
        : [...prev.medications, medication]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.age || !formData.cycleLength) {
      toast.error("Please fill in all required fields");
      return;
    }

    localStorage.setItem("userProfile", JSON.stringify({ ...formData, lastPeriodDate }));
    toast.success("Profile saved successfully!");
    navigate("/scan");
  };

  return (
    <div className="min-h-screen gradient-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate("/welcome")}
            className="w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center hover:shadow-card transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Profile Setup</h1>
            <p className="text-muted-foreground">Help us personalize your experience</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Essential Information */}
          <Card className="border-0 shadow-card animate-fade-in-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Essential Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name *</label>
                  <Input
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Age *</label>
                  <Input
                    type="number"
                    placeholder="Your age"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Average Cycle Length (days) *</label>
                  <Input
                    type="number"
                    placeholder="e.g., 28"
                    value={formData.cycleLength}
                    onChange={(e) => setFormData({ ...formData, cycleLength: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Last Period Date *</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal h-12",
                          !lastPeriodDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {lastPeriodDate ? format(lastPeriodDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={lastPeriodDate}
                        onSelect={setLastPeriodDate}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Cycle Type</label>
                <div className="flex gap-3">
                  {["regular", "irregular"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData({ ...formData, cycleType: type })}
                      className={cn(
                        "flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all capitalize",
                        formData.cycleType === type
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-input bg-card text-muted-foreground hover:border-primary/50"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Symptoms */}
          <Card className="border-0 shadow-card animate-fade-in-up delay-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-coral" />
                Current Symptoms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {symptoms.map((symptom) => (
                  <button
                    key={symptom.id}
                    type="button"
                    onClick={() => toggleSymptom(symptom.id)}
                    className={cn(
                      "py-3 px-4 rounded-xl border-2 font-medium transition-all flex items-center gap-2",
                      formData.symptoms.includes(symptom.id)
                        ? "border-coral bg-coral/10 text-coral"
                        : "border-input bg-card text-muted-foreground hover:border-coral/50"
                    )}
                  >
                    <span>{symptom.icon}</span>
                    {symptom.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Lifestyle Factors */}
          <Card className="border-0 shadow-card animate-fade-in-up delay-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-teal" />
                Lifestyle Factors
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Moon className="w-4 h-4" />
                  Last Night's Sleep (hours)
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 7"
                  value={formData.sleepHours}
                  onChange={(e) => setFormData({ ...formData, sleepHours: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, caffeine: !formData.caffeine })}
                  className={cn(
                    "py-4 px-4 rounded-xl border-2 font-medium transition-all flex items-center justify-center gap-2",
                    formData.caffeine
                      ? "border-teal bg-teal/10 text-teal"
                      : "border-input bg-card text-muted-foreground hover:border-teal/50"
                  )}
                >
                  <Coffee className="w-5 h-5" />
                  Caffeine (24h)
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, alcohol: !formData.alcohol })}
                  className={cn(
                    "py-4 px-4 rounded-xl border-2 font-medium transition-all flex items-center justify-center gap-2",
                    formData.alcohol
                      ? "border-coral bg-coral/10 text-coral"
                      : "border-input bg-card text-muted-foreground hover:border-coral/50"
                  )}
                >
                  <Wine className="w-5 h-5" />
                  Alcohol (24h)
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Section Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full py-4 px-6 rounded-xl bg-rose-light text-rose-dark font-semibold flex items-center justify-between hover:bg-rose-medium/30 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Scale className="w-5 h-5" />
              Advanced Health Information (Optional)
            </span>
            <ChevronRight className={cn("w-5 h-5 transition-transform", showAdvanced && "rotate-90")} />
          </button>

          {/* Advanced Section */}
          {showAdvanced && (
            <Card className="border-0 shadow-card animate-fade-in-up">
              <CardContent className="p-6 space-y-6">
                {/* Body Metrics */}
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">BMI</label>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="e.g., 22.5"
                      value={formData.bmi}
                      onChange={(e) => setFormData({ ...formData, bmi: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Weight (kg)</label>
                    <Input
                      type="number"
                      placeholder="e.g., 60"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Height (cm)</label>
                    <Input
                      type="number"
                      placeholder="e.g., 165"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                    />
                  </div>
                </div>

                {/* Known Diagnoses */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Pill className="w-4 h-4" />
                    Known Diagnoses
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {diagnoses.map((diagnosis) => (
                      <button
                        key={diagnosis}
                        type="button"
                        onClick={() => toggleDiagnosis(diagnosis)}
                        className={cn(
                          "py-2 px-4 rounded-full border-2 text-sm font-medium transition-all",
                          formData.diagnoses.includes(diagnosis)
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-card text-muted-foreground hover:border-primary/50"
                        )}
                      >
                        {diagnosis}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Medications */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Current Medications</label>
                  <div className="flex flex-wrap gap-2">
                    {medications.map((medication) => (
                      <button
                        key={medication}
                        type="button"
                        onClick={() => toggleMedication(medication)}
                        className={cn(
                          "py-2 px-4 rounded-full border-2 text-sm font-medium transition-all",
                          formData.medications.includes(medication)
                            ? "border-teal bg-teal text-primary-foreground"
                            : "border-input bg-card text-muted-foreground hover:border-teal/50"
                        )}
                      >
                        {medication}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lab Reports Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Upload Lab Reports
                  </label>
                  <div className="border-2 border-dashed border-input rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                    <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">
                      Drag & drop or click to upload<br />
                      <span className="text-xs">Ultrasound, Progesterone, Insulin/Glucose reports</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            variant="gradient"
            size="xl"
            className="w-full"
          >
            Save & Continue to Scan
            <ChevronRight className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;
