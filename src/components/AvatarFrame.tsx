import { useState } from 'react';
import { User } from 'lucide-react';

interface AvatarFrameProps {
  src: string;
  alt: string;
  dimmed?: boolean;
  size?: 'card' | 'detail' | 'thumb';
  className?: string;
}

export function AvatarFrame({
  src,
  alt,
  dimmed = false,
  size = 'card',
  className = '',
}: AvatarFrameProps) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses =
    size === 'thumb'
      ? 'w-12 h-12 rounded-lg'
      : size === 'detail'
        ? 'w-full max-w-[340px] aspect-[4/5] rounded-2xl'
        : 'w-full aspect-[4/5] rounded-xl';

  return (
    <div
      className={`group/frame relative overflow-hidden bg-[#0c0404] border border-[#7d1814]/55 shadow-[0_12px_36px_-12px_rgba(158,27,20,0.45)] ${sizeClasses} ${className}`}
    >
      {/* Corner hairline filigree matching crimson-black theme without obscuring the face */}
      {size !== 'thumb' && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 z-20 h-3 w-3 border-t border-l border-[#d6453a]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 z-20 h-3 w-3 border-t border-r border-[#d6453a]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 z-20 h-3 w-3 border-b border-l border-[#d6453a]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 z-20 h-3 w-3 border-b border-r border-[#d6453a]/75"
          />
        </>
      )}

      {!imgError && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover object-[50%_12%] brightness-[1.06] contrast-[1.03] transition-all duration-700 ease-out ${
            dimmed
              ? 'opacity-95 group-hover:opacity-100 group-hover:scale-[1.03]'
              : 'opacity-100 group-hover:scale-[1.03] group-hover/frame:scale-[1.02]'
          }`}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#240909] via-[#100404] to-[#050505] text-[#c94e47]"
        >
          <User className="h-8 w-8 opacity-75" />
          {size !== 'thumb' && (
            <span className="mt-2 px-3 text-center text-xs text-[#bfa19f] truncate max-w-full">
              {alt}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
