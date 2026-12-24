import { Droplets, Lightbulb, Recycle, Sunrise, TestTube, UtensilsCrossed } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  { icon: Sunrise, title: "Collect Early in the Morning", text: "Collect your saliva sample immediately after waking up, preferably at a consistent morning time." },
  { icon: UtensilsCrossed, title: "Avoid Food and Drinks", text: "Do not consume food, beverages or caffeine before sample collection. Follow the collection kit's validated instructions." },
  { icon: Droplets, title: "Maintain Oral Hygiene Precautions", text: "Avoid brushing your teeth, mouthwash, smoking or chewing gum immediately before collection. Follow the kit's specified waiting period." },
  { icon: TestTube, title: "Collect Without Contamination", text: "Collect saliva using the designated collection container or collection method. Avoid direct mouth contact with the test strip or sensor electrodes." },
  { icon: Recycle, title: "Test and Dispose Hygienically", text: "Transfer the sample to a fresh, single-use multiplex saliva test strip, insert it into the reader and dispose of the used strip safely." },
];

const CollectionGuide = () => (
  <Card className="border-0 shadow-card">
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-xl">
        <TestTube className="w-5 h-5 text-primary" />
        How to Collect Your Saliva Sample
      </CardTitle>
    </CardHeader>
    <CardContent>
      <ol className="space-y-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="flex items-start gap-4 p-4 rounded-xl bg-rose-light/30">
            <div className="relative w-11 h-11 rounded-full bg-card shadow-soft flex items-center justify-center flex-shrink-0">
              <Icon className="w-5 h-5 text-primary" />
              <span className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
            </div>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-4 p-4 rounded-xl bg-purple-50 border border-purple-200 flex items-start gap-3">
        <Lightbulb className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm font-medium">
          Consistency in morning collection timing helps make hormone trends more comparable across testing days.
        </p>
      </div>
    </CardContent>
  </Card>
);

export default CollectionGuide;
