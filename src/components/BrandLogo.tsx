import { useEffect, useState, type SVGProps } from "react";
import magicBookLogo from "../assets/LogoMagicBook.png";

let cachedEmblemUrl: string | null = null;

function processEmblem(img: HTMLImageElement): string {
  if (cachedEmblemUrl) return cachedEmblemUrl;

  const canvas = document.createElement("canvas");
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) return img.src;

  const cutoffY = Math.floor(height * 0.73);
  canvas.width = width;
  canvas.height = cutoffY;
  const ctx = canvas.getContext("2d");
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, width, cutoffY);
  const data = imgData.data;

  for (let y = 0; y < cutoffY; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a === 0) continue;

      if (a < 230 && r < 45 && g < 45 && b < 45) {
        if (a < 90) {
          data[idx + 3] = 0;
        } else {
          const factor = 255 / a;
          data[idx] = Math.min(255, Math.floor(r * factor));
          data[idx + 1] = Math.min(255, Math.floor(g * factor));
          data[idx + 2] = Math.min(255, Math.floor(b * factor));
        }
      } else {
        data[idx + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  cachedEmblemUrl = canvas.toDataURL("image/png");
  return cachedEmblemUrl;
}

export interface FableEmblemProps extends SVGProps<SVGSVGElement> {
  variant?: "header" | "favicon";
  size?: number | string;
}

export function FableEmblem({
  variant = "header",
  size,
  className,
  ...props
}: FableEmblemProps) {
  const isFavicon = variant === "favicon";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      width={size ?? (isFavicon ? 48 : 32)}
      height={size ?? (isFavicon ? 48 : 32)}
      className={className}
      aria-label="fabletype emblem"
      role="img"
      {...props}
    >
      {isFavicon && (
        <>
          <rect width="64" height="64" rx="14" fill="#17151C" />
          <rect
            x="1.5"
            y="1.5"
            width="61"
            height="61"
            rx="12.5"
            stroke="#D5AD69"
            strokeWidth="1.5"
            fill="none"
            opacity="0.8"
          />
        </>
      )}

      <g transform={isFavicon ? "translate(1, 1) scale(0.97)" : undefined}>
        {/* Falcon Body (Positioned Behind Book) */}
        <path
          d="M42 16 C48 20 54 28 54 39 C54 42 51.5 44 49 43 C46 36 44 28 40 22 Z"
          fill="#17151C"
        />
        <path
          d="M44 24 C48 28 51 34 50 41 C48 40 45 35 42 30 Z"
          fill="#82715D"
        />
        <path
          d="M47 28 C49.5 31.5 51 36.5 50 40.5"
          stroke="#D5AD69"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M37 13 C41 15 45 20 46 27 C44 29 41 29 38 25 C36 21 35 17 37 13 Z"
          fill="#17151C"
        />

        {/* Breast / Throat leaning forward towards the open pages */}
        <path
          d="M28 22 C32 24 35 29 36 37 C34 37.5 32 37 30 35 C28 30 26 26 28 22 Z"
          fill="#D8C5A3"
        />
        <path
          d="M31 27 C32.5 28.5 34 29 34.5 31"
          stroke="#82715D"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M30 31 C31.5 32.5 33 33 33.5 35"
          stroke="#82715D"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Sweeping Anime Head Crest */}
        <path
          d="M35 11 C39 9.5 44 8 48 9 C45 11 41 12.5 38 13.5 Z"
          fill="#17151C"
        />
        <path
          d="M37 13 C41 12 46 11.5 49 13.5 C45 14.5 41 15.5 38 16 Z"
          fill="#82715D"
        />
        <path
          d="M36 15 C39 15 43 15.5 46 17.5 C43 18 39 18 36.5 17.5 Z"
          fill="#17151C"
        />
        <path
          d="M42 9.5 L47.5 9 C45.5 10.5 43 11.5 40 12"
          stroke="#D5AD69"
          strokeWidth="0.8"
          strokeLinecap="round"
        />

        {/* Crown & Forehead */}
        <path
          d="M24 15 C25 12.5 30 10 36 11 C38 14 36 18 34 20 C30 21 26 19 24 15 Z"
          fill="#17151C"
        />
        <path
          d="M26 16 C28 15 32 15 34 17.5 C34 20.5 31 22 28 21.5 C26 20 25.5 18 26 16 Z"
          fill="#D8C5A3"
        />
        <path
          d="M26 17.5 C27 18.5 28 20.5 27.5 23 C26.5 22.5 25.5 20.5 25 18 Z"
          fill="#17151C"
        />

        {/* Hooked anime beak pointing down at the book */}
        <path
          d="M24 16 L20 20.5 C19.2 22 20.2 23.5 21.5 22.5 L24.5 20 Z"
          fill="#D5AD69"
        />
        <path
          d="M20 20.5 C19.5 21.5 20 22.5 21 22 Z"
          fill="#17151C"
        />

        {/* Intelligent anime falcon eye */}
        <ellipse cx="28.5" cy="16.5" rx="2" ry="1.4" fill="#17151C" />
        <circle cx="28.5" cy="16.5" r="1.1" fill="#D5AD69" />
        <circle cx="28.5" cy="16.5" r="0.6" fill="#17151C" />
        <circle cx="28.9" cy="16.1" r="0.35" fill="#D8C5A3" />

        {/* Open Storybook (Foreground) */}
        <path
          d="M32 58 L7 52.5 C6.5 49 6.5 43.5 7.5 42 L9.5 43.5 L8.5 51.5 L32 56.5 L55.5 51.5 L54.5 43.5 L56.5 42 C57.5 43.5 57.5 49 57 52.5 Z"
          fill="#17151C"
        />
        <path
          d="M8.5 51.5 L32 56.5 L55.5 51.5"
          stroke="#82715D"
          strokeWidth="1"
        />

        {/* Page block depth */}
        <path d="M8.5 51 L32 56 L32 54 L9.5 49 Z" fill="#82715D" />
        <path d="M55.5 51 L32 56 L32 54 L54.5 49 Z" fill="#82715D" />
        <path
          d="M9 50 L32 55 L55 50"
          stroke="#D5AD69"
          strokeWidth="0.8"
        />

        {/* Left Open Page */}
        <path
          d="M32 41 C24 37 16 38 9 40.8 C8.4 43.5 8.7 46.5 9.5 49 C16.5 46.2 24.5 45.5 32 54 Z"
          fill="#D8C5A3"
          stroke="#82715D"
          strokeWidth="0.6"
        />

        {/* Right Open Page */}
        <path
          d="M32 41 C40 37 48 38 55 40.8 C55.6 43.5 55.3 46.5 54.5 49 C47.5 46.2 39.5 45.5 32 54 Z"
          fill="#D8C5A3"
          stroke="#82715D"
          strokeWidth="0.6"
        />

        {/* Center spine crease */}
        <path d="M31.2 41.2 L32.8 41.2 L32.5 54 L31.5 54 Z" fill="#82715D" />

        {/* Scripture / Text lines */}
        <path
          d="M14 43.5 Q21 42 27 44"
          stroke="#82715D"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M13.5 46 Q21 44.5 27 46.5"
          stroke="#82715D"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M15 48.5 Q21 47 26 49"
          stroke="#82715D"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.75"
        />

        <path
          d="M37 44 Q43 42 49.5 43.5"
          stroke="#82715D"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M37 46.5 Q43 44.5 50.5 46"
          stroke="#82715D"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M38 49 Q43 47 48.5 48.5"
          stroke="#82715D"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Bookmark Ribbon */}
        <path
          d="M31 53 L33 53 L33.5 60 L32 58.5 L30.5 60 Z"
          fill="#D5AD69"
        />
      </g>
    </svg>
  );
}

