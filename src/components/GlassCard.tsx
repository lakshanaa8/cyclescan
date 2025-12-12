import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: "pink" | "blue" | "green" | "yellow" | "red";
  onClick?: () => void;
}

const glowColors = {
  pink: "shadow-[0_0_30px_hsl(345,70%,70%/0.3)] border-rose-medium/30",
  blue: "shadow-[0_0_30px_hsl(200,80%,60%/0.3)] border-blue-300/30",
  green: "shadow-[0_0_30px_hsl(140,70%,50%/0.3)] border-green-300/30",
  yellow: "shadow-[0_0_30px_hsl(45,90%,60%/0.3)] border-yellow-300/30",
  red: "shadow-[0_0_30px_hsl(0,70%,60%/0.3)] border-red-300/30",
};

const GlassCard = ({ children, className, glowColor = "pink", onClick }: GlassCardProps) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "backdrop-blur-xl bg-white/70 dark:bg-card/70",
        "rounded-2xl border-2",
        "transition-all duration-300",
        "hover:scale-[1.02] hover:shadow-lg",
        glowColors[glowColor],
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
};

export default GlassCard;
