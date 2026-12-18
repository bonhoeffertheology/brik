"use client";
import { useState, useRef, useEffect } from "react";
import hero2Bg from "@/public/images/hero3.png";
import vol1Img from "@/public/images/vol1.jpg";
import vol2Img from "@/public/images/vol2.jpg";
import withrImg from "@/public/images/withr.jpg";
import withImg from "@/public/images/with.jpg";

interface PublicationBook {
  title: string;
  imageSrc: string;
  purchaseLink?: string;
  ebookLink?: string;
  isOutOfPrint?: boolean;
}

const books: PublicationBook[] = [
  {
    title: "그리스도를 따라서 (1권)",
    imageSrc: vol1Img.src,
    purchaseLink: "https://product.kyobobook.co.kr/detail/S000219852719/",
  },
  {
    title: "그리스도를 따라서 (2권)",
    imageSrc: vol2Img.src,
    purchaseLink: "https://product.kyobobook.co.kr/detail/S000220871856",
  },
  {
    title: "하나님과 함께 (전면개정판)",
    imageSrc: withrImg.src,
    purchaseLink: "https://product.kyobobook.co.kr/detail/S000220042568/",
    ebookLink: "https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000012896681",
  },
  {
    title: "하나님과 함께 (초판)",
    imageSrc: withImg.src,
    isOutOfPrint: true,
  },
];

const btnClass =
  "w-full max-w-[120px] py-2 text-center font-sans text-xs font-medium text-white bg-transparent border border-white/80 rounded-md active:bg-white active:text-slate-900 md:hover:bg-white md:hover:text-slate-900 transition-all duration-300";
const navBtnClass =
  "absolute top-[41%] -translate-y-1/2 z-40 px-2 md:px-4 text-white/50 md:hover:text-amber-500 active:text-amber-500 transition-all duration-300 hidden md:flex items-center justify-center font-extralight md:text-9xl cursor-pointer h-fit select-none";

