import type { ReactNode } from "react";
import { vocabulary, word } from "../data/curriculum";
import type { System } from "../types";
const shapes: Record<
  string,
  { shape: ReactNode; box: string; x: number; y: number }
> = {
  mouth: {
    shape: (
      <>
        <ellipse cx="180" cy="80" rx="17" ry="9" fill="#d96b7e" />
        <path d="M165 79Q180 91 195 79" fill="#7e3d53" />
      </>
    ),
    box: "157 65 46 30",
    x: 180,
    y: 80,
  },
  teeth: {
    shape: (
      <path
        d="M165 77H195V83H165ZM173 77V83M181 77V83M188 77V83"
        fill="#fff"
        stroke="#bca99d"
        strokeWidth="1"
      />
    ),
    box: "158 68 44 24",
    x: 180,
    y: 77,
  },
  tongue: {
    shape: (
      <path
        d="M171 85Q180 78 189 85Q180 96 171 85"
        fill="#f29caa"
        stroke="#b94860"
      />
    ),
    box: "161 74 38 29",
    x: 180,
    y: 88,
  },
  esophagus: {
    shape: (
      <path
        d="M182 91Q191 151 187 207L196 219"
        fill="none"
        stroke="#d99760"
        strokeWidth="10"
        strokeLinecap="round"
      />
    ),
    box: "171 87 36 141",
    x: 187,
    y: 143,
  },
  stomach: {
    shape: (
      <path
        d="M196 211C203 222 208 219 218 212C245 202 250 246 230 258C213 272 183 257 185 240C187 230 201 239 196 211Z"
        fill="#f1a278"
        stroke="#bb612d"
        strokeWidth="3"
      />
    ),
    box: "178 201 74 70",
    x: 218,
    y: 237,
  },
  liver: {
    shape: (
      <path
        d="M128 215Q147 203 181 211L200 223Q181 245 136 247Q116 239 128 215Z"
        fill="#bc6d47"
        stroke="#914f36"
        strokeWidth="3"
      />
    ),
    box: "115 198 92 57",
    x: 151,
    y: 227,
  },
  pancreas: {
    shape: (
      <path
        d="M168 263Q189 251 227 266Q234 276 212 277L178 273Z"
        fill="#e8b551"
        stroke="#af7f23"
        strokeWidth="3"
      />
    ),
    box: "158 246 82 40",
    x: 198,
    y: 266,
  },
  "small-intestine": {
    shape: (
      <>
        <rect x="147" y="289" width="64" height="58" rx="12" fill="#ffddaa" />
        <path
          d="M155 295H201Q215 301 201 307H158Q145 313 158 319H201Q214 325 201 331H157Q147 339 160 343H197"
          stroke="#e19455"
          strokeWidth="9"
          fill="none"
          strokeLinecap="round"
        />
      </>
    ),
    box: "140 283 79 70",
    x: 179,
    y: 316,
  },
  "large-intestine": {
    shape: (
      <path
        d="M143 342V291Q141 278 155 278H208Q225 278 225 292V340Q226 355 208 355H185"
        fill="none"
        stroke="#bd7848"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
    box: "130 266 106 103",
    x: 225,
    y: 307,
  },
  rectum: {
    shape: (
      <path
        d="M185 353V379"
        fill="none"
        stroke="#ad6746"
        strokeWidth="15"
        strokeLinecap="round"
      />
    ),
    box: "169 343 32 46",
    x: 185,
    y: 372,
  },
  nose: {
    shape: (
      <path
        d="M176 57L169 69Q176 75 186 69L181 57"
        fill="#88bfdd"
        stroke="#407da8"
        strokeWidth="2"
      />
    ),
    box: "157 48 42 36",
    x: 175,
    y: 65,
  },
  pharynx: {
    shape: (
      <path
        d="M180 72Q193 75 191 96"
        stroke="#438db5"
        strokeWidth="8"
        fill="none"
      />
    ),
    box: "172 66 28 36",
    x: 191,
    y: 91,
  },
  larynx: {
    shape: (
      <path
        d="M185 100H199L196 116H188Z"
        fill="#81bbd5"
        stroke="#397da5"
        strokeWidth="2"
      />
    ),
    box: "175 94 34 29",
    x: 192,
    y: 108,
  },
  trachea: {
    shape: (
      <>
        <path d="M192 116V162" stroke="#70afca" strokeWidth="10" />
        {[121, 130, 139, 148].map((y) => (
          <path key={y} d={`M187 ${y}H197`} stroke="#3f84a6" strokeWidth="2" />
        ))}
      </>
    ),
    box: "179 111 27 58",
    x: 192,
    y: 139,
  },
  bronchi: {
    shape: (
      <path
        d="M192 160L160 179M192 160L216 179"
        stroke="#488dac"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
    ),
    box: "146 148 83 42",
    x: 190,
    y: 166,
  },
  lungs: {
    shape: (
      <>
        <path
          d="M177 145Q146 137 132 173Q116 204 130 219Q148 230 177 212Z"
          fill="#9ad3e6"
          stroke="#407fa8"
          strokeWidth="3"
        />
        <path
          d="M201 145Q232 139 244 174Q260 207 245 221Q223 230 204 211L201 183Z"
          fill="#9ad3e6"
          stroke="#407fa8"
          strokeWidth="3"
        />
        <path
          d="M163 174L147 194M163 174L166 204M218 174L232 194M218 174L217 207"
          fill="none"
          stroke="#6ca9ca"
          strokeWidth="3"
        />
      </>
    ),
    box: "116 135 145 100",
    x: 144,
    y: 194,
  },
  diaphragm: {
    shape: (
      <path
        d="M123 239Q184 207 252 239"
        stroke="#586bb5"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
    ),
    box: "113 211 150 45",
    x: 186,
    y: 226,
  },
  heart: {
    shape: (
      <>
        <path
          d="M185 171C170 151 155 175 168 192L192 212L210 188C221 166 197 153 185 171Z"
          fill="#e37182"
          stroke="#a93c57"
          strokeWidth="3"
        />
        <path
          d="M187 169V154H197V168"
          fill="none"
          stroke="#c54a66"
          strokeWidth="6"
        />
      </>
    ),
    box: "154 147 67 72",
    x: 189,
    y: 183,
  },
  arteries: {
    shape: (
      <path
        d="M196 185V291M196 240L224 273 252 310M196 240L142 273 112 310M196 291L218 403M196 291L160 403M196 157V106"
        fill="none"
        stroke="#d45c73"
        strokeWidth="7"
        strokeLinecap="round"
      />
    ),
    box: "101 99 161 313",
    x: 218,
    y: 290,
  },
  veins: {
    shape: (
      <path
        d="M178 187V287M178 230L232 266 261 303M178 230L132 266 104 303M178 287L208 403M178 287L150 403M178 158V106"
        fill="none"
        stroke="#5d87bd"
        strokeWidth="6"
        strokeLinecap="round"
      />
    ),
    box: "95 99 174 313",
    x: 155,
    y: 284,
  },
  "blood-vessels": {
    shape: (
      <>
        <path
          d="M151 158L126 130M151 158L126 172M151 158V206M208 267L234 247M208 267L234 284M208 267V306"
          fill="none"
          stroke="#ab6d9d"
          strokeWidth="5"
        />
      </>
    ),
    box: "116 119 130 199",
    x: 130,
    y: 160,
  },
};
export function OrganIcon({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  const s = shapes[id];
  if (s)
    return (
      <svg
        className={"organ-icon " + className}
        viewBox={s.box}
        role="img"
        aria-label={word(id)?.en || id}
      >
        {s.shape}
      </svg>
    );
  return (
    <svg
      className={"organ-icon " + className}
      viewBox="0 0 100 100"
      role="img"
      aria-label={word(id)?.en || id}
    >
      {id === "blood" ? (
        <path
          d="M50 10C46 25 20 48 23 68A27 27 0 0 0 77 68C80 48 54 25 50 10"
          fill="#da6678"
        />
      ) : id === "pulse" ? (
        <path
          d="M5 55H25L37 29 51 77 66 39 76 55H95"
          stroke="#ce5773"
          strokeWidth="7"
          fill="none"
        />
      ) : id === "inhale" || id === "exhale" ? (
        <>
          <circle cx="50" cy="50" r="39" fill="#d3edf7" />
          <path
            d={
              id === "inhale"
                ? "M15 50H75L60 35M75 50L60 65"
                : "M85 50H25L40 35M25 50L40 65"
            }
            stroke="#317ca5"
            strokeWidth="8"
            fill="none"
          />
        </>
      ) : id === "nutrients" ? (
        <>
          <rect x="16" y="18" width="28" height="28" rx="8" fill="#edb657" />
          <circle cx="68" cy="32" r="17" fill="#a2c893" />
          <path d="M49 55L75 86H23Z" fill="#db8763" />
        </>
      ) : id === "waste" ? (
        <>
          <rect x="28" y="25" width="44" height="56" rx="8" fill="#a58b71" />
          <path d="M21 25H79M37 16H63" stroke="#705d4c" strokeWidth="6" />
        </>
      ) : (
        <>
          <circle
            cx="50"
            cy="50"
            r="34"
            fill={id === "oxygen" ? "#9dd2e9" : "#b8afd0"}
          />
          <text x="50" y="59" textAnchor="middle" fontSize="28" fill="#294d64">
            {id === "oxygen" ? "O₂" : "CO₂"}
          </text>
        </>
      )}
    </svg>
  );
}
export function Anatomy({
  layer = "digestive",
  selected,
  labels = false,
  onSelect,
  hidden = false,
  placed,
  breath,
  idPrefix = "body",
  journeyStep,
}: {
  layer?: System | "all";
  selected?: string;
  labels?: boolean;
  onSelect?: (id: string) => void;
  hidden?: boolean;
  placed?: string[];
  breath?: "in" | "out";
  idPrefix?: string;
  journeyStep?: number;
}) {
  const organs = vocabulary.filter(
    (v) => v.organ && (layer === "all" || v.system === layer),
  );
  // Draw broad organs first, then their connected airways and smaller parts.
  const order = [
    "arteries",
    "veins",
    "blood-vessels",
    "lungs",
    "esophagus",
    "liver",
    "stomach",
    "pancreas",
    "small-intestine",
    "large-intestine",
    "rectum",
    "nose",
    "pharynx",
    "larynx",
    "trachea",
    "bronchi",
    "diaphragm",
    "heart",
    "mouth",
    "teeth",
    "tongue",
  ];
  return (
    <svg
      className={`anatomy breath-${breath || "none"}`}
      viewBox="0 0 360 480"
      role="group"
      aria-label={`${layer} body diagram. Front view; your left is the body's right.`}
    >
      <path
        d="M148 103Q130 107 116 127L71 239Q66 257 80 263Q94 265 100 249L126 195L132 277L118 430Q117 452 139 452Q157 452 160 432L180 337L202 432Q205 452 223 452Q246 452 242 430L228 277L234 195L259 249Q266 266 280 260Q292 255 285 238L242 128Q231 108 212 103L204 91Q219 74 215 47Q211 16 180 16Q149 16 145 47Q141 76 156 92Z"
        fill="#f5eae0"
        stroke="#e5d6cd"
        strokeWidth="3"
      />
      <path
        d="M163 51H167M194 51H198"
        stroke="#b8a49d"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {order
        .filter((id) => organs.some((v) => v.id === id))
        .map((id, i) => {
          const s = shapes[id];
          const isPlaced = !placed || placed.includes(id);
          return (
            <g
              key={id}
              id={`${idPrefix}-${id}`}
              className={`organ organ-${id} ${selected === id ? "selected" : ""} ${!isPlaced ? "ghost" : ""}`}
              role={onSelect ? "button" : undefined}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={hidden ? `Body target ${i + 1}` : word(id).en}
              onClick={() => onSelect?.(id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect?.(id);
                }
              }}
            >
              <title>{hidden ? "Body part" : word(id).en}</title>
              {s.shape}
            </g>
          );
        })}
      {journeyStep !== undefined && (
        <g className="journey-marker" key={journeyStep} pointerEvents="none">
          <circle
            r="6"
            fill={layer === "digestive" ? "#ffcd4b" : "#f8fdff"}
            stroke={layer === "digestive" ? "#a56b13" : "#357b9b"}
            strokeWidth="2"
          >
            <animateMotion
              dur="1.5s"
              fill="freeze"
              path={
                (layer === "digestive"
                  ? [
                      "M180 80L180 80",
                      "M180 80Q191 106 187 143",
                      "M187 143L187 207Q197 219 218 237",
                      "M218 237Q238 263 209 285L179 316",
                      "M179 316L149 342L143 291Q143 278 155 278H208Q225 278 225 307",
                      "M225 307V340Q225 355 185 355V372",
                    ]
                  : [
                      "M175 65L175 65",
                      "M175 65Q193 75 191 91",
                      "M191 91L192 108",
                      "M192 108V139",
                      "M192 139V160L190 166",
                      "M190 166L160 179L144 194",
                    ])[journeyStep]
              }
            />
          </circle>
        </g>
      )}
      {labels &&
        organs.map((v, i) => {
          const s = shapes[v.id],
            left = i % 2 === 0,
            y =
              36 +
              Math.floor(i / 2) *
                Math.min(61, 400 / Math.ceil(organs.length / 2));
          return (
            <g key={v.id} className="diagram-label" pointerEvents="none">
              <path
                d={`M${s.x} ${s.y}L${left ? 77 : 283} ${y}`}
                stroke="#8a809a"
                strokeWidth="1"
                fill="none"
              />
              <rect
                x={left ? 0 : 275}
                y={y - 10}
                width="85"
                height="22"
                rx="5"
                fill="#fff"
              />
              <text
                x={left ? 42 : 317}
                y={y + 4}
                textAnchor="middle"
                fontSize="10"
                fill="#3e3654"
              >
                {v.en}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
