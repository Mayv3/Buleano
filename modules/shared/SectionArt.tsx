const ink = "#35264c",
  purple = "#9872f4",
  mint = "#68dec5",
  peach = "#ffab90",
  gold = "#ffda80",
  paper = "#fffcf7";
function Coin({ x, y, r = 17 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 17})`}>
      <circle r="17" fill={gold} />
      <circle r="12" stroke="#d98937" />
      <path d="M5-5C-3-11-10-1 0 0S3 11-5 5M0-10V10" />
    </g>
  );
}
function Pile({ x, y, count }: { x: number; y: number; count: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: count }, (_, i) => (
        <rect
          key={i}
          x={i % 2 ? 2 : 0}
          y={-7 * i - 7}
          width="42"
          height="7"
          rx="3"
          fill={gold}
        />
      ))}
    </g>
  );
}
function Note({
  x,
  y,
  angle = 0,
  color = paper,
}: {
  x: number;
  y: number;
  angle?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect width="69" height="78" rx="6" fill={color} />
      <path d="M13 17h26m-26 12h44M13 41h38M13 53h14" />
      <path d="m39 60 6 6 14-18" stroke="#278e75" strokeWidth="5" />
    </g>
  );
}
function Cat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-27 10V-18L-13-7Q0-11 13-7L27-18V12Q28 32 0 32T-27 10"
        fill="#42335f"
      />
      <g fill="#fff2bf" stroke="none">
        <ellipse cx="-11" cy="9" rx="6" ry="8" />
        <ellipse cx="11" cy="9" rx="6" ry="8" />
      </g>
      <path d="M-12 8v4m22-4v4" strokeWidth="5" />
      <path d="m-2 17 2 2 2-2m-25 1-12-2m57 2 13-2" stroke="#ffcccc" />
    </g>
  );
}
function Envelope({
  x,
  y,
  color = paper,
}: {
  x: number;
  y: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="88" height="56" rx="5" fill={color} />
      <path d="m3 53 41-31 41 31" fill={color} />
      <path d="m1 3 43 32L87 3" fill={paper} />
      <circle cx="44" cy="34" r="7" fill={peach} />
    </g>
  );
}
function Bars() {
  return (
    <g>
      <path d="M93 128V99h28v29Z" fill={peach} />
      <path d="M133 128V78h28v50Z" fill={mint} />
      <path d="M173 128V55h28v73Z" fill={purple} />
      <path d="m78 91 49-38 18 7 47-38m-22 1 22-1-2 22" strokeWidth="4" />
    </g>
  );
}
function Gear({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      <path
        fill={mint}
        d="M-6-32H6l2 8 7 3 7-4 8 9-5 7 2 6 7 3-2 12-9 1-4 6 2 8-11 5-5-7h-9l-6 7-10-6 2-8-4-6-9-2-1-11 8-4 2-6-4-7 8-8 8 4 6-3Z"
      />
      <circle r="12" fill={paper} />
    </g>
  );
}
function Scene({ page }: { page: string }) {
  switch (page) {
    case "CRM":
      return (
        <>
          <path
            d="M14 85c25-46 46 18 75-24S55 45 62 76c12 50 124 40 178-38"
            stroke="#9872f4"
            strokeDasharray="4 7"
          />
          <g transform="rotate(-9 142 75)">
            <Envelope x={102} y={65} color={mint} />
          </g>
          <path fill={paper} d="m181 35 98-18-38 66-20-26Z" />
          <path fill={purple} d="m215 54 64-37-51 46-14 13Z" />
          <path fill="#7042cb" d="m214 76 14-13 6 7Z" />
          <Cat x={247} y={102} />
        </>
      );
    case "Clientes":
      return (
        <>
          <rect x="80" y="35" width="138" height="93" rx="10" fill={purple} />
          <rect x="90" y="28" width="138" height="93" rx="10" fill={paper} />
          <path d="M82 45h18M82 69h18M82 93h18" strokeWidth="6" />
          <circle cx="142" cy="63" r="16" fill={gold} />
          <path d="M116 101q2-23 26-23t26 23Z" fill={mint} />
          <path d="M180 60h30m-30 14h24" />
          <g transform="translate(208 91) scale(.72)">
            <Envelope x={0} y={0} color={peach} />
          </g>
        </>
      );
    case "Proyectos":
      return (
        <>
          <path d="M83 126V38q0-6 6-6h46l16 15h74v79Z" fill={peach} />
          <Note x={124} y={33} angle={-9} />
          <Note x={171} y={29} angle={10} />
          <path d="M85 128 70 69h146l15 59Z" fill={purple} />
          <path d="M96 87h46" stroke={paper} strokeWidth="6" />
          <path d="m228 126 11-31 31-54 15 9-32 55Z" fill={gold} />
          <path d="m228 126 11-31 14 10Z" fill={paper} />
        </>
      );
    case "Cobros":
      return (
        <>
          <Note x={94} y={45} angle={-9} />
          <Note x={141} y={23} angle={7} />
          <path d="M130 74h102v54H130q-9 0-9-10V84q0-10 9-10Z" fill={mint} />
          <rect x="197" y="89" width="42" height="23" rx="8" fill={purple} />
          <circle cx="208" cy="100" r="3" fill={gold} />
          <Pile x={77} y={129} count={3} />
          <Coin x={248} y={54} />
        </>
      );
    case "Vendedores":
      return (
        <>
          <Bars />
          <Cat x={229} y={101} />
          <path d="M207 82v-9c0-36 48-36 48 2v7" strokeWidth="6" />
          <rect x="198" y="92" width="12" height="24" rx="5" fill={peach} />
          <rect x="249" y="92" width="12" height="24" rx="5" fill={peach} />
          <path d="M203 114q0 12 21 11" strokeWidth="4" />
        </>
      );
    case "Comisiones":
      return (
        <>
          <Pile x={71} y={129} count={4} />
          <Pile x={225} y={129} count={6} />
          <Coin x={90} y={81} />
          <Coin x={247} y={67} />
          <g transform="rotate(-7 170 80)">
            <rect x="128" y="30" width="80" height="95" rx="12" fill={purple} />
            <rect x="138" y="41" width="60" height="21" rx="4" fill={paper} />
            {Array.from({ length: 9 }, (_, i) => (
              <rect
                key={i}
                x={139 + (i % 3) * 20}
                y={71 + Math.floor(i / 3) * 15}
                width="13"
                height="9"
                rx="3"
                fill={i === 8 ? gold : mint}
              />
            ))}
          </g>
        </>
      );
    case "Finanzas":
      return (
        <>
          <Bars />
          <Pile x={214} y={129} count={5} />
          <Pile x={242} y={129} count={2} />
          <Coin x={234} y={72} r={20} />
        </>
      );
    case "Infraestructura":
      return (
        <>
          <path
            fill={paper}
            d="M108 79a21 21 0 0 1 1-42c8-30 56-29 65 0a30 30 0 0 1 49 7c35-4 40 35 8 35Z"
          />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(119 ${70 + i * 29})`}>
              <rect width="114" height="28" rx="6" fill={i ? purple : mint} />
              <path d="M11 14h33" />
              <circle cx="90" cy="14" r="4" fill={gold} />
              <circle cx="103" cy="14" r="4" fill={paper} />
            </g>
          ))}
          <Cat x={90} y={101} />
        </>
      );
    case "Marketing":
      return (
        <>
          <path d="m124 86 15 39h24l-15-47Z" fill={peach} />
          <path d="M142 56q35-6 73-35v97q-41-29-73-31Z" fill={purple} />
          <ellipse cx="215" cy="69" rx="14" ry="48" fill={paper} />
          <rect x="100" y="54" width="50" height="36" rx="9" fill={mint} />
          <path
            d="m247 47 18-14m-17 34h27m-28 21 18 12"
            strokeWidth="5"
            stroke="#ef9560"
          />
          <Cat x={89} y={101} />
        </>
      );
    case "Recursos":
      return (
        <>
          <path d="M79 101h156v27H79q-21-11 0-27Z" fill={purple} />
          <rect x="91" y="78" width="159" height="23" rx="8" fill={mint} />
          <path
            fill={paper}
            d="M158 52q-28-23-79-19v51q46-5 79 10 21-15 81-10V33q-42-3-81 19Z"
          />
          <path d="M158 52v41m-60-43 35 6m-35 8 35 6m51-15 34-6" />
          <path d="M205 34v34l9-9 9 7V33Z" fill={peach} />
        </>
      );
    case "Asistente MCP":
      return (
        <>
          <path d="M163 35V19" />
          <circle cx="163" cy="16" r="6" fill={gold} />
          <rect x="93" y="55" width="141" height="40" rx="12" fill={purple} />
          <rect x="106" y="34" width="115" height="93" rx="25" fill={paper} />
          <rect x="119" y="52" width="90" height="46" rx="17" fill="#43335e" />
          <path
            d="M141 70v10m43-10v10m-27 2q6 6 12 0"
            stroke={mint}
            strokeWidth="6"
          />
          <path
            d="M220 31q0-15 14-15h40q13 0 13 15v14q0 13-14 13h-30l-14 12 2-14q-11-1-11-13Z"
            fill={mint}
          />
          <path d="M238 36h1m13 0h1m13 0h1" strokeWidth="5" />
        </>
      );
    case "Configuración":
      return (
        <>
          <Gear x={118} y={81} r={44} />
          <Gear x={195} y={44} r={25} />
          <Cat x={224} y={101} />
          <path d="m189 126 20-51 15 6-20 49Z" fill={gold} />
        </>
      );
    default:
      return null;
  }
}
export default function SectionArt({ page }: { page: string }) {
  return (
    <svg
      className="section-art"
      viewBox="0 0 330 148"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M56 128C18 81 92 83 112 46c31-56 96-13 127 10 13 10 82 13 45 72Z"
        fill="var(--illustration-base)"
      />
      <ellipse cx="171" cy="130" rx="134" ry="6" fill="var(--illustration-shadow)" />
      <path
        d="M55 31q1 12 11 13-10 2-11 14-2-12-12-14 10-1 12-13m240 49q0 8 8 10-8 1-8 11-2-10-9-11 7-2 9-10"
        fill={purple}
      />
      <circle cx="74" cy="63" r="4" fill={gold} />
      <g
        stroke={ink}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Scene page={page} />
        <path d="M50 130h238" />
      </g>
    </svg>
  );
}