export interface BrandLogoProps {
  className?: string;
  size?: number | string;
  textColor?: string;
  text?: string;
  onClick?: () => void;
  showText?: boolean;
}

export function BrandLogo({
  className = "",
  textColor,
  text = "fabletype.studio",
  onClick,
  showText = true,
}: BrandLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string>(() => {
    return cachedEmblemUrl || magicBookLogo;
  });

  useEffect(() => {
    if (typeof window === "undefined" || cachedEmblemUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = magicBookLogo;
    img.onload = () => {
      try {
        const url = processEmblem(img);
        setLogoUrl(url);
      } catch {
        setLogoUrl(magicBookLogo);
      }
    };
  }, []);

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none group transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] ${className}`}
      title={`${text} — type with purpose.`}
      aria-label={`${text} brand logo`}
    >
      <img
        src={logoUrl}
        alt="fabletype crest"
        draggable={false}
        loading="eager"
        decoding="async"
        className="h-7 w-7 sm:h-9 sm:w-9 shrink-0 object-contain select-none opacity-100 group-hover:opacity-100 block transition-opacity duration-150"
      />
      {showText && (
        <span
          className={`font-editorial lowercase text-lg sm:text-[1.85rem] shrink-0 whitespace-nowrap leading-none tracking-[-0.02em] font-medium transition-colors duration-200 ${
            textColor ?? "text-[var(--text-h)] group-hover:text-[var(--accent)]"
          }`}
        >
          {text}
        </span>
      )}
    </div>
  );
}
