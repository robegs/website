import { OrganIcon } from "./Anatomy";
export function HabitPicture({ id }: { id: string }) {
  return (
    <svg
      className="habit-picture"
      viewBox="0 0 220 140"
      role="img"
      aria-label={
        {
          variety: "A plate with a variety of foods",
          chew: "A mouth chewing food",
          water: "A glass of water",
          teeth: "A toothbrush cleaning teeth",
          sleep: "A child resting in bed",
        }[id] || "Healthy habit"
      }
    >
      <rect x="5" y="5" width="210" height="130" rx="25" fill="#edf5e8" />
      {id === "variety" ? (
        <>
          <ellipse
            cx="110"
            cy="72"
            rx="70"
            ry="48"
            fill="#fff"
            stroke="#b4c6a9"
            strokeWidth="3"
          />
          <circle cx="78" cy="67" r="18" fill="#d77b6c" />
          <path d="M77 50L83 38" stroke="#729852" strokeWidth="4" />
          <path d="M119 45L149 78 111 92Z" fill="#e9b65b" />
          <path
            d="M76 91Q106 69 132 100"
            fill="none"
            stroke="#82a567"
            strokeWidth="16"
            strokeLinecap="round"
          />
        </>
      ) : id === "water" ? (
        <>
          <path
            d="M77 31H145L135 113H87Z"
            fill="#e4f5ff"
            stroke="#67a6bf"
            strokeWidth="4"
          />
          <path
            d="M82 61Q101 51 115 61Q130 69 141 60L135 110H87Z"
            fill="#9dd2e5"
          />
          <path
            d="M103 32L121 17H155"
            stroke="#e8b060"
            strokeWidth="5"
            fill="none"
          />
        </>
      ) : id === "sleep" ? (
        <>
          <rect x="44" y="74" width="138" height="35" rx="9" fill="#ad9bcf" />
          <path d="M42 54V121M182 65V121" stroke="#9275ac" strokeWidth="8" />
          <rect x="50" y="61" width="44" height="25" rx="10" fill="white" />
          <circle cx="80" cy="64" r="17" fill="#efc7a6" />
          <path d="M75 64H84" stroke="#66576a" strokeWidth="3" />
          <path d="M102 66Q145 43 171 78V101H98Z" fill="#91bfb4" />
          <text x="139" y="43" fontSize="22" fill="#8f81b0">
            z z
          </text>
        </>
      ) : id === "teeth" ? (
        <>
          <path
            d="M66 33Q82 22 100 35Q119 22 134 34Q140 54 130 72L122 109Q114 121 106 88Q99 72 92 90Q84 122 76 109L69 74Q57 54 66 33"
            fill="white"
            stroke="#88b5b3"
            strokeWidth="3"
          />
          <path
            d="M126 61L182 99"
            stroke="#d49dc0"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M122 47L143 62M118 53L139 68M115 59L136 74"
            stroke="#7aa9b2"
            strokeWidth="5"
          />
        </>
      ) : (
        <>
          <ellipse cx="110" cy="71" rx="55" ry="35" fill="#d9768d" />
          <ellipse cx="110" cy="71" rx="42" ry="22" fill="#874955" />
          <path d="M72 54H148V68H72Z" fill="white" />
          <path d="M87 54V68M102 54V68M117 54V68M132 54V68" stroke="#c9c4c0" />
          <circle cx="108" cy="81" r="8" fill="#e9b263" />
          <path
            d="M45 47L36 38M177 47L186 38"
            stroke="#d3a656"
            strokeWidth="4"
          />
        </>
      )}
    </svg>
  );
}
export function Teamwork() {
  return (
    <div
      className="teamwork"
      role="img"
      aria-label="Nutrients from the small intestine and oxygen from the lungs join the blood. The heart pumps blood to deliver both to body parts."
    >
      <div className="team-sources">
        <div>
          <OrganIcon id="small-intestine" />
          <b>Nutrients</b>
          <span className="supply nutrient" />
        </div>
        <div>
          <OrganIcon id="lungs" />
          <b>Oxygen</b>
          <span className="supply oxygen" />
        </div>
      </div>
      <div className="team-heart">
        <OrganIcon id="heart" />
        <b>Blood delivers both</b>
        <span className="supply both" />
      </div>
      <div className="team-target">
        Body parts
        <br />
        <small>Energy, growth & repair</small>
      </div>
    </div>
  );
}
