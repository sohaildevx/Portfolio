"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { Repeat } from "lucide-react";

interface Banner {
  src: string;
  alt: string;
  label: string;
}

const BANNERS: Banner[] = [
  {
    src: "/dither/dither_samurai_banner.gif",
    alt: "Dithered samurai resting under a starry night sky",
    label: "Samurai",
  },
  {
    src: "/dither/dither_cape_banner.gif",
    alt: "Dithered hero standing under a starry night sky",
    label: "Cape",
  },
];

const STORAGE_KEY = "dither-banner";

const CHANGE_EVENT = "dither-banner-change";

const readIndex = (): number => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const index = saved === null ? 0 : Number(saved);
    return Number.isInteger(index) && index >= 0 && index < BANNERS.length
      ? index
      : 0;
  } catch {
    
    return 0;
  }
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

const getServerSnapshot = () => 0;

const DitherBanner = () => {
  const active = useSyncExternalStore(subscribe, readIndex, getServerSnapshot);
  const [rotation, setRotation] = useState(0);

  const switchBanner = () => {
    const next = (active + 1) % BANNERS.length;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
    setRotation((value) => value + 180);
  };

  return (
    <div className="relative w-full overflow-hidden">
      <div
        className="w-full"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, black 85%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 85%, transparent 100%)",
        }}
      >
        {BANNERS.map((banner, index) => (
          <Image
            key={banner.src}
            src={banner.src}
            alt={index === active ? banner.alt : ""}
            aria-hidden={index !== active}
            width={1489}
            height={412}
            sizes="(max-width: 896px) 100vw, 896px"
            unoptimized
            priority={index === 0}
            className={`w-full h-auto block bg-black transition-opacity duration-700 ease-in-out ${
              index === active
                ? "relative opacity-100"
                : "absolute inset-0 opacity-0"
            }`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={switchBanner}
        aria-label={`Switch banner (currently ${BANNERS[active].label})`}
        title="Switch banner"
        className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 z-10 inline-flex items-center justify-center rounded-full border border-white/10 bg-black/25 p-1 sm:p-1.5 text-white/50 backdrop-blur-sm transition-all duration-300 hover:bg-black/70 hover:border-white/25 hover:text-white hover:scale-110 active:scale-95 cursor-pointer"
      >
        <Repeat
          className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-700 ease-in-out"
          style={{ transform: `rotate(${rotation}deg)` }}
        />
      </button>
    </div>
  );
};

export default DitherBanner;
