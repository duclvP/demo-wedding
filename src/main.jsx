import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Check, Copy, Download, Feather, Gift, MessageCircleHeart, Volume2, VolumeX, X } from "lucide-react";
import { content } from "./content.js";
import { images } from "./image.js";
import "./index.css";
import GuestLinksPage, { isGuestLinksPage } from "./GuestLinks.jsx";

function publicAssetUrl(path) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = import.meta.env.BASE_URL || "/";
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${String(base).replace(/\/$/, "")}${p}`;
}

const BackgroundMusic = memo(function BackgroundMusic({ src, volume }) {
  const resolvedSrc = publicAssetUrl(src);
  const audioRef = useRef(null);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  /** true = user đã bấm Tạm dừng — không resume khi đổi tab. */
  const userPausedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = Math.min(1, Math.max(0, volume ?? 0.5));
  }, [volume]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onPlay = () => setPlaying(true);
    /** Tab ẩn: không đổi state (còn resume). Tab mở: đồng bộ UI. Không gọi play() lại ở đây — tránh giật. */
    const onPause = () => {
      if (document.visibilityState === "hidden") return;
      setPlaying(false);
    };
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
    };
  }, []);

  useEffect(() => {
    function onVisibility() {
      if (document.visibilityState !== "visible") return;
      const el = audioRef.current;
      if (!el || userPausedRef.current) return;
      if (el.paused) {
        void el.play().catch(() => {});
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const tryPlay = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    userPausedRef.current = false;
    setLoadError(null);
    el.muted = false;
    const p = el.play();
    if (p !== undefined) {
      p.catch((err) => {
        console.warn("Phát nhạc thất bại:", err);
        setLoadError("Không phát được nhạc. Chạm màn hình hoặc bấm Bật nhạc.");
      });
    }
  }, []);

  /**
   * Autoplay chỉ chạy một lần khi mount — tránh effect [resolvedSrc, volume] cleanup
   * làm cancelled / gọi play() lại trong lúc đang phát (dễ bị tắt sau vài giây).
   */
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    let cancelled = false;

    async function autoplayChain() {
      const vol = Math.min(1, Math.max(0, volumeRef.current ?? 0.5));
      el.volume = vol;

      try {
        el.muted = false;
        await el.play();
        return;
      } catch {
        /* Autoplay có tiếng bị chặn — bình thường */
      }

      try {
        el.muted = true;
        await el.play();
      } catch (err) {
        console.warn(err);
        setLoadError(
          "Trình duyệt không cho phát nhạc tự động. Chạm màn hình hoặc bấm Bật nhạc.",
        );
        return;
      }

      if (cancelled) return;

      try {
        el.muted = false;
        await el.play();
      } catch {
        /* Vẫn câm — lần chạm đầu sẽ bỏ câm */
      }
    }

    function whenReady() {
      if (cancelled) return;
      void autoplayChain();
    }

    if (el.readyState >= 2) whenReady();
    else el.addEventListener("canplay", whenReady, { once: true });

    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Chạm / cuộn: mở khóa phát nhạc (user gesture).
   * Trước đây chỉ xử lý khi `muted` — nếu autoplay fail hoàn toàn thì `paused` nhưng không muted → chạm không tác dụng.
   */
  useEffect(() => {
    const gesturePlayLockRef = { current: false };
    let lockTimer = 0;

    function onGesture(e) {
      if (e && "isTrusted" in e && !e.isTrusted) return;
      if (
        e?.type === "pointerdown" &&
        e.target?.closest?.("[data-music-control]")
      ) {
        return;
      }
      const el = audioRef.current;
      if (!el || userPausedRef.current) return;
      /** Đã phát có tiếng rồi thì không gọi play() lặp (tránh giật). */
      if (!el.paused && !el.muted) return;
      /** Đang gọi play() từ gesture khác — tránh chồng. */
      if (gesturePlayLockRef.current) return;
      gesturePlayLockRef.current = true;
      userPausedRef.current = false;
      tryPlay();
      window.clearTimeout(lockTimer);
      lockTimer = window.setTimeout(() => {
        gesturePlayLockRef.current = false;
      }, 400);
    }

    const opts = { capture: true, passive: true };
    document.addEventListener("pointerdown", onGesture, opts);
    document.addEventListener("wheel", onGesture, opts);
    window.addEventListener("scroll", onGesture, opts);

    return () => {
      window.clearTimeout(lockTimer);
      document.removeEventListener("pointerdown", onGesture, opts);
      document.removeEventListener("wheel", onGesture, opts);
      window.removeEventListener("scroll", onGesture, opts);
    };
  }, [tryPlay]);

  function toggle() {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.muted = false;
      tryPlay();
    } else {
      userPausedRef.current = true;
      el.pause();
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={resolvedSrc}
        loop
        playsInline
        preload="auto"
        onError={() =>
          setLoadError(
            `Không tải được file nhạc (${resolvedSrc}). Đặt music.mp3 trong public/music/ rồi build lại.`,
          )
        }
        onLoadedData={() => setLoadError(null)}
      />

      <div
        data-music-control
        className="pointer-events-none fixed bottom-5 right-4 z-[150] flex max-w-[min(100vw-2rem,18rem)] flex-col items-end gap-2"
      >
        {loadError && (
          <p className="rounded-xl border border-red-200 bg-white/95 px-3 py-2 text-xs text-red-700 shadow-md">
            {loadError}
          </p>
        )}
        <button
          type="button"
          onClick={toggle}
          title={playing ? "Tạm dừng nhạc" : "Bật nhạc nền"}
          aria-label={playing ? "Tạm dừng nhạc nền" : "Phát nhạc nền"}
          className="music-btn pointer-events-auto relative flex h-11 w-11 items-center justify-center rounded-full bg-black/30 text-white transition-colors hover:bg-black/45 active:animate-press"
        >
          {playing && (
            <>
              <span className="music-ripple" aria-hidden />
              <span className="music-ripple [animation-delay:1s]" aria-hidden />
            </>
          )}
          {playing ? (
            <Volume2 className="relative h-6 w-6 shrink-0" aria-hidden />
          ) : (
            <VolumeX className="relative h-6 w-6 shrink-0" aria-hidden />
          )}
        </button>
      </div>
    </>
  );
});

/** Hiện dần khi cuộn tới — variant: up | down | left | right | fade | zoom | bounce; duration giây */
function Reveal({ as: Tag = "div", variant = "up", delay = 0, duration, className = "", wrapClassName, style, children }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /**
   * Quan sát lớp ngoài (không transform) — nếu quan sát chính phần tử đang bị
   * đẩy ra ngoài khung, nó không bao giờ "giao" với màn hình.
   */
  return (
    <div ref={ref} className={wrapClassName}>
      <Tag
        style={{
          transitionDelay: `${delay}ms`,
          animationDelay: `${delay}ms`,
          ...(duration ? { transitionDuration: `${duration}s`, animationDuration: `${duration}s` } : null),
          ...style,
        }}
        className={`reveal reveal-${variant} ${seen ? "is-visible" : ""} ${className}`}
      >
        {children}
      </Tag>
    </div>
  );
}

/** Tuyết ❆ và tim ❤ rơi khắp màn hình, giống mẫu lovecard */
const FALLING = [
  { kind: "snowflake", chars: ["❆", "❅"], every: 2500, burst: 8, size: [0.8, 0.6], duration: [15, 5] },
  { kind: "heart", chars: ["❤"], every: 4000, burst: 6, size: [1.2, 1], duration: [10, 5] },
];

function FallingEffects() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let seq = 0;
    const timeouts = new Set();

    function spawn(cfg, delay = 0) {
      const id = seq++;
      const duration = cfg.duration[0] + Math.random() * cfg.duration[1];
      const item = {
        id,
        kind: cfg.kind,
        char: cfg.chars[Math.floor(Math.random() * cfg.chars.length)],
        style: {
          left: `${Math.random() * 100}%`,
          fontSize: `${cfg.size[0] + Math.random() * cfg.size[1]}em`,
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          "--rand-x": Math.random(),
        },
      };
      setItems((list) => [...list, item]);
      const t = setTimeout(() => {
        timeouts.delete(t);
        setItems((list) => list.filter((x) => x.id !== id));
      }, (duration + delay) * 1000);
      timeouts.add(t);
    }

    FALLING.forEach((cfg) => {
      for (let i = 0; i < cfg.burst; i++) spawn(cfg, Math.random() * 3);
    });
    const timers = FALLING.map((cfg) =>
      setInterval(() => {
        if (document.visibilityState !== "hidden") spawn(cfg);
      }, cfg.every),
    );
    return () => {
      timers.forEach(clearInterval);
      timeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <div aria-hidden>
      {items.map((x) => (
        <span key={x.id} className={`falling falling-${x.kind}`} style={x.style}>
          {x.char}
        </span>
      ))}
    </div>
  );
}

/* ---------- Toạ độ theo khung 420px của mẫu (co giãn theo bề rộng thiệp) ---------- */

/** Cỡ chữ px của mẫu → đơn vị theo bề rộng khung (main là container 420px) */
const fz = (px) => `${(px / 4.2).toFixed(3)}cqw`;

/** Hộp tuyệt đối theo toạ độ mẫu, trong một mục cao H px (khung 420 × H) */
function boxIn(H) {
  return (x, y, w, h) => ({
    position: "absolute",
    left: `${(x / 420) * 100}%`,
    top: `${(y / H) * 100}%`,
    width: w == null ? undefined : `${(w / 420) * 100}%`,
    height: h == null ? undefined : `${(h / H) * 100}%`,
  });
}

/** Khung tọa độ cố định: aspect 420 / H, con đặt bằng boxIn(H) */
function Frame({ H, className = "", style, children }) {
  return (
    <div className={`relative w-full ${className}`} style={{ aspectRatio: `420 / ${H}`, ...style }}>
      {children}
    </div>
  );
}

function mapUrl(address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
/** Từ xưng hô gõ không dấu ở đầu link → có dấu: /co-lan → "Cô Lan"; không có thì thêm "Bạn" */
const GUEST_TITLES = {
  "gia dinh": "Gia Đình",
  ban: "Bạn",
  anh: "Anh",
  chi: "Chị",
  em: "Em",
  co: "Cô",
  chu: "Chú",
  bac: "Bác",
  thim: "Thím",
  di: "Dì",
  duong: "Dượng",
  cau: "Cậu",
  mo: "Mợ",
  ong: "Ông",
  ba: "Bà",
  thay: "Thầy",
  "vo chong": "Vợ Chồng",
};

/**
 * Tên khách lấy từ link ?khach=Tên%20Khách (giữ nguyên) hoặc đường dẫn /hoa (→ "Bạn Hoa"),
 * không có thì dùng mặc định
 */
function useGuestName(fallback) {
  return useState(() => {
    try {
      const fromQuery = new URLSearchParams(window.location.search).get("khach")?.trim();
      if (fromQuery) return fromQuery;
      const base = String(import.meta.env.BASE_URL || "/");
      const path = window.location.pathname.startsWith(base)
        ? window.location.pathname.slice(base.length)
        : window.location.pathname;
      const slug = decodeURIComponent(path.split("/").filter(Boolean).pop() || "");
      if (!slug || /\.html?$/i.test(slug)) return fallback;
      let rest = slug.replace(/[-_+]+/g, " ").trim();
      const titles = [];
      for (;;) {
        const t = Object.keys(GUEST_TITLES).find((k) => rest.toLowerCase().startsWith(`${k} `));
        if (!t) break;
        titles.push(GUEST_TITLES[t]);
        rest = rest.slice(t.length + 1);
      }
      /** Không có xưng hô → mặc định "Bạn" */
      if (!titles.length) titles.push(GUEST_TITLES.ban);
      return [...titles, rest]
        .join(" ")
        .replace(/(^|\s)(\p{L})/gu, (_, sp, ch) => sp + ch.toUpperCase());
    } catch {
      return fallback;
    }
  })[0];
}

/* ---------- Các khối nội dung ---------- */

const RED = "#7f0606";

/** Bìa 420×576: ảnh lớn, dải đỏ trong suốt có WEDDING + tên + ngày */
function Cover({ c }) {
  const b = boxIn(576);
  return (
    <Frame H={576} className="overflow-hidden text-center text-white">
      <img src={images.hero} alt={c.names.join(" & ")} fetchpriority="high" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div style={{ ...b(0, 376, 420, 148), background: "rgba(120,4,6,0.38)" }} />
      <div style={b(0, 376, 420, 72)}>
        <Reveal variant="down" duration={3}>
          <p className="font-lora uppercase leading-[1.6] text-white/80" style={{ fontSize: fz(45) }}>{c.kicker}</p>
        </Reveal>
      </div>
      <div style={b(0, 440, 420, 76)}>
        <Reveal variant="up" duration={3}>
          <h1 className="font-cormorant font-semibold uppercase leading-[1.5] whitespace-nowrap" style={{ fontSize: fz(31) }}>
            {c.names[0]} &amp; {c.names[1]}
          </h1>
          <p className="font-trirong leading-[1.6]" style={{ fontSize: fz(18) }}>{c.dateLine}</p>
        </Reveal>
      </div>
    </Frame>
  );
}

/** 3 ảnh dọc khung hồng, chữ ngày / tháng / năm */
function DateStrip({ parts }) {
  const b = boxIn(196);
  const xs = [8, 144, 281];
  return (
    <Frame H={196}>
      {images.dateStrip.map((src, i) => (
        <div key={i} className="overflow-hidden border-[3px] border-[#dcc4c3] bg-[#8d7b79]" style={b(xs[i], 0, 131, 196)}>
          <img src={src} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-black/40" />
          <p className="absolute inset-x-0 top-[61%] text-center font-tinos leading-[1.6] text-white" style={{ fontSize: fz(i === 2 ? 44 : 48) }}>
            {parts[i]}
          </p>
        </div>
      ))}
    </Frame>
  );
}

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

/** Lịch tháng: ngày cưới in trên tim vân tay */
function MonthCalendar({ dateIso }) {
  const [y, m, d] = dateIso.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  /** Lịch bắt đầu từ Thứ Hai */
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  return (
    <div className="mx-auto w-[88%]" role="img" aria-label={`Lịch tháng ${m} năm ${y}, ngày cưới ${d}`}>
      <div className="grid grid-cols-7 font-lora font-bold" style={{ fontSize: fz(15) }}>
        {WEEKDAYS.map((w) => (
          <span key={w} className="text-center">{w}</span>
        ))}
      </div>
      <div className="mt-[3%] grid grid-cols-7 font-lora" style={{ fontSize: fz(15) }}>
        {cells.map((day, i) => (
          <span key={i} className="relative flex aspect-[53/46] items-center justify-center">
            {day === d && (
              <img src={images.deco.heart} alt="" className="absolute left-[2%] top-[-8%] w-[96%] max-w-none animate-pulse-soft" />
            )}
            <span className={day === d ? "relative font-bold text-white [text-shadow:0_0_3px_rgba(127,6,6,0.7)]" : "relative"}>{day ?? ""}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function FamilySide({ side }) {
  return (
    <div className="text-center font-lora uppercase">
      <h3 className="font-bold leading-[1.6]" style={{ fontSize: fz(15.5) }}>{side.label}</h3>
      {side.father && <p className="leading-[1.6]" style={{ fontSize: fz(12.5) }}><b>Ông</b> {side.father}</p>}
      {side.mother && <p className="leading-[1.6]" style={{ fontSize: fz(12.5) }}><b>Bà</b> {side.mother}</p>}
    </div>
  );
}

const GREEN = "#415e34";

/** Thẻ sự kiện nền xanh nhạt bo góc */
function EventCard({ item, mapLabel }) {
  const [dd, mm, yyyy] = item.date.split(/\.\s*/);
  const ruled = "border-y border-[#7f0606] py-[3%] font-lora leading-[1.6]";
  return (
    <div className="mx-auto w-[93%] rounded-[26px] pb-[4.5%] pt-[3%] text-center" style={{ background: "rgba(65,94,52,0.1)", color: GREEN }}>
      <Reveal variant="down" duration={3}>
        <h3 className="font-notoserif font-bold uppercase leading-[1.6]" style={{ fontSize: fz(21) }}>{item.title}</h3>
      </Reveal>
      <p className="mt-[2.5%] font-notoserif uppercase leading-[1.6]" style={{ fontSize: fz(15.5) }}>Được tổ chức vào lúc {item.time}</p>
      <div className="flex items-center justify-center" style={{ height: fz(88), color: RED }}>
        <div className="w-[27%]"><Reveal variant="left" duration={3}><p className={ruled} style={{ fontSize: fz(19) }}>THÁNG {Number(mm)}</p></Reveal></div>
        <div className="w-[30%]"><Reveal variant="fade" duration={4}><p className="font-tinos leading-none" style={{ fontSize: fz(70) }}>{dd}</p></Reveal></div>
        <div className="w-[27%]"><Reveal variant="right" duration={3}><p className={ruled} style={{ fontSize: fz(19) }}>NĂM {yyyy}</p></Reveal></div>
      </div>
      <p className="font-quicksand italic leading-[1.6]" style={{ fontSize: fz(15) }}>{item.lunar}</p>
      {item.places.map((place) => (
        <div key={place.label} className="mt-[2%]">
          <p className="font-trirong uppercase leading-[1.6]" style={{ fontSize: fz(25) }}>Tại {place.label}</p>
          {place.address && (
            <>
              <p className="px-[4%] font-quicksand leading-[1.6]" style={{ fontSize: fz(13.5) }}>{place.address}</p>
              <a
                href={mapUrl(place.mapQuery ?? place.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-[4%] inline-flex min-h-[40px] w-[50%] items-center justify-center rounded-full font-lora text-white shadow animate-pulse-3"
                style={{ background: GREEN, fontSize: fz(16) }}
              >
                {mapLabel}
              </a>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/** Ảnh ngang có câu chữ viết tay đè phần dưới */
function QuoteImage({ text }) {
  return (
    <Frame H={368} className="overflow-hidden">
      <img src={images.quote} alt="" className="absolute inset-0 h-full w-full object-cover object-[62%_0%]" loading="lazy" />
      <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-b from-transparent to-black/60" />
      <div className="absolute inset-x-0 top-[66%]">
        <Reveal variant="up" duration={3}>
          <p className="whitespace-pre-line text-center font-pinyon leading-[1.5] text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]" style={{ fontSize: fz(31) }}>
            {text}
          </p>
        </Reveal>
      </div>
    </Frame>
  );
}

/** Hai chân dung nghiêng, ở giữa là hoa + dấu sáp */
function Portraits({ people }) {
  const H = 462;
  const b = boxIn(H);
  const photo = "bg-[#efe9e7] h-full w-full object-cover object-top shadow-md";
  const d = images.deco;
  return (
    <Frame H={H} className="overflow-hidden text-center">
      <div style={b(44, 30, 178, 212)}>
        <Reveal variant="left" duration={2} className="h-full" wrapClassName="h-full">
          <img src={people[0].photo} alt={`${people[0].role} ${people[0].name}`} className={photo} style={{ transform: "rotate(-8deg)" }} loading="lazy" />
        </Reveal>
      </div>
      <div style={b(212, 218, 178, 212)}>
        <Reveal variant="right" duration={2} className="h-full" wrapClassName="h-full">
          <img src={people[1].photo} alt={`${people[1].role} ${people[1].name}`} className={photo} style={{ transform: "rotate(7deg)" }} loading="lazy" />
        </Reveal>
      </div>
      <img src={d.callaPurple} alt="" style={{ ...b(241, 64, 80, 272), transform: "rotate(57deg)" }} className="max-w-none" />
      <img src={d.callaPurple} alt="" style={{ ...b(224, 97, 66, 223), transform: "rotate(30deg)" }} className="max-w-none" />
      <img src={d.seal} alt="" style={b(178, 133, 101, 134)} />
      <img src={d.bouquetGreen} alt="" style={b(150, 148, 130, 130)} className="object-contain" />
      <div style={b(222, 14, 198, 110)}>
        <p className="font-pinyon leading-[1.5]" style={{ fontSize: fz(38) }}>{people[0].role}</p>
        <p className="font-cormorant font-semibold uppercase leading-[1.5] whitespace-nowrap" style={{ fontSize: fz(26) }}>{people[0].name}</p>
      </div>
      <div style={b(0, 292, 205, 110)}>
        <p className="font-pinyon leading-[1.5]" style={{ fontSize: fz(38) }}>{people[1].role}</p>
        <p className="font-cormorant font-semibold uppercase leading-[1.5] whitespace-nowrap" style={{ fontSize: fz(26) }}>{people[1].name}</p>
      </div>
    </Frame>
  );
}

/** "Our memories": nền đỏ, lưới ảnh 2 cột */
function Memories({ m, list }) {
  return (
    <section className="px-[3.4%] pb-[3%] pt-[3%] text-white" style={{ background: RED }}>
      <div className="flex items-center gap-[3%]">
        <h2 className="shrink-0 font-pinyon leading-[1.5]" style={{ fontSize: fz(40) }}>{m.title}</h2>
        <span className="h-[2px] flex-1 bg-white" />
      </div>
      <p className="font-lora leading-[1.6]" style={{ fontSize: fz(16.5) }}>{m.text}</p>
      <div className="mt-[4%] grid grid-cols-2 gap-[7px]">
        {list.map((src, i) => (
          <Reveal key={src} variant={i % 2 ? "right" : "left"} duration={2}>
            <img src={src} alt={`Ảnh cưới ${i + 1}`} className="aspect-[190/294] w-full border-2 border-white bg-white/15 object-cover object-[center_20%]" loading="lazy" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Thanh "Gửi lời chúc…" luôn nổi ở đáy màn hình → cuộn tới form */
function WishBar({ label }) {
  function go() {
    document.getElementById("loi-chuc")?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => document.getElementById("rsvp-name")?.focus({ preventScroll: true }), 900);
  }
  return (
    <button
      type="button"
      onClick={go}
      className="fixed bottom-5 left-4 z-[145] flex h-11 items-center gap-2 text-[#7f0606]"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#7f0606]/30 bg-white/95 shadow-md">
        <MessageCircleHeart className="h-5 w-5" aria-hidden />
      </span>
      <span className="flex h-10 w-[190px] items-center gap-2 rounded-full border border-[#7f0606]/20 bg-white/90 px-4 font-quicksand text-sm shadow-md">
        <Feather className="h-4 w-4" aria-hidden />
        {label}
      </span>
    </button>
  );
}

function RsvpForm({ c }) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: "", message: "", attend: "", guestCount: "" });

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!c.endpoint || !c.coupleId) {
      console.warn("Chưa cấu hình rsvp.endpoint trong content.js — lời chúc không được lưu.", form);
      setSent(true);
      return;
    }
    setSending(true);
    setError(null);
    try {
      /**
       * Google Apps Script không trả header CORS → gửi no-cors (không đọc được phản hồi).
       * Lỗi mạng vẫn bị bắt ở catch.
       */
      await fetch(c.endpoint, {
        method: "POST",
        mode: "no-cors",
        body: new URLSearchParams({
          couple: c.coupleId,
          coupleName: c.coupleName || "",
          name: form.name.trim(),
          message: form.message.trim(),
          attend: !c.askAttend ? "" : form.attend === "yes" ? c.attendYes : c.attendNo,
          guestCount: !c.askAttend ? "" : form.attend === "yes" ? form.guestCount || "1" : "0",
        }),
      });
      setSent(true);
    } catch {
      setError(c.error);
    } finally {
      setSending(false);
    }
  }

  const inputCls =
    "w-full rounded-full border border-[#7f0606]/30 bg-white px-5 py-[10px] font-lora text-base text-[#7f0606] placeholder:text-[#7f0606]/65 outline-none focus:ring-2 focus:ring-[#7f0606]/30";

  return (
    <div id="loi-chuc" className="text-center">
      <Reveal variant="down" duration={3}>
        <h2 className="font-pinyon leading-[1.6]" style={{ fontSize: fz(37) }}>{c.title}</h2>
      </Reveal>
      <p className="px-[14%] font-lora leading-[1.6]" style={{ fontSize: fz(15.5) }}>{c.intro}</p>
      {sent ? (
        <p className="px-[9%] py-8 font-lora text-lg" role="status">{c.thanks}</p>
      ) : (
        <form onSubmit={handleSubmit} className="mx-auto mt-4 w-[84%] space-y-[13px]">
          <input id="rsvp-name" required value={form.name} onChange={update("name")} placeholder={c.placeholders.name} aria-label={c.placeholders.name} className={inputCls} />
          <input value={form.message} onChange={update("message")} placeholder={c.placeholders.message} aria-label={c.placeholders.message} maxLength={250} className={inputCls} />
          {c.askAttend && (
            <div className="rounded-[22px] border border-[#7f0606]/30 bg-white px-5 py-2 text-left font-lora text-[15px]" role="radiogroup" aria-label={c.placeholders.attend}>
              <p className="py-1">{c.placeholders.attend}</p>
              {[["yes", c.attendYes], ["no", c.attendNo]].map(([v, label]) => (
                <label key={v} className="flex min-h-[36px] cursor-pointer items-center gap-3">
                  <input type="radio" name="attend" value={v} required checked={form.attend === v} onChange={update("attend")} className="h-[18px] w-[18px] shrink-0 accent-[#7f0606]" />
                  {label}
                </label>
              ))}
            </div>
          )}
          {c.askAttend && form.attend !== "no" && (
            <input type="number" min={1} max={20} value={form.guestCount} onChange={update("guestCount")} placeholder={c.placeholders.guestCount} aria-label={c.placeholders.guestCount} className={inputCls} />
          )}
          <div className="pt-2">
            {error && <p className="mb-3 text-sm" role="alert">{error}</p>}
            <button
              type="submit"
              disabled={sending}
              className="w-[70%] rounded-full bg-[#7f0606] py-[11px] font-lora text-[15px] uppercase tracking-[0.18em] text-white shadow-[inset_0_0_0_3px_#7f0606,inset_0_0_0_4px_rgba(255,255,255,0.45),0_4px_12px_rgba(127,6,6,0.25)] transition hover:brightness-110 disabled:opacity-70"
            >
              {sending ? c.sending : c.submit}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function GiftAccount({ account, c }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(account.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Số tài khoản:", account.number);
    }
  }

  return (
    <div className="flex flex-col items-center text-center">
      {account.qr && (
        <img
          src={account.qr}
          alt={`Mã QR chuyển khoản ${account.bank} ${account.number}`}
          className="w-36 h-36 rounded-xl border-2 border-[#7f0606]/70 bg-white p-1.5 shadow-md"
        />
      )}
      <dl className="mt-3 space-y-1 font-lora font-bold text-[13px] uppercase text-[#7f0606]">
        <div><dt className="inline">CTK: </dt><dd className="inline">{account.holder}</dd></div>
        <div><dt className="inline">STK: </dt><dd className="inline tracking-wide">{account.number}</dd></div>
        <div><dt className="inline">NH: </dt><dd className="inline">{account.bank}</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#7f0606] px-4 py-1.5 font-lora text-sm text-white shadow transition hover:brightness-110"
        >
          {copied ? <Check className="w-3.5 h-3.5" aria-hidden /> : <Copy className="w-3.5 h-3.5" aria-hidden />}
          {copied ? c.copiedLabel : c.copyLabel}
        </button>
        {account.qr && (
          /** Khách mở thiệp trên chính điện thoại thì không quét được — lưu ảnh rồi chọn trong app ngân hàng */
          <a
            href={account.qr}
            download={`QR-${account.bank}-${account.number}.png`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#7f0606]/50 px-4 py-1.5 font-lora text-sm text-[#7f0606] transition hover:bg-[#7f0606] hover:text-white"
          >
            <Download className="w-3.5 h-3.5" aria-hidden />
            {c.saveQrLabel}
          </a>
        )}
      </div>
    </div>
  );
}

function GiftModal({ c, photo, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/55 px-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={c.title}
        onClick={(e) => e.stopPropagation()}
        className="paper relative w-full max-w-[400px] max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl animate-pop"
      >
        <div className="relative max-h-[90vh] overflow-y-auto px-4 pt-5 pb-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-4 top-4 text-[#7f0606]/70 hover:text-[#7f0606]"
          >
            <X className="w-6 h-6" />
          </button>
          <h2 className="font-pinyon text-[32px] leading-tight whitespace-nowrap text-[#7f0606] text-center mt-3">{c.title}</h2>
          <div className="h-px bg-[#7f0606]/20 my-4" />
          <div className="grid grid-cols-[1fr_1.1fr] items-center gap-3">
            <img
              src={photo}
              alt=""
              className="w-full aspect-[3/4] object-cover rounded-2xl border-4 border-white shadow-lg"
            />
            <div className="space-y-6">
              {c.accounts.map((account) => (
                <GiftAccount key={account.number} account={account} c={c} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Thank You: ảnh lớn loang đỏ ở dưới, chữ cảm ơn + ký tên */
function ThankYou({ t }) {
  const H = 590;
  const b = boxIn(H);
  return (
    <Frame H={H} className="overflow-hidden text-center text-white">
      <img src={images.thankYou} alt="" className="absolute inset-0 h-full w-full object-cover object-[center_12%]" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-40% via-[#7f0606]/75 via-[62%] to-[#7f0606] to-[86%]" />
      <div style={b(0, 312, 420, 77)}>
        <Reveal variant="down" duration={3}>
          <h2 className="font-pinyon leading-[1.5] [text-shadow:0_2px_6px_rgba(0,0,0,0.4)]" style={{ fontSize: fz(48) }}>{t.title}</h2>
        </Reveal>
      </div>
      <p className="font-lora leading-[1.6] [text-wrap:balance]" style={{ ...b(34, 392, 352, 72), fontSize: fz(14.5) }}>{t.text}</p>
      <p className="font-pinyon leading-[1.5]" style={{ ...b(0, 492, 420, 44), fontSize: fz(26) }}>{t.sign}</p>
    </Frame>
  );
}

function WeddingPage() {
  const c = content;
  const guest = useGuestName(c.invitation.defaultGuest);
  const [giftOpen, setGiftOpen] = useState(false);
  const closeGift = useCallback(() => setGiftOpen(false), []);
  const [nameA, nameB] = c.families.fullNames;

  return (
    <div className="min-h-screen bg-[#efe9e7] font-lora">
      <BackgroundMusic src={c.music.src} volume={c.music.volume} />
      <FallingEffects />
      {c.rsvp.show && <WishBar label={c.rsvp.barLabel} />}

      <main className="relative mx-auto max-w-[420px] overflow-hidden bg-white shadow-2xl [container-type:inline-size]" style={{ color: RED }}>
        <Cover c={c.hero} />

        <section className="pt-[8%] text-center">
          <Reveal variant="down" duration={3}>
            <p className="whitespace-pre-line font-dancing leading-[1.6]" style={{ fontSize: fz(20) }}>{c.hero.verse}</p>
          </Reveal>
          <div className="mx-auto mb-[4%] mt-[3.5%] w-px bg-[#7f0606]" style={{ height: fz(46) }} />
        </section>
        <DateStrip parts={c.invitation.dateParts} />

        {c.calendar.dateIso && (
          <section className="pt-[10%]">
            <MonthCalendar dateIso={c.calendar.dateIso} />
          </section>
        )}
        <Reveal variant="fade" duration={3}>
          {/* Ảnh hoa dọc 268×798 nằm ngang như mẫu */}
          <Frame H={130}>
            <img src={images.deco.calla} alt="" className="max-w-none" style={{ position: "absolute", left: "39%", top: "50%", width: "22%", transform: "translateY(-50%) rotate(90deg)" }} />
          </Frame>
        </Reveal>

        {/* Lời mời + tên khách + tên hai người */}
        <section className="pt-[4%] text-center uppercase">
          <p className="font-notoserif leading-[1.6] tracking-wide" style={{ fontSize: fz(17) }}>{c.invitation.kicker}</p>
          <p className="mx-auto w-fit border-b border-[#7f0606]/25 px-[4%] font-guest normal-case leading-[1.5]" style={{ fontSize: fz(guest.length > 18 ? 26 : 34) }}>{guest}</p>
          <p className="mt-[2%] whitespace-pre-line font-notoserif leading-[1.65] tracking-wide" style={{ fontSize: fz(16) }}>{c.invitation.title}</p>
          <div className="relative pt-[6%]">
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center pt-[4%] font-pinyon normal-case opacity-10" style={{ fontSize: fz(110) }} aria-hidden>&amp;</span>
            <Reveal variant="zoom" duration={2}>
              <p className="font-cormorant font-semibold leading-[1.3]" style={{ fontSize: fz(44) }}>{nameA}</p>
              <p className="font-cormorant font-semibold leading-[1.3]" style={{ fontSize: fz(44) }}>{nameB}</p>
            </Reveal>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-x-[3%] px-[1%] pt-[8%]">
          {c.families.sides.map((side, i) => (
            <Reveal key={side.label} variant={i ? "right" : "left"} duration={3}>
              <FamilySide side={side} />
            </Reveal>
          ))}
        </section>
        <Reveal variant="fade" duration={3}>
          <img src={images.deco.bouquet} alt="" className="mx-auto my-[5%] w-[42%]" />
        </Reveal>

        <section className="space-y-[10px] pb-[5%]">
          {c.events.items.map((item) => (
            <EventCard key={item.id} item={item} mapLabel={c.events.mapLabel} />
          ))}
        </section>

        <QuoteImage text={c.quoteImage} />
        <section className="pt-[3%]">
          <Portraits people={c.couple.map((p) => ({ ...p, photo: images[p.photo] }))} />
        </section>
        <p className="whitespace-pre-line px-[6%] pb-[7%] pt-[3%] text-center [text-wrap:balance] font-dancing leading-[1.6]" style={{ fontSize: fz(18.5) }}>{c.love}</p>

        <Memories m={c.memories} list={images.album} />

        {c.rsvp.show && (
          <section className="pt-[4%]">
            <RsvpForm c={c.rsvp} />
          </section>
        )}
        {c.gift.accounts.length > 0 ? (
          <div className="py-[9%] text-center">
            <button
              type="button"
              onClick={() => setGiftOpen(true)}
              className="inline-flex min-h-[46px] w-[69%] items-center justify-center gap-3 rounded-full border border-[#7f0606] bg-white font-lora uppercase animate-pulse-3"
              style={{ fontSize: fz(16) }}
            >
              <Gift className="h-[1.4em] w-[1.4em]" aria-hidden />
              {c.gift.button}
            </button>
          </div>
        ) : (
          <div className="h-10" />
        )}

        <ThankYou t={c.thanks} />
      </main>

      {giftOpen && <GiftModal c={c.gift} photo={images.gift} onClose={closeGift} />}
    </div>
  );
}

/** Mạng yếu: ảnh tải hỏng thì tự tải lại tối đa 5 lần (1s, 2s, 4s…) thay vì để trống */
window.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const n = Number(img.dataset.retry || 0) + 1;
    if (n > 5) return;
    img.dataset.retry = n;
    const url = new URL(img.src);
    url.searchParams.set("tai-lai", n);
    setTimeout(() => {
      img.loading = "eager";
      img.src = url.href;
    }, 500 * 2 ** n);
  },
  true,
);

/* StrictMode tắt: trong dev mount 2 lần có thể hủy thẻ audio → nhạc tắt giữa chừng. */
createRoot(document.getElementById("root")).render(isGuestLinksPage() ? <GuestLinksPage /> : <WeddingPage />);
