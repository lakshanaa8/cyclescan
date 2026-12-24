import type { ReactNode } from "react";
import { ArrowDown, Workflow } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HORMONES } from "@/utils/salivaTests";

const ROSE = "hsl(345, 65%, 65%)";
const ROSE_SOFT = "hsl(345, 70%, 90%)";
const LAVENDER = "hsl(265, 60%, 92%)";
const INK = "hsl(345, 25%, 30%)";
const SALIVA = "hsl(195, 70%, 78%)";
const text = { fontFamily: "inherit", fill: INK, textAnchor: "middle" as const };

const Svg = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox="0 0 300 170" role="img" aria-label={label} className="w-full h-auto">
    {children}
  </svg>
);

const SampleArt = () => (
  <Svg label="A person releasing saliva into a collection container">
    <circle cx="112" cy="82" r="72" fill={ROSE_SOFT} />
    <path d="M58 150 Q62 116 104 114 Q146 116 150 150 Z" fill={ROSE} />
    <rect x="94" y="96" width="20" height="26" rx="8" fill="hsl(22, 60%, 74%)" />
    <path d="M66 72 Q62 22 106 22 Q146 24 142 66 L138 60 L72 110 Q62 100 66 72 Z" fill="hsl(345, 30%, 32%)" />
    <path d="M80 62 Q82 40 108 40 Q136 42 136 64 L143 74 L136 78 Q136 104 108 104 Q82 102 80 62 Z" fill="hsl(22, 65%, 80%)" />
    <path d="M118 62 q5 -4 10 0" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M124 88 q6 3 12 -1" stroke="hsl(345, 60%, 50%)" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M147 91 q7 10 0 14 q-7 -4 0 -14" fill={SALIVA} />
    <rect x="136" y="112" width="26" height="42" rx="6" fill="white" stroke={INK} strokeWidth="2" />
    <rect x="138" y="132" width="22" height="20" rx="4" fill={SALIVA} />
    <rect x="132" y="107" width="34" height="8" rx="3" fill={LAVENDER} stroke={INK} strokeWidth="1.5" />
    <g transform="translate(236 48)">
      <circle r="15" fill="hsl(40, 95%, 72%)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1="0" y1="-21" x2="0" y2="-27" transform={`rotate(${a})`} stroke="hsl(40, 90%, 60%)" strokeWidth="3" strokeLinecap="round" />
      ))}
    </g>
    <text x="236" y="98" fontSize="12" fontWeight="600" {...text}>Morning</text>
    <text x="236" y="136" fontSize="11" {...text}>Collection</text>
    <text x="236" y="150" fontSize="11" {...text}>container</text>
    <path d="M204 139 L170 137" stroke={INK} strokeWidth="1" strokeDasharray="3 3" />
  </Svg>
);

const StripArt = () => (
  <Svg label="Disposable strip with a saliva inlet, a microfluidic channel and four hormone sensing regions">
    <rect x="8" y="56" width="284" height="54" rx="12" fill="white" stroke={ROSE} strokeWidth="2" />
    <circle cx="36" cy="83" r="14" fill={SALIVA} stroke={INK} strokeWidth="1.5" />
    <path d="M50 83 H268" stroke={SALIVA} strokeWidth="7" strokeLinecap="round" />
    {HORMONES.map((h, i) => (
      <g key={h.id} transform={`translate(${104 + i * 50} 83)`}>
        <rect x="-15" y="-17" width="30" height="34" rx="6" fill={h.color} />
        <text y="5" fontSize="13" fontWeight="700" {...text} fill="white">{h.short}</text>
        <path d={`M0 17 V${i % 2 ? 48 : 30}`} stroke={h.color} strokeWidth="1.5" />
        <text y={i % 2 ? 61 : 43} fontSize="11" fontWeight="600" {...text}>{h.name}</text>
      </g>
    ))}
    <path d="M36 66 V40" stroke={INK} strokeWidth="1" strokeDasharray="3 3" />
    <text x="8" y="32" fontSize="11" {...text} textAnchor="start">Saliva inlet</text>
    <path d="M78 79 V40" stroke={INK} strokeWidth="1" strokeDasharray="3 3" />
    <text x="78" y="32" fontSize="11" {...text} textAnchor="start">Microfluidic channel</text>
    <text x="292" y="32" fontSize="11" {...text} textAnchor="end">4 sensing regions</text>
  </Svg>
);

