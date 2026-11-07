import { handleSpotlightMove } from "../utils/spotlight.ts";
import { BrandLogo } from "./BrandLogo.tsx";

interface TopBarProps {
  onOpenMagicBook?: () => void;
  hideMagicBookButton?: boolean;
  onLogoClick?: () => void;
}

export function TopBar({
  onOpenMagicBook,
  hideMagicBookButton = false,
  onLogoClick,
}: TopBarProps) {
  return (
    <>
      <header className="w-full flex items-center justify-between select-none gap-2 fade-on-typing">
        {/* Left side: Brand Logo */}
        <div className="flex items-center gap-4">
          <BrandLogo onClick={onLogoClick} />
        </div>

        {/* Far right: The Magic Book (fades on typing; hidden during active lessons) */}
        {!hideMagicBookButton && (
          <div className="flex items-center fade-on-typing">
            <button
              type="button"
              tabIndex={-1}
              onPointerEnter={handleSpotlightMove}
              onPointerMove={handleSpotlightMove}
              onMouseEnter={(e) => {
                handleSpotlightMove(e);
                void import("./MagicBook.tsx");
                void import("./MagicBookCinematic.tsx");
                void import("../utils/cinematicAssets.ts").then((m) => {
                  m.prewarmCinematicAssets();
                });
              }}
              onMouseMove={handleSpotlightMove}
              className="btn btn-rotate px-4 sm:px-5 py-2.5 text-sm sm:text-base font-medium cursor-pointer min-h-[44px]"
              onClick={onOpenMagicBook}
              title="The Magic Book (Multi-subject lessons)"
              aria-label="Open The Magic Book learning library"
            >
              <span>
                <span aria-hidden="true">📖</span>
                <span>The Magic Book</span>
              </span>
              <div className="inner" aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      {/* Pinned bottom-left Profile button — hidden everywhere until database/auth is implemented */}
    </>
  );
}
