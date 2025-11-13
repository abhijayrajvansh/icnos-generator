"use client";

import { useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { FaFacebookF } from "react-icons/fa6";
import { FaInstagram, FaLinkedinIn, FaPhoneSquareAlt, FaYoutube } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { IoLogoWhatsapp } from "react-icons/io";
import { IconType } from "react-icons";

const ICONS: { id: string; label: string; Icon: IconType }[] = [
  { id: "facebook", label: "Facebook", Icon: FaFacebookF },
  { id: "instagram", label: "Instagram", Icon: FaInstagram },
  { id: "linkedin", label: "LinkedIn", Icon: FaLinkedinIn },
  { id: "youtube", label: "YouTube", Icon: FaYoutube },
  { id: "whatsapp", label: "WhatsApp", Icon: IoLogoWhatsapp },
  { id: "email", label: "Email", Icon: MdEmail },
  { id: "phone", label: "Phone", Icon: FaPhoneSquareAlt },
];

const DEFAULT_BG = "#3B70BD";
const DEFAULT_ICON = "#ffffff";

export default function Home() {
  const iconRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [background, setBackground] = useState(DEFAULT_BG);
  const [iconColor, setIconColor] = useState(DEFAULT_ICON);
  const [tileSize, setTileSize] = useState(96);
  const [iconScale, setIconScale] = useState(60);

  const iconSize = useMemo(
    () => Math.round((tileSize * iconScale) / 100),
    [tileSize, iconScale]
  );
  const tileBackground = useMemo(() => hexToRgba(background, 1), [background]);

  const handleDownload = async (iconId: string) => {
    const node = iconRefs.current[iconId];
    if (!node) return;

    const dataUrl = await toPng(node, {
      cacheBust: true,
      pixelRatio: 3,
      width: tileSize,
      height: tileSize,
    });

    const link = document.createElement("a");
    link.download = `${iconId}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleDownloadAll = async () => {
    for (const icon of ICONS) {
      await handleDownload(icon.id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-6 py-12">
        <header className="space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-slate-400">
            Icon Studio
          </p>
          <h1 className="text-4xl font-semibold text-white">
            Generate social tiles that match your palette
          </h1>
          <p className="text-base text-slate-400">
            Background defaults to rgba(59, 112, 189, 1) with white glyphs just
            like your reference. Tweak the controls, then export crisp PNG
            files.
          </p>
        </header>

        <main className="grid gap-8 lg:grid-cols-[2fr,1fr]">
          <section className="rounded-3xl border border-white/5 bg-slate-900/60 p-8 shadow-2xl shadow-slate-900/40">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Preview</h2>
                <p className="text-sm text-slate-400">
                  Click any tile to download or use the export button.
                </p>
              </div>
              <button
                onClick={handleDownloadAll}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
              >
                Download all
              </button>
            </div>

            <div className="flex flex-wrap gap-6">
              {ICONS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => handleDownload(id)}
                  className="group"
                >
                  <div
                    ref={(node) => {
                      iconRefs.current[id] = node;
                    }}
                    className="flex items-center justify-center overflow-hidden shadow-2xl shadow-slate-950/60"
                    style={{
                      backgroundColor: tileBackground,
                      height: `${tileSize}px`,
                      width: `${tileSize}px`,
                    }}
                  >
                    <Icon size={iconSize} color={iconColor} />
                  </div>
                  <p className="mt-3 text-center text-sm font-medium text-slate-300 transition group-hover:text-white">
                    {label}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-6 rounded-3xl border border-white/5 bg-slate-900/30 p-6">
            <h2 className="text-lg font-semibold text-white">Fine-tune</h2>
            <div className="space-y-1 text-sm">
              <label className="text-slate-400">Background color</label>
              <input
                type="color"
                value={background}
                onChange={(event) => setBackground(event.target.value)}
                className="h-12 w-full rounded-2xl border border-white/10 bg-transparent"
              />
              <p className="text-xs text-slate-500">
                Reference: rgba(59, 112, 189, 1)
              </p>
            </div>

            <div className="space-y-1 text-sm">
              <label className="text-slate-400">Icon color</label>
              <input
                type="color"
                value={iconColor}
                onChange={(event) => setIconColor(event.target.value)}
                className="h-12 w-full rounded-2xl border border-white/10 bg-transparent"
              />
              <p className="text-xs text-slate-500">Use #ffffff for pure white.</p>
            </div>

            <Slider
              label="Tile size"
              value={tileSize}
              min={72}
              max={160}
              step={4}
              onChange={setTileSize}
              suffix={`${tileSize}px`}
            />
            <Slider
              label="Icon scale"
              value={iconScale}
              min={40}
              max={80}
              onChange={setIconScale}
              suffix={`${iconScale}%`}
            />
          </section>
        </main>
      </div>
    </div>
  );
}

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  suffix?: string;
};

function Slider({ label, value, min, max, step = 1, onChange, suffix }: SliderProps) {
  return (
    <div className="space-y-1 text-sm">
      <div className="flex items-center justify-between text-slate-400">
        <span>{label}</span>
        {suffix ? <span className="text-xs text-slate-500">{suffix}</span> : null}
      </div>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-white"
      />
    </div>
  );
}

function hexToRgba(hex: string, alpha = 1) {
  const raw = hex.replace("#", "");
  if (raw.length !== 3 && raw.length !== 6) {
    return hex;
  }

  const normalized =
    raw.length === 3
      ? raw
          .split("")
          .map((char) => char + char)
          .join("")
      : raw;

  const intValue = Number.parseInt(normalized, 16);
  if (Number.isNaN(intValue)) {
    return hex;
  }

  const r = (intValue >> 16) & 255;
  const g = (intValue >> 8) & 255;
  const b = intValue & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
