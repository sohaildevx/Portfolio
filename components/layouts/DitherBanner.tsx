"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
} from "react";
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
    label: "Luffy",
  },
  {
    src: "/dither/dither_monkey_banner.png",
    alt: "Dithered monkey sitting on a rock",
    label: "Punch",
  },
];

const CHANGE_EVENT = "dither-banner-change";


const WIPE_DURATION = 500;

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

  const [underneath, setUnderneath] = useState<number | null>(null);
  const [rotation, setRotation] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wipeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wipeAnimation = useRef<Animation | null>(null);

  
  const reveal = useCallback(
    (x: number, y: number, fromIndex: number, toIndex: number) => {
      const container = containerRef.current;
      const image = container?.querySelectorAll("img")[toIndex];

      
      if (!container || !image || typeof image.animate !== "function") {
        setActiveIndex(toIndex);
        return;
      }

      const rect = container.getBoundingClientRect();
      const endRadius = Math.hypot(
        Math.max(x, rect.width - x),
        Math.max(y, rect.height - y)
      );

      
      wipeAnimation.current?.cancel();

      setUnderneath(fromIndex);
      setActiveIndex(toIndex);

      wipeAnimation.current = image.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        { duration: WIPE_DURATION, easing: "ease-in-out" }
      );

      if (wipeTimer.current) clearTimeout(wipeTimer.current);
      wipeTimer.current = setTimeout(
        () => setUnderneath(null),
        WIPE_DURATION
      );
    },
    []
  );

 
  useEffect(() => {
    const container = containerRef.current;
    const button = buttonRef.current;
    const next = Math.floor(Math.random() * BANNERS.length);

    if (next !== 0 && container && button) {
      const rect = container.getBoundingClientRect();
      const box = button.getBoundingClientRect();
      reveal(
        box.left + box.width / 2 - rect.left,
        box.top + box.height / 2 - rect.top,
        0,
        next
      );
    }

    return () => {
      if (wipeTimer.current) clearTimeout(wipeTimer.current);
      wipeAnimation.current?.cancel();
    };
  }, [reveal]);

  const switchBanner = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const box = e.currentTarget.getBoundingClientRect();
   
    const fromKeyboard = e.detail === 0;
    const x = (fromKeyboard ? box.left + box.width / 2 : e.clientX) - rect.left;
    const y = (fromKeyboard ? box.top + box.height / 2 : e.clientY) - rect.top;

    // Cycles forward: 3rd -> 1st, 1st -> 2nd, 2nd -> 3rd, ...
    reveal(x, y, active, (active + 1) % BANNERS.length);
    setRotation((value) => value + 180);
  };

  const wiping = underneath !== null;

  return (
    <div className="relative w-full overflow-hidden">
      <div
        ref={containerRef}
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
            className={`w-full h-auto block bg-black ${
              
              wiping
                ? "transition-none"
                : "transition-opacity duration-700 ease-in-out"
            } ${
              index === active
                ? "relative z-10 opacity-100"
                : index === underneath
                  ? "absolute inset-0 opacity-100"
                  : "absolute inset-0 opacity-0"
            }`}
          />
        ))}
      </div>

      <button
        ref={buttonRef}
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

      <span
        key={active}
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-1.5 right-1.5 sm:bottom-3 sm:right-3 rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-gray-600 backdrop-blur-sm dark:bg-black/70 dark:text-white/85 sm:text-xs"
        style={{ animation: "banner-label-in 400ms ease-out" }}
      >
        {`${String(active + 1).padStart(2, "0")} / ${String(
          BANNERS.length
        ).padStart(2, "0")} · ${BANNERS[active].label.toLowerCase()}`}
      </span>
    </div>
  );
};

export default DitherBanner;
