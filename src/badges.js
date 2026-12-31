var eA = I(wB());
function MoveBadge({
  category: A,
  className: B
}) {
  let g = categories[A],
    C = {
      brilliant: "!!",
      great: "!",
      tricky: "!?",
      inaccuracy: "?!",
      mistake: "?",
      blunder: "??"
    }[A];
  return eA.jsxs("svg", {
    viewBox: "0 0 24 24",
    className: B,
    role: "img",
    "aria-label": g.label,
    children: [eA.jsx("title", {
      children: g.label
    }), eA.jsx("circle", {
      cx: "12",
      cy: "12",
      r: "11.6",
      fill: g.color,
      stroke: "rgba(255,255,255,.85)",
      strokeWidth: ".65"
    }), C && eA.jsx("text", {
      x: "12",
      y: "12.6",
      textAnchor: "middle",
      dominantBaseline: "central",
      fill: "#fff",
      fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 900,
      fontSize: C.length > 1 ? 14.5 : 17.5,
      letterSpacing: "-0.7",
      children: C
    }), A === "best" && eA.jsx("polygon", {
      fill: "#fff",
      points: "12 4.4 14.3 9.3 19.6 9.9 15.6 13.4 16.8 18.6 12 15.8 7.2 18.6 8.4 13.4 4.4 9.9 9.7 9.3"
    }), A === "excellent" && eA.jsxs("g", {
      fill: "#fff",
      children: [eA.jsx("rect", {
        x: "4.4",
        y: "11.2",
        width: "3.5",
        height: "8.1",
        rx: "0.7"
      }), eA.jsx("path", {
        d: "M9.5 19.3v-7.2c1.5-.4 2.6-1.6 3.2-3.2.3-.9.6-2.2 1.1-3 .3-.5 1-.6 1.4-.1.7.8.6 2 .2 3.2-.2.6-.4 1.2-.6 1.8h4.4c.8 0 1.4.7 1.2 1.5l-.9 5.4c-.1.8-.8 1.6-1.7 1.6H9.5z"
      }), eA.jsxs("g", {
        stroke: g.color,
        strokeWidth: "0.65",
        strokeLinecap: "round",
        opacity: "0.55",
        children: [eA.jsx("path", {
          d: "M15.1 13.6h4.5"
        }), eA.jsx("path", {
          d: "M14.9 15.7h4.2"
        })]
      })]
    }), A === "good" && eA.jsx("polyline", {
      points: "6.4 12.6 10.2 16.3 17.6 7.7",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "3",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }), A === "book" && eA.jsxs("g", {
      children: [eA.jsx("path", {
        fill: "#fff",
        d: "M12 7.1C10.4 5.8 8.2 5.2 5.3 5.2v12.5c2.9 0 5.1.6 6.7 1.9 1.6-1.3 3.8-1.9 6.7-1.9V5.2c-2.9 0-5.1.6-6.7 1.9z"
      }), eA.jsx("path", {
        d: "M12 7.1v12.5",
        stroke: g.color,
        strokeWidth: ".65"
      }), eA.jsxs("g", {
        stroke: g.color,
        strokeWidth: "0.8",
        strokeLinecap: "round",
        opacity: "0.65",
        children: [eA.jsx("path", {
          d: "M7 8.6c1.3-.1 2.4.1 3.4.6",
          fill: "none"
        }), eA.jsx("path", {
          d: "M7 11.2c1.3-.1 2.4.1 3.4.6",
          fill: "none"
        }), eA.jsx("path", {
          d: "M17 8.6c-1.3-.1-2.4.1-3.4.6",
          fill: "none"
        }), eA.jsx("path", {
          d: "M17 11.2c-1.3-.1-2.4.1-3.4.6",
          fill: "none"
        })]
      })]
    }), A === "miss" && eA.jsxs("g", {
      fill: "none",
      stroke: "#fff",
      strokeWidth: "2.1",
      strokeLinecap: "round",
      children: [eA.jsx("circle", {
        cx: "12",
        cy: "13",
        r: "6.4"
      }), eA.jsx("path", {
        d: "M12 9.6V13l2.6 1.8"
      }), eA.jsx("path", {
        d: "M9.6 3.4h4.8M12 3.4v3.2"
      })]
    })]
  });
}
function re({
  category: A,
  size: B = 30
}) {
  let g = categories[A];
  return eA.jsx("span", {
    className: "inline-flex shrink-0 items-center justify-center",
    style: {
      width: B,
      height: B,
      filter: "drop-shadow(0 1px 2px rgba(0,0,0,.35))"
    },
    title: g.label,
    children: eA.jsx(MoveBadge, {
      category: A,
      className: "h-full w-full"
    })
  });
}
function pC({
  text: A,
  compact: B = !1
}) {
  return eA.jsxs("div", {
    className: "coach-in flex items-end gap-2",
    children: [eA.jsx("img", {
      src: Fn,
      alt: "Capivara treinadora",
      draggable: !1,
      className: `${B ? "h-16 w-16" : "h-24 w-24"} shrink-0 rounded-full object-cover shadow-lg ring-2 ring-white/20`
    }), eA.jsxs("div", {
      className: "relative flex-1 rounded-2xl bg-white px-4 py-3 text-[15px] font-medium leading-snug text-neutral-800 shadow-lg",
      children: [eA.jsx("span", {
        className: "absolute -left-2 bottom-5 h-4 w-4 rotate-45 bg-white",
        "aria-hidden": !0
      }), A]
    })]
  }, A);
}
function Ue({
  name: A,
  dark: B,
  src: g,
  size: Q = 64
}) {
  let [C, f] = jb.useState(null),
    w = g !== null && g !== void 0 && C === g,
    e = (A.trim()[0] ?? "?").toUpperCase(),
    D = B ? "ring-black/60" : "ring-[#81b64c]";
  if (g && !w) return eA.jsx("img", {
    src: g,
    alt: `Foto de perfil de ${A}`,
    draggable: !1,
    onError: () => f(g),
    className: `shrink-0 rounded-xl object-cover shadow-lg ring-2 ${D}`,
    style: {
      width: Q,
      height: Q
    }
  });
  return eA.jsx("div", {
    className: `flex shrink-0 items-center justify-center rounded-xl font-black shadow-lg ring-2 ${B ? "bg-neutral-800 text-white" : "bg-neutral-100 text-neutral-700"} ${D}`,
    style: {
      width: Q,
      height: Q,
      fontSize: Math.round(Q * 0.47)
    },
    "aria-hidden": !0,
    children: e
  });
}
