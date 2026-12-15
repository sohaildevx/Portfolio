"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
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
  {
    src: "/dither/dither_monkey_banner.png",
    alt: "Dithered monkey sitting on a rock",
    label: "Monkey",
  },
];

const CHANGE_EVENT = "dither-banner-change";

// Starts at the server value so hydration matches, then gets randomised
// client-side in an effect. Every fresh page load picks a new banner —
// the choice is deliberately not persisted.
let activeIndex = 0;

const readIndex = (): number => activeIndex;

const setActiveIndex = (index: number) => {
  activeIndex = index;
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

const getServerSnapshot = () => 0;

const DitherBanner = () => {
  const active = useSyncExternalStore(subscribe, readIndex, getServerSnapshot);
  const [rotation, setRotation] = useState(0);

  // Randomise after hydration so the server HTML still matches, and so every
  // page load shows a different banner.
  useEffect(() => {
    setActiveIndex(Math.floor(Math.random() * BANNERS.length));
  }, []);

  const switchBanner = () => {
    // Cycles forward: 3rd -> 1st, 1st -> 2nd, 2nd -> 3rd, ...
    setActiveIndex((active + 1) % BANNERS.length);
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
            priority={index === active}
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
