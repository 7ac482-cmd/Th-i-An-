import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageSquare,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CharacterItem, CommentItem } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { AvatarFrame } from './AvatarFrame';

interface GalleryPageProps {
  characters: CharacterItem[];
  loading: boolean;
  likes: Record<string, string[]>;
  comments: CommentItem[];
  onSelectCharacter: (id: string) => void;
}

function cleanTag(tag: string): string {
  return tag.replace(/^#+/, '').trim();
}

export function GalleryPage({
  characters,
  loading,
  likes,
  comments,
  onSelectCharacter,
}: GalleryPageProps) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const lastIndexRef = useRef(0);
  const lastHoverIndexRef = useRef<number | null>(null);
  const suppressSwipeSfxRef = useRef(false);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const allTags = useMemo(() => {
    const set = new Set<string>();
    characters.forEach((c) =>
      c.hashtags.forEach((t) => {
        const cleaned = cleanTag(t);
        if (cleaned) set.add(cleaned);
      })
    );
    return Array.from(set);
  }, [characters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return characters.filter((char) => {
      const cleanedTags = char.hashtags.map(cleanTag);
      const matchTag = activeTag === 'all' || cleanedTags.includes(activeTag);
      if (!matchTag) return false;
      if (!q) return true;
      return (
        char.name.toLowerCase().includes(q) ||
        char.slogan.toLowerCase().includes(q) ||
        cleanedTags.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [characters, query, activeTag]);

  // Reset carousel to start when filter changes
  useEffect(() => {
    suppressSwipeSfxRef.current = true;
    lastIndexRef.current = 0;
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    const t = window.setTimeout(() => {
      suppressSwipeSfxRef.current = false;
    }, 150);
    return () => window.clearTimeout(t);
  }, [activeTag, query, filtered.length]);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    if (!cards.length) return;

    const viewportCenter = el.scrollLeft + el.clientWidth / 2;
    let nearestIdx = 0;
    let minDist = Infinity;

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        nearestIdx = idx;
      }
    });

    if (nearestIdx !== lastIndexRef.current) {
      const direction: 1 | -1 = nearestIdx > lastIndexRef.current ? 1 : -1;
      lastIndexRef.current = nearestIdx;
      setActiveIndex(nearestIdx);
      if (!suppressSwipeSfxRef.current) {
        audioEngine.playSwipe(direction);
      }
    }
  };

  const scrollToCard = (targetIdx: number) => {
    const el = trackRef.current;
    if (!el || !filtered.length) return;
    const clamped = Math.max(0, Math.min(filtered.length - 1, targetIdx));
    const card = el.children[clamped] as HTMLElement | undefined;
    if (!card) return;

    const direction: 1 | -1 = clamped >= lastIndexRef.current ? 1 : -1;
    audioEngine.playSwipe(direction);
    suppressSwipeSfxRef.current = true;
    lastIndexRef.current = clamped;
    setActiveIndex(clamped);
    card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    window.setTimeout(() => {
      suppressSwipeSfxRef.current = false;
    }, 350);
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 pb-24 sm:px-6 sm:py-12">
      {/* Header Lead */}
      <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#b3534d] uppercase">
            Danh mục lưu trữ
          </p>
          <h1 className="font-display title-dark-glow mt-1.5 text-3xl font-semibold tracking-tight sm:text-5xl text-balance">
            Hồ Sơ Nhân Vật
          </h1>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7d6968]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên, hashtag, slogan..."
            className="h-10 w-full rounded-lg border border-[#4a1412]/80 bg-[#090404] pl-9 pr-3 text-sm text-[#f2e8e7] placeholder:text-[#756160] focus:border-[#b82820] focus:outline-none"
          />
        </div>
      </div>

      {/* Hashtag Filter Tabs (Framed, no dot, no #) */}
      {allTags.length > 0 && (
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setActiveTag('all');
            }}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTag === 'all'
                ? 'border-[#b82820] bg-[#8b1814] text-white'
                : 'border-[#421311]/80 bg-[#0d0505] text-[#bfa9a7] hover:border-[#8b1814] hover:text-white'
            }`}
          >
            Tất cả ({characters.length})
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setActiveTag(tag);
              }}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTag === tag
                  ? 'border-[#b82820] bg-[#8b1814] text-white'
                  : 'border-[#421311]/80 bg-[#0d0505] text-[#bfa9a7] hover:border-[#8b1814] hover:text-white'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Horizontal Swipe Controls */}
      {!loading && filtered.length > 0 && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-xs text-[#a38e8c]">
            Lướt ngang để xem các nhân vật
          </p>

          <div className="flex items-center gap-2">
            <span className="font-mono-num text-xs text-[#9c8685] mr-1">
              {String(Math.min(activeIndex + 1, filtered.length)).padStart(2, '0')} /{' '}
              {String(filtered.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => scrollToCard(activeIndex - 1)}
              aria-label="Nhân vật trước"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#4a1412]/80 bg-[#0d0505] text-[#e6d5d4] transition-colors hover:border-[#b82820] hover:bg-[#1a0707] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={activeIndex >= filtered.length - 1}
              onClick={() => scrollToCard(activeIndex + 1)}
              aria-label="Nhân vật tiếp theo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#4a1412]/80 bg-[#0d0505] text-[#e6d5d4] transition-colors hover:border-[#b82820] hover:bg-[#1a0707] disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Horizontal Character Carousel */}
      {loading ? (
        <div className="rounded-2xl border border-[#3d1110]/50 bg-[#080303] px-6 py-16 text-center">
          <p className="text-sm text-[#9c8685]">Đang tải danh sách nhân vật...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#3d1110]/50 bg-[#080303] px-6 py-16 text-center">
          <p className="text-sm text-[#9c8685]">
            {characters.length === 0
              ? 'Chưa có nhân vật nào. Quản trị viên có thể thêm nhân vật mới trong mục Quản trị.'
              : 'Không tìm thấy nhân vật phù hợp với bộ lọc hiện tại.'}
          </p>
        </div>
      ) : (
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onMouseDown={(e) => {
            if (!trackRef.current) return;
            dragStateRef.current = {
              isDown: true,
              startX: e.pageX - trackRef.current.offsetLeft,
              scrollLeft: trackRef.current.scrollLeft,
              moved: false,
            };
          }}
          onMouseMove={(e) => {
            const drag = dragStateRef.current;
            if (!drag.isDown || !trackRef.current) return;
            const x = e.pageX - trackRef.current.offsetLeft;
            const walk = x - drag.startX;
            if (Math.abs(walk) > 6) {
              drag.moved = true;
            }
            if (drag.moved) {
              e.preventDefault();
              trackRef.current.scrollLeft = drag.scrollLeft - walk;
            }
          }}
          onMouseUp={() => {
            dragStateRef.current.isDown = false;
            window.setTimeout(() => {
              dragStateRef.current.moved = false;
            }, 50);
          }}
          onMouseLeave={() => {
            dragStateRef.current.isDown = false;
            dragStateRef.current.moved = false;
            lastHoverIndexRef.current = null;
          }}
          className="perspective-stage flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 pt-1 select-none"
        >
          {filtered.map((char, cardIdx) => {
            const likeCount = (likes[char.id] || []).length;
            const commentCount = comments.filter(
              (c) => c.characterId === char.id
            ).length;
            const cleanedTags = char.hashtags.map(cleanTag).filter(Boolean);

            return (
              <article
                key={char.id}
                onMouseEnter={() => {
                  const prev = lastHoverIndexRef.current;
                  if (prev !== cardIdx) {
                    const dir: 1 | -1 = prev === null || cardIdx > prev ? 1 : -1;
                    lastHoverIndexRef.current = cardIdx;
                    audioEngine.playSwipe(dir);
                  }
                }}
                onClick={() => {
                  if (dragStateRef.current.moved) return;
                  audioEngine.playNavigate();
                  onSelectCharacter(char.id);
                }}
                className="card-3d group flex w-[82vw] max-w-[340px] sm:w-[325px] lg:w-[350px] shrink-0 snap-center sm:snap-start flex-col justify-between rounded-2xl border border-[#5a1815]/75 bg-[#0a0404]/95 p-4 shadow-[0_16px_38px_-18px_rgba(0,0,0,0.95)] hover:border-[#b82820] hover:shadow-[0_20px_44px_-14px_rgba(184,40,32,0.38)] cursor-pointer"
              >
                <div>
                  {/* Full-clarity framed character portrait */}
                  <AvatarFrame
                    src={char.avatar}
                    alt={char.name}
                    dimmed={false}
                    size="card"
                  />

                  <div className="mt-4">
                    <h2 className="font-display title-dark-glow-subtle text-2xl font-semibold tracking-tight text-[#faf3f2]">
                      {char.name}
                    </h2>

                    {/* Framed hashtags without dot separator and without # */}
                    {cleanedTags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {cleanedTags.map((tag, idx) => (
                          <span
                            key={`${char.id}-${tag}-${idx}`}
                            className="rounded-md border border-[#611815]/80 bg-[#140505] px-2.5 py-0.5 text-[11px] font-medium text-[#e68a82]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {char.slogan.trim() && (
                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#d6c6c4]">
                        “{char.slogan}”
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#2d0c0b] pt-3.5 text-xs text-[#9c8685]">
                  <div className="flex items-center gap-3.5 font-mono-num">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 text-[#c9382e]" />
                      <span>{likeCount}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{commentCount}</span>
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-medium text-[#eee0df] transition-colors group-hover:text-white whitespace-nowrap">
                    <span>Xem chi tiết</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#e0564b] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