// 화면 너비에 따라 카드 크기/옆 책 위치를 계산 (모바일에서도 양옆 책이 살짝 보이도록)
function useCoverflowMetrics() {
  const [vw, setVw] = useState(1024);
  useEffect(() => {
    const update = () => setVw(window.innerWidth);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  if (vw < 640) {
    const cardW = Math.min(vw * 0.62, 260);
    return { cardW, sideX: cardW * 0.78, rotate: 38, sideScale: 0.78, isMobile: true };
  }
  if (vw < 1024) {
    return { cardW: 280, sideX: 250, rotate: 32, sideScale: 0.8, isMobile: false };
  }
  return { cardW: 316, sideX: 330, rotate: 28, sideScale: 0.8, isMobile: false };
}

export function PublicationsSection() {
  const [currentIndex, setCurrentIndex] = useState(1);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const { cardW, sideX, rotate: tilt, sideScale, isMobile } = useCoverflowMetrics();

  const cardH = cardW * 1.5; // 책 표지 비율
  const stageH = cardH + 90;

  const pointerStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  // 배경 패럴랙스
  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    if (!section || !bg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let animatedY = -20;
    let targetY = -20;
    let raf: number;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const wh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > wh) return;
      const progress = Math.min(Math.max((wh - rect.top) / (wh + rect.height), 0), 1);
      targetY = -20 + progress * 40;
    };
    const tick = () => {
      animatedY += (targetY - animatedY) * 0.08;
      bg.style.transform = `translate3d(0, ${animatedY}%, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const rotate = (dir: 1 | -1) => {
    setActiveIdx(null);
    setCurrentIndex((prev) => (prev + dir + books.length) % books.length);
  };

  const goTo = (i: number) => {
    setActiveIdx(null);
    setCurrentIndex(i);
  };

  // 키보드 좌우 화살표
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") rotate(-1);
    if (e.key === "ArrowRight") rotate(1);
    if (e.key === "Escape") setActiveIdx(null);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    pointerStart.current = { x: e.clientX, y: e.clientY, time: Date.now() };
  };

  // 카드가 아닌 빈 영역에서도 스와이프 가능
  const handleStageDown = (e: React.PointerEvent) => {
    pointerStart.current = { x: e.clientX, y: e.clientY, time: Date.now() };
  };
  const handleStageUp = (e: React.PointerEvent) => {
    if (!pointerStart.current) return;
    const diffX = pointerStart.current.x - e.clientX;
    const diffY = pointerStart.current.y - e.clientY;
    pointerStart.current = null;
    if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) rotate(diffX > 0 ? 1 : -1);
  };

  const handleCardPointerUp = (
    e: React.PointerEvent,
    i: number,
    offset: number,
    isCenter: boolean,
    canOpenOverlay: boolean
  ) => {
    e.stopPropagation();
    if (!pointerStart.current) return;

    const diffX = pointerStart.current.x - e.clientX;
    const diffY = pointerStart.current.y - e.clientY;
    const duration = Date.now() - pointerStart.current.time;
    pointerStart.current = null;

    if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
      rotate(diffX > 0 ? 1 : -1);
      return;
    }

    if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10 && duration < 400) {
      if (offset === 1) rotate(1);
      else if (offset === books.length - 1) rotate(-1);
      else if (isCenter && canOpenOverlay) setActiveIdx((prev) => (prev === i ? null : i));
    }
  };

  const current = books[currentIndex];

  return (
    <section
      ref={sectionRef}
      id="publications"
      className="relative w-full overflow-hidden py-20 md:py-32 bg-stone-900 scroll-mt-20 select-none"
    >
      <div
        ref={bgRef}
        className="absolute inset-x-0 top-[-20%] h-[140%] bg-cover bg-center opacity-40 will-change-transform"
        style={{ backgroundImage: `url(${hero2Bg.src})` }}
      />
      {/* 가장자리 비네트: 옆 책이 화면 끝으로 자연스럽게 사라지도록 */}
      <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(12,10,9,0.75)_100%)]" />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-0 md:px-12">
        <div className="text-center mb-4 md:mb-12 px-6">
          <h2 className="mb-4 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">출판서적</h2>
          <div className="mx-auto h-0.5 w-12 overflow-hidden bg-amber-500 relative">
            <div className="absolute inset-0 h-full w-full animate-shimmer-core bg-gradient-to-r from-transparent via-white/60 to-transparent" />
          </div>
          <p className="mt-5 font-sans text-base font-light tracking-wide text-stone-200">
            엄선하여 선보이는 저서들을 만나보십시오
          </p>
        </div>

        {/* 3D 커버플로우 무대 */}
        <div
          className="relative flex justify-center items-center w-full max-w-7xl mx-auto outline-none"
          style={{ height: stageH, perspective: 1400, touchAction: "pan-y" }}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="출판서적"
          onKeyDown={handleKeyDown}
          onPointerDown={handleStageDown}
          onPointerUp={handleStageUp}
        >
          {/* 바닥 그림자 / 중앙 앰버 글로우 */}
          <div
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full blur-3xl bg-amber-500/20"
            style={{ width: cardW * 1.3, height: cardW * 0.5, top: cardH * 0.45 }}
          />

          {books.map((book, i) => {
            const offset = (i - currentIndex + books.length) % books.length;
            const isCenter = offset === 0;
            const isRight = offset === 1;
            const isLeft = offset === books.length - 1;
            const isHidden = !isCenter && !isRight && !isLeft;

            const xOffset = isRight ? sideX : isLeft ? -sideX : 0;
            const scale = isCenter ? 1 : sideScale;
            const rotateY = isRight ? -tilt : isLeft ? tilt : 0;
            const zIndex = isCenter ? 20 : isHidden ? 1 : 10;
            const canOpenOverlay = Boolean(book.purchaseLink || book.ebookLink || book.isOutOfPrint);
            const isActive = isCenter && activeIdx === i && canOpenOverlay;

            return (
              <div
                key={book.title}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${books.length}: ${book.title}`}
                aria-hidden={!isCenter}
                className={`absolute will-change-transform motion-reduce:transition-none ${
                  isHidden ? "opacity-0 pointer-events-none" : "opacity-100"
                } ${canOpenOverlay || !isCenter ? "cursor-pointer" : "cursor-default"}`}
                style={{
                  width: cardW,
                  height: cardH + 70,
                  transform: `translate3d(${xOffset}px, 0, ${isCenter ? 0 : -80}px) rotateY(${rotateY}deg) scale(${scale})`,
                  transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease",
                  zIndex,
                  touchAction: "pan-y",
                  WebkitTapHighlightColor: "transparent",
                }}
                onPointerDown={handlePointerDown}
                onPointerUp={(e) => handleCardPointerUp(e, i, offset, isCenter, canOpenOverlay)}
              >
                <div
                  className={`relative w-full overflow-hidden rounded-sm transition-[filter,box-shadow] duration-500 ${
                    isCenter
                      ? "shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.08)]"
                      : "shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8)]"
                  }`}
                  style={{
                    height: cardH,
                    filter: isCenter ? "none" : "brightness(0.5) saturate(0.8)",
                  }}
                >
                  <img
                    src={book.imageSrc}
                    alt={book.title}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  {/* 책등(제본) 느낌의 하이라이트 */}
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-black/35 via-white/10 to-transparent" />
                  {/* 표지 광택 */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-white/[0.12]" />

                  {/* 오버레이 메뉴 */}
                  {canOpenOverlay && (
                    <div
                      className={`absolute inset-0 w-full h-full bg-stone-950/90 backdrop-blur-md flex flex-col items-center justify-center gap-4 p-6 transition-all duration-500 ease-in-out ${
                        isActive
                          ? "opacity-100 translate-y-0 pointer-events-auto"
                          : "opacity-0 translate-y-full pointer-events-none"
                      }`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onPointerUp={(e) => {
                        e.stopPropagation();
                        setActiveIdx(null);
                      }}
                    >
                      <p className="text-white text-sm font-serif text-center">{book.title}</p>

                      {book.isOutOfPrint ? (
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="px-3 py-1.5 font-sans text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/40 rounded-md tracking-wider">
                            절판 도서
                          </div>
                          <p className="text-xs text-stone-300 text-center leading-relaxed mt-1 font-sans font-light">
                            <strong className="text-white font-medium">전면개정판</strong>을 확인해 주십시오.
                          </p>
                        </div>
                      ) : (
                        <div
                          className="flex flex-col items-center gap-3 w-full"
                          onPointerUp={(e) => e.stopPropagation()}
                        >
                          {book.purchaseLink && (
                            <a
                              href={book.purchaseLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={btnClass}
                              onPointerDown={(e) => e.stopPropagation()}
                            >
                              종이책
                            </a>
                          )}
                          {book.ebookLink && (
                            <a
                              href={book.ebookLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={btnClass}
                              onPointerDown={(e) => e.stopPropagation()}
                            >
                              E-Book
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 바닥 반사 */}
                <div
                  className="pointer-events-none relative mt-1 w-full overflow-hidden opacity-0 md:opacity-100"
                  style={{
                    height: 56,
                    transform: "scaleY(-1)",
                    WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.25), transparent)",
                    maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.25), transparent)",
                    filter: isCenter ? "none" : "brightness(0.5)",
                    display: isCenter ? "block" : "none",
                  }}
                >
                  <img src={book.imageSrc} alt="" className="w-full object-cover object-bottom" style={{ height: cardH }} />
                </div>
              </div>
            );
          })}

          <button onClick={() => rotate(-1)} aria-label="이전 책" className={navBtnClass + " md:-left-20"}>
            ‹
          </button>
          <button onClick={() => rotate(1)} aria-label="다음 책" className={navBtnClass + " md:-right-20"}>
            ›
          </button>
        </div>

        {/* 현재 책 제목 + 안내 + 페이지 점 */}
        <div className="mt-2 flex flex-col items-center gap-4 px-6 text-center">
          <p
            key={current.title}
            className="font-serif text-base md:text-lg text-white animate-[fadeIn_500ms_ease-out]"
          >
            {current.title}
          </p>

          <div className="flex items-center gap-2" role="tablist" aria-label="책 선택">
            {books.map((b, i) => (
              <button
                key={b.title}
                role="tab"
                aria-selected={i === currentIndex}
                aria-label={b.title}
                onClick={() => goTo(i)}
                className="group flex h-6 items-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === currentIndex ? "w-7 bg-amber-500" : "w-1.5 bg-white/30 group-hover:bg-white/60"
                  }`}
                />
              </button>
            ))}
          </div>

          <p className="font-sans text-sm font-light tracking-wide text-stone-300 leading-relaxed">
            {isMobile ? "좌우로 밀어 넘기고, 가운데 책을 눌러 보세요" : "책을 클릭하시면 상세 정보를 확인하실 수 있습니다"}
          </p>
        </div>
      </div>
    </section>
  );
}