const ReaderArt = () => (
  <Svg label="The strip being inserted into a compact electronic reader with four hormone fields">
    <rect x="4" y="112" width="96" height="22" rx="6" fill="white" stroke={ROSE} strokeWidth="2" />
    <circle cx="18" cy="123" r="6" fill={SALIVA} />
    {HORMONES.map((h, i) => <rect key={h.id} x={34 + i * 15} y="116" width="10" height="14" rx="3" fill={h.color} />)}
    <path d="M30 94 H76 M68 87 L77 94 L68 101" stroke={ROSE} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="96" y="12" width="190" height="146" rx="20" fill={LAVENDER} stroke={INK} strokeWidth="2" />
    <rect x="93" y="108" width="9" height="30" rx="3" fill={INK} />
    <rect x="114" y="26" width="154" height="94" rx="10" fill="white" stroke={INK} strokeWidth="1.5" />
    {HORMONES.map((h, i) => (
      <g key={h.id} transform={`translate(126 ${46 + i * 20})`}>
        <circle cx="3" cy="-4" r="4" fill={h.color} />
        <text x="14" fontSize="12" {...text} textAnchor="start">{h.name}</text>
        <text x="132" fontSize="12" fontWeight="700" {...text} textAnchor="end">– –</text>
      </g>
    ))}
    <circle cx="191" cy="139" r="9" fill={ROSE} />
  </Svg>
);

const ResultsArt = () => (
  <Svg label="The reader sending results over Bluetooth to the CycleScan app">
    <rect x="8" y="52" width="80" height="72" rx="14" fill={LAVENDER} stroke={INK} strokeWidth="2" />
    <rect x="18" y="62" width="60" height="38" rx="6" fill="white" stroke={INK} strokeWidth="1.5" />
    {HORMONES.map((h, i) => <rect key={h.id} x="25" y={68 + i * 7} width={46} height="3.5" rx="1.75" fill={h.color} />)}
    <circle cx="48" cy="112" r="6" fill={ROSE} />
    <circle cx="130" cy="70" r="17" fill="hsl(215, 80%, 60%)" />
    <path d="M123 63 L137 77 L130 83 V57 L137 63 L123 77" stroke="white" strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M98 104 H160 M152 97 L161 104 L152 111" stroke={ROSE} strokeWidth="3" strokeDasharray="0" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x="130" y="128" fontSize="11" {...text}>Bluetooth</text>
    <rect x="176" y="4" width="114" height="162" rx="16" fill={INK} />
    <rect x="182" y="12" width="102" height="146" rx="10" fill="white" />
    <rect x="182" y="12" width="102" height="26" rx="10" fill={ROSE} />
    <text x="233" y="29" fontSize="12" fontWeight="700" {...text} fill="white">CycleScan</text>
    {HORMONES.map((h, i) => (
      <g key={h.id} transform={`translate(190 ${58 + i * 20})`}>
        <circle cx="3" cy="-4" r="4" fill={h.color} />
        <text x="12" fontSize="10.5" {...text} textAnchor="start">{h.name}</text>
        <text x="87" fontSize="10.5" fontWeight="700" {...text} textAnchor="end">–</text>
      </g>
    ))}
    <rect x="190" y="132" width="86" height="18" rx="9" fill="hsl(175, 50%, 88%)" />
    <text x="233" y="145" fontSize="10.5" fontWeight="700" {...text}>✓ Completed</text>
  </Svg>
);

const STEPS = [
  { art: SampleArt, title: "Saliva Sample Collection", label: "Morning Saliva Sample", text: "Saliva goes into the designated container first, so your mouth never touches or contaminates the strip." },
  { art: StripArt, title: "Multiplex Disposable Test Strip", label: "One strip, four hormones", text: "A drop at the inlet flows along the microfluidic channel to four sensing regions, one for each hormone." },
  { art: ReaderArt, title: "Saliva Reader Analysis", label: "Single-use strip. Do not reuse.", text: "The strip slides into the compact reader, which analyzes each region and produces a measurement for each hormone." },
  { art: ResultsArt, title: "Digital Results", label: "Hormone Analysis Completed", text: "The reader is designed to send all four values to CycleScan over Bluetooth, where they join your history." },
];

const TestingWorkflow = () => (
  <Card className="border-0 shadow-card">
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-xl">
        <Workflow className="w-5 h-5 text-teal" />
        How Our Saliva Hormone Testing Device Works
      </CardTitle>
      <p className="text-sm text-muted-foreground">Illustration of the device concept. Bluetooth transfer is not connected yet.</p>
    </CardHeader>
    <CardContent>
      <ol>
        {STEPS.map(({ art: Art, title, label, text: description }, i) => (
          <li key={title}>
            <div className="grid sm:grid-cols-2 gap-4 items-center rounded-2xl border border-rose-medium/30 bg-gradient-to-br from-rose-light/30 to-purple-50 p-4">
              <Art />
              <div>
                <p className="text-xs font-bold text-primary mb-1">Step {i + 1}</p>
                <p className="font-display font-bold text-lg leading-tight mb-2">{title}</p>
                <p className="text-sm text-muted-foreground mb-3">{description}</p>
                <span className="inline-block px-3 py-1 rounded-full bg-card shadow-soft text-xs font-semibold">{label}</span>
              </div>
            </div>
            {i < STEPS.length - 1 && <ArrowDown className="w-7 h-7 mx-auto my-2 text-primary" aria-hidden />}
          </li>
        ))}
      </ol>
    </CardContent>
  </Card>
);

export default TestingWorkflow;
