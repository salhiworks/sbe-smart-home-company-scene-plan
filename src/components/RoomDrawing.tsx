// The Scene Plan's drawing: one room in one-point perspective, drawn in light
// lines on the dark band. What the scene does is set as data attributes on the
// <svg> (lights, blinds, music, screen) and which systems the visitor chose as
// data-sys-* attributes; the styles (src/styles/index.css, "Room drawing")
// turn them into light pools, a blind's height, speaker rings and a lit
// screen. A drawing of an idea, never a control and never a plan of a house.
import type { ReactNode } from 'react';
import type { RoomId, Scene, SystemId } from '../site/scene-plan';

// The room box: back wall 160–560 × 80–330 inside a 720 × 450 frame.
const BW = { x0: 160, x1: 560, y0: 80, y1: 330 };

/** A pool of light: an ellipse filled with the lamp gradient. */
const Pool = ({ cx, cy, rx, ry, kind }: { cx: number; cy: number; rx: number; ry: number; kind: 'ceiling' | 'feature' }) => (
  <ellipse className={`rd-pool rd-pool--${kind}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#rd-lamp)" />
);

/** A recessed downlight on the ceiling and its scallop of light on the back wall. */
const Downlight = ({ x, y = 52, pool = true }: { x: number; y?: number; pool?: boolean }) => (
  <g className="rd-sys-lighting">
    {pool ? <Pool cx={x} cy={BW.y0 + 46} rx={44} ry={64} kind="ceiling" /> : null}
    <ellipse className="rd-fitting rd-fitting--ceiling" cx={x} cy={y} rx={9} ry={3} />
  </g>
);

/** A standing lamp: stem and shade, with its glow on the wall and floor. */
const FloorLamp = ({ x, base, h = 130 }: { x: number; base: number; h?: number }) => (
  <g className="rd-sys-lighting">
    <Pool cx={x} cy={base - h + 8} rx={70} ry={80} kind="feature" />
    <Pool cx={x} cy={base + 4} rx={50} ry={9} kind="feature" />
    <line className="rd-line" x1={x} y1={base} x2={x} y2={base - h + 20} />
    <line className="rd-line" x1={x - 12} y1={base} x2={x + 12} y2={base} />
    <path className="rd-shade rd-fitting--feature" d={`M${x - 15} ${base - h + 22}h30l-7 -26h-16z`} />
  </g>
);

/** A table or bedside lamp on a surface at height `top`. */
const TableLamp = ({ x, top }: { x: number; top: number }) => (
  <g className="rd-sys-lighting">
    <Pool cx={x} cy={top - 30} rx={46} ry={46} kind="feature" />
    <line className="rd-line" x1={x} y1={top} x2={x} y2={top - 14} />
    <path className="rd-shade rd-fitting--feature" d={`M${x - 11} ${top - 14}h22l-5 -18h-12z`} />
  </g>
);

/** A wall light (sconce) on the back wall, washing up and down. */
const WallLight = ({ x, y }: { x: number; y: number }) => (
  <g className="rd-sys-lighting">
    <Pool cx={x} cy={y} rx={26} ry={62} kind="feature" />
    <rect className="rd-shade rd-fitting--feature" x={x - 5} y={y - 7} width={10} height={14} rx={2} />
  </g>
);

/** A pendant hanging from the ceiling to `drop`, lighting what is under it. */
const Pendant = ({ x, top = 38, drop, wide = false }: { x: number; top?: number; drop: number; wide?: boolean }) => (
  <g className="rd-sys-lighting">
    <Pool cx={x} cy={drop + 46} rx={wide ? 90 : 50} ry={wide ? 34 : 26} kind="feature" />
    <line className="rd-line rd-line--thin" x1={x} y1={top} x2={x} y2={drop} />
    {wide ? (
      <rect className="rd-shade rd-fitting--feature" x={x - 70} y={drop} width={140} height={7} rx={3} />
    ) : (
      <path className="rd-shade rd-fitting--feature" d={`M${x - 13} ${drop + 16}a13 13 0 0 1 26 0z`} />
    )}
  </g>
);

/** A window on the back wall with a blind (rolls from the top) and, optionally, curtains. */
function Window({ x, y, w, h, curtains = false, blind = true, view = true, blackout = false }: { x: number; y: number; w: number; h: number; curtains?: boolean; blind?: boolean; view?: boolean; blackout?: boolean }) {
  return (
    <g className="rd-window">
      {view ? <rect className="rd-view" x={x} y={y} width={w} height={h} /> : null}
      <rect className="rd-line rd-frame" x={x} y={y} width={w} height={h} />
      <line className="rd-line rd-line--thin" x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} />
      <line className="rd-line rd-line--thin" x1={x} y1={y + h * 0.42} x2={x + w} y2={y + h * 0.42} />
      {blind ? (
        <g className="rd-sys-shading">
          <rect className={`rd-blind${blackout ? ' rd-blind--blackout' : ''}`} x={x + 2} y={y + 2} width={w - 4} height={h - 4} style={{ transformOrigin: `${x}px ${y}px` }} />
          <rect className="rd-headrail" x={x - 3} y={y - 6} width={w + 6} height={6} rx={1.5} />
        </g>
      ) : null}
      {curtains ? (
        <g className="rd-sys-shading">
          <line className="rd-line" x1={x - 26} y1={y - 12} x2={x + w + 26} y2={y - 12} />
          <rect className="rd-curtain rd-curtain--l" x={x - 24} y={y - 10} width={w / 2 + 24} height={h + 34} style={{ transformOrigin: `${x - 24}px ${y}px` }} />
          <rect className="rd-curtain rd-curtain--r" x={x + w / 2} y={y - 10} width={w / 2 + 24} height={h + 34} style={{ transformOrigin: `${x + w + 24}px ${y}px` }} />
        </g>
      ) : null}
    </g>
  );
}

/** A speaker set into the ceiling, with the rings that show it playing. */
const Speaker = ({ x, y }: { x: number; y: number }) => (
  <g className="rd-sys-music">
    <g className="rd-rings">
      <path d={`M${x - 14} ${y + 10}a16 12 0 0 0 28 0`} />
      <path d={`M${x - 24} ${y + 16}a26 20 0 0 0 48 0`} />
      <path d={`M${x - 34} ${y + 22}a36 28 0 0 0 68 0`} />
    </g>
    <ellipse className="rd-speaker" cx={x} cy={y} rx={10} ry={4} />
  </g>
);

/** A Wi-Fi access point and the reach of its signal (dashed). */
const AccessPoint = ({ x, y, cls = 'rd-sys-network' }: { x: number; y: number; cls?: string }) => (
  <g className={cls}>
    <path className="rd-signal" d={`M${x - 60} ${y + 26}a60 44 0 0 0 120 0`} />
    <path className="rd-signal" d={`M${x - 110} ${y + 46}a110 80 0 0 0 220 0`} />
    <ellipse className="rd-ap" cx={x} cy={y} rx={12} ry={4.5} />
  </g>
);

/** A panel radiator. */
const Radiator = ({ x, y, w, h = 30 }: { x: number; y: number; w: number; h?: number }) => (
  <g className="rd-sys-heating">
    <rect className="rd-warm" x={x - 6} y={y - 40} width={w + 12} height={h + 40} rx={6} />
    <rect className="rd-line rd-radiator" x={x} y={y} width={w} height={h} rx={2} />
    {Array.from({ length: Math.floor(w / 9) }, (_, i) => (
      <line key={i} className="rd-line rd-line--thin" x1={x + 6 + i * 9} y1={y + 4} x2={x + 6 + i * 9} y2={y + h - 4} />
    ))}
  </g>
);

/** Underfloor heating: the floor's warmth. */
const Underfloor = () => (
  <g className="rd-sys-heating">
    <polygon className="rd-warm rd-warm--floor" points={`${BW.x0},${BW.y1} ${BW.x1},${BW.y1} 680,440 40,440`} />
  </g>
);

/** A screen on the wall. */
const Screen = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g className="rd-sys-screen">
    <rect className="rd-screen-glow" x={x - 18} y={y - 14} width={w + 36} height={h + 28} rx={14} />
    <rect className="rd-screen" x={x} y={y} width={w} height={h} rx={2} />
  </g>
);

/** The room's keypad, drawn on the right-hand wall by the way in: the pressed button lit. */
function WallKeypad({ keys, active }: { keys: number; active: number }) {
  const n = Math.max(1, Math.min(keys, 5));
  return (
    <g className="rd-keypad" aria-hidden="true">
      <polygon className="rd-plate" points="610,164 632,176 632,226 610,216" />
      {Array.from({ length: n }, (_, i) => {
        const y = 171 + i * (40 / n);
        return <circle key={i} className={`rd-led${i === active ? ' rd-led--on' : ''}`} cx={614} cy={y + 4} r={1.6} />;
      })}
    </g>
  );
}

/** The box of the room: ceiling, walls and floor (and their lit twins). */
function RoomBox({ garden = false }: { garden?: boolean }) {
  const planes = garden
    ? { ceiling: '0,0 720,0 720,80 0,80', back: `0,80 720,80 720,${BW.y1} 0,${BW.y1}`, floor: `0,${BW.y1} 720,${BW.y1} 720,450 0,450` }
    : { ceiling: `0,0 720,0 ${BW.x1},${BW.y0} ${BW.x0},${BW.y0}`, back: `${BW.x0},${BW.y0} ${BW.x1},${BW.y0} ${BW.x1},${BW.y1} ${BW.x0},${BW.y1}`, floor: `${BW.x0},${BW.y1} ${BW.x1},${BW.y1} 720,450 0,450` };
  return (
    <>
      <polygon className={garden ? 'rd-sky' : 'rd-plane rd-plane--ceiling'} points={planes.ceiling} />
      <polygon className="rd-plane rd-plane--back" points={planes.back} />
      {!garden ? <polygon className="rd-plane rd-plane--side" points={`0,0 ${BW.x0},${BW.y0} ${BW.x0},${BW.y1} 0,450`} /> : null}
      {!garden ? <polygon className="rd-plane rd-plane--side" points={`720,0 ${BW.x1},${BW.y0} ${BW.x1},${BW.y1} 720,450`} /> : null}
      <polygon className={`rd-plane ${garden ? 'rd-plane--lawn' : 'rd-plane--floor'}`} points={planes.floor} />
      <g className="rd-lit">
        {!garden ? <polygon className="rd-lit-ceiling" points={planes.ceiling} /> : null}
        <polygon className="rd-lit-back" points={planes.back} />
        {!garden ? <polygon className="rd-lit-side" points={`0,0 ${BW.x0},${BW.y0} ${BW.x0},${BW.y1} 0,450`} /> : null}
        {!garden ? <polygon className="rd-lit-side" points={`720,0 ${BW.x1},${BW.y0} ${BW.x1},${BW.y1} 720,450`} /> : null}
        <polygon className="rd-lit-floor" points={planes.floor} />
      </g>
      {!garden ? (
        <g className="rd-edges">
          <line x1={0} y1={0} x2={BW.x0} y2={BW.y0} />
          <line x1={720} y1={0} x2={BW.x1} y2={BW.y0} />
          <line x1={0} y1={450} x2={BW.x0} y2={BW.y1} />
          <line x1={720} y1={450} x2={BW.x1} y2={BW.y1} />
          <rect x={BW.x0} y={BW.y0} width={BW.x1 - BW.x0} height={BW.y1 - BW.y0} />
          <line className="rd-skirting" x1={BW.x0} y1={BW.y1 - 7} x2={BW.x1} y2={BW.y1 - 7} />
        </g>
      ) : (
        <g className="rd-edges">
          <line x1={0} y1={80} x2={720} y2={80} />
          <line x1={0} y1={BW.y1} x2={720} y2={BW.y1} />
        </g>
      )}
    </>
  );
}

// ---- The rooms ---------------------------------------------------------------

function Kitchen() {
  return (
    <>
      <Underfloor />
      {/* wall cupboards with the strip light beneath */}
      <rect className="rd-line rd-furn" x={176} y={112} width={150} height={56} />
      <line className="rd-line rd-line--thin" x1={226} y1={112} x2={226} y2={168} />
      <line className="rd-line rd-line--thin" x1={276} y1={112} x2={276} y2={168} />
      <g className="rd-sys-lighting">
        <Pool cx={251} cy={190} rx={88} ry={20} kind="feature" />
        <line className="rd-strip rd-fitting--feature" x1={180} y1={171} x2={322} y2={171} />
      </g>
      {/* base units along the back wall */}
      <rect className="rd-line rd-furn" x={176} y={236} width={150} height={88} />
      <line className="rd-line" x1={172} y1={236} x2={330} y2={236} />
      <Window x={380} y={126} w={140} h={196} />
      <Downlight x={250} />
      <Downlight x={360} />
      <Downlight x={470} />
      <Pendant x={300} drop={196} />
      <Pendant x={420} drop={196} />
      {/* the island */}
      <polygon className="rd-line rd-furn" points="232,330 488,330 520,366 200,366" />
      <polygon className="rd-line rd-furn rd-furn--front" points="200,366 520,366 520,424 200,424" />
      <Speaker x={222} y={42} />
      <Speaker x={498} y={42} />
      <AccessPoint x={360} y={20} />
    </>
  );
}

function SittingRoom() {
  return (
    <>
      {/* the chimney breast */}
      <rect className="rd-line rd-furn rd-furn--wall" x={300} y={80} width={120} height={250} />
      <rect className="rd-line" x={326} y={262} width={68} height={68} />
      <Screen x={318} y={150} w={84} h={50} />
      <line className="rd-line rd-soundbar rd-sys-screen" x1={332} y1={214} x2={388} y2={214} />
      <WallLight x={282} y={160} />
      <WallLight x={438} y={160} />
      <Window x={184} y={118} w={92} h={170} curtains blind={false} />
      <Radiator x={186} y={292} w={88} h={26} />
      <Downlight x={250} />
      <Downlight x={470} />
      <FloorLamp x={140} base={398} h={150} />
      <FloorLamp x={600} base={404} h={150} />
      {/* a rug, then the sofa facing the fire */}
      <ellipse className="rd-rug" cx={360} cy={392} rx={210} ry={30} />
      <path className="rd-line rd-furn" d="M210 372h300v-30a10 10 0 0 0 -10 -10h-280a10 10 0 0 0 -10 10z" />
      <path className="rd-line rd-furn rd-furn--front" d="M196 372h328v40h-328z" />
      <Speaker x={230} y={28} />
      <Speaker x={490} y={28} />
    </>
  );
}

function Bedroom() {
  return (
    <>
      <Window x={430} y={120} w={104} h={150} curtains blackout />
      <Radiator x={438} y={290} w={88} h={26} />
      {/* the low light at skirting height */}
      <g className="rd-sys-lighting">
        <Pool cx={300} cy={326} rx={150} ry={10} kind="feature" />
        <line className="rd-strip rd-fitting--feature" x1={170} y1={326} x2={418} y2={326} />
      </g>
      <Downlight x={300} />
      <Downlight x={420} />
      {/* headboard and bed */}
      <rect className="rd-line rd-furn rd-furn--wall" x={214} y={214} width={172} height={84} rx={4} />
      <polygon className="rd-line rd-furn" points="222,298 378,298 420,360 180,360" />
      <polygon className="rd-line rd-furn rd-furn--front" points="180,360 420,360 420,396 180,396" />
      <path className="rd-line rd-line--thin" d="M232 300h56v18h-56zM312 300h56v18h-56z" />
      <rect className="rd-line rd-furn" x={168} y={262} width={34} height={36} />
      <rect className="rd-line rd-furn" x={398} y={262} width={34} height={36} />
      <TableLamp x={185} top={262} />
      <TableLamp x={415} top={262} />
      <Speaker x={250} y={26} />
      <Speaker x={470} y={26} />
    </>
  );
}

function Study() {
  return (
    <>
      <Window x={300} y={118} w={130} h={150} />
      <Radiator x={318} y={290} w={94} h={26} />
      {/* bookcase */}
      <rect className="rd-line rd-furn rd-furn--wall" x={456} y={96} width={92} height={234} />
      {[136, 176, 216, 256, 296].map((y) => (
        <line key={y} className="rd-line rd-line--thin" x1={456} y1={y} x2={548} y2={y} />
      ))}
      <Downlight x={260} />
      <Downlight x={460} />
      {/* the desk, its wired point and its lamp */}
      <rect className="rd-line rd-furn" x={170} y={262} width={118} height={8} />
      <line className="rd-line" x1={178} y1={270} x2={178} y2={330} />
      <line className="rd-line" x1={280} y1={270} x2={280} y2={330} />
      <g className="rd-sys-network">
        <rect className="rd-port" x={232} y={286} width={14} height={10} rx={1.5} />
      </g>
      <rect className="rd-line rd-screen-off" x={196} y={222} width={52} height={36} rx={2} />
      <g className="rd-sys-lighting">
        <Pool cx={262} cy={262} rx={44} ry={16} kind="feature" />
        <path className="rd-line" d="M276 262v-22l-10 -16" />
        <path className="rd-shade rd-fitting--feature" d="M258 226l14 -10l8 12l-14 6z" />
      </g>
      {/* chair */}
      <path className="rd-line rd-furn rd-furn--front" d="M206 340h52v-46h-52zM212 340l-8 64M252 340l8 64" />
      <Speaker x={360} y={28} />
      <AccessPoint x={520} y={20} />
    </>
  );
}

function MediaRoom() {
  return (
    <>
      <Screen x={214} y={104} w={292} h={156} />
      <Window x={176} y={118} w={0.001} h={0.001} blind={false} view={false} />
      {/* blackout on two windows on the side walls */}
      <g className="rd-side-windows">
        <polygon className="rd-line rd-view" points="40,120 110,140 110,270 40,280" />
        <polygon className="rd-sys-shading rd-blind rd-blind--side rd-blind--blackout" points="40,120 110,140 110,270 40,280" style={{ transformOrigin: '75px 125px' }} />
        <polygon className="rd-line rd-view" points="680,120 610,140 610,270 680,280" />
        <polygon className="rd-sys-shading rd-blind rd-blind--side rd-blind--blackout" points="680,120 610,140 610,270 680,280" style={{ transformOrigin: '645px 125px' }} />
      </g>
      <g className="rd-sys-lighting">
        <Pool cx={140} cy={210} rx={22} ry={60} kind="feature" />
        <Pool cx={580} cy={210} rx={22} ry={60} kind="feature" />
        <rect className="rd-shade rd-fitting--feature" x={134} y={204} width={10} height={14} rx={2} />
        <rect className="rd-shade rd-fitting--feature" x={576} y={204} width={10} height={14} rx={2} />
      </g>
      {/* step lights along the riser */}
      <g className="rd-sys-lighting">
        {[230, 300, 370, 440].map((x) => (
          <circle key={x} className="rd-step rd-fitting--feature" cx={x} cy={392} r={3} />
        ))}
      </g>
      {/* two rows of seats */}
      <path className="rd-line rd-furn" d="M214 352h292v-22a8 8 0 0 0 -8 -8h-276a8 8 0 0 0 -8 8z" />
      <line className="rd-line rd-line--thin" x1={287} y1={322} x2={287} y2={352} />
      <line className="rd-line rd-line--thin" x1={360} y1={322} x2={360} y2={352} />
      <line className="rd-line rd-line--thin" x1={433} y1={322} x2={433} y2={352} />
      <rect className="rd-line rd-furn rd-furn--front" x={176} y={386} width={368} height={14} />
      <path className="rd-line rd-furn rd-furn--front" d="M180 446h360v-30a10 10 0 0 0 -10 -10h-340a10 10 0 0 0 -10 10z" />
      <g className="rd-sys-screen">
        <rect className="rd-speaker-box" x={176} y={150} width={24} height={60} rx={2} />
        <rect className="rd-speaker-box" x={520} y={150} width={24} height={60} rx={2} />
      </g>
      <Downlight x={300} pool={false} />
      <Downlight x={420} pool={false} />
    </>
  );
}

function Garden() {
  return (
    <>
      {/* the back of the house: doors, two windows, wall lights */}
      <rect className="rd-line rd-house" x={150} y={80} width={420} height={250} />
      <line className="rd-line rd-line--thin" x1={150} y1={110} x2={570} y2={110} />
      <rect className="rd-line rd-view" x={300} y={186} width={120} height={144} />
      <line className="rd-line rd-line--thin" x1={360} y1={186} x2={360} y2={330} />
      <rect className="rd-line rd-view" x={186} y={170} width={70} height={92} />
      <rect className="rd-line rd-view" x={464} y={170} width={70} height={92} />
      <g className="rd-sys-lighting">
        <Pool cx={282} cy={240} rx={26} ry={66} kind="ceiling" />
        <Pool cx={438} cy={240} rx={26} ry={66} kind="ceiling" />
        <rect className="rd-shade rd-fitting--ceiling" x={277} y={232} width={10} height={14} rx={2} />
        <rect className="rd-shade rd-fitting--ceiling" x={433} y={232} width={10} height={14} rx={2} />
      </g>
      {/* terrace and path */}
      <polygon className="rd-terrace" points="120,330 600,330 650,370 70,370" />
      <line className="rd-line rd-line--thin" x1={120} y1={330} x2={70} y2={370} />
      <line className="rd-line rd-line--thin" x1={600} y1={330} x2={650} y2={370} />
      <line className="rd-line rd-line--thin" x1={70} y1={370} x2={650} y2={370} />
      <polygon className="rd-path" points="330,370 390,370 430,450 290,450" />
      <g className="rd-sys-lighting">
        {[
          [318, 392],
          [402, 392],
          [304, 426],
          [416, 426],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <Pool cx={x!} cy={y! + 6} rx={26} ry={8} kind="ceiling" />
            <line className="rd-line" x1={x!} y1={y!} x2={x!} y2={y! - 14} />
            <circle className="rd-shade rd-fitting--ceiling" cx={x!} cy={y! - 16} r={3} />
          </g>
        ))}
      </g>
      {/* two trees, each with an uplight at its foot */}
      {[
        [80, 300],
        [650, 300],
      ].map(([x, base]) => (
        <g key={x}>
          <g className="rd-sys-lighting">
            <Pool cx={x!} cy={base! - 96} rx={86} ry={92} kind="feature" />
            <circle className="rd-shade rd-fitting--feature" cx={x! + 10} cy={base! + 30} r={3.5} />
          </g>
          <path className="rd-line rd-tree" d={`M${x} ${base! + 30}v-90`} />
          <path className="rd-line rd-tree rd-canopy rd-sys-lighting-canopy" d={`M${x! - 60} ${base! - 90}c0 -70 120 -70 120 0c20 30 -20 60 -60 50c-40 10 -80 -20 -60 -50z`} />
        </g>
      ))}
      <g className="rd-sys-music">
        <rect className="rd-speaker-box" x={196} y={124} width={18} height={26} rx={2} />
        <rect className="rd-speaker-box" x={506} y={124} width={18} height={26} rx={2} />
        <g className="rd-rings">
          <path d="M218 130a14 16 0 0 1 0 22" />
          <path d="M226 124a24 28 0 0 1 0 36" />
          <path d="M502 130a14 16 0 0 0 0 22" />
          <path d="M494 124a24 28 0 0 0 0 36" />
        </g>
      </g>
      <AccessPoint x={360} y={140} />
    </>
  );
}

const ROOM_DRAWINGS: Record<RoomId, () => ReactNode> = {
  kitchen: Kitchen,
  sitting: SittingRoom,
  bedroom: Bedroom,
  study: Study,
  media: MediaRoom,
  garden: Garden,
};

export function RoomDrawing({ room, scene, sceneIndex, sceneCount, systems, label }: { room: RoomId; scene: Scene | null; sceneIndex: number; sceneCount: number; systems: SystemId[]; label: string }) {
  const Drawing = ROOM_DRAWINGS[room];
  const on = (v: boolean | undefined) => (v ? 'on' : 'off');
  const shade = scene?.closed ? 'closed' : scene?.half ? 'half' : 'open';
  const sys = Object.fromEntries((['lighting', 'shading', 'heating', 'music', 'screen', 'network'] as const).map((s) => [`data-sys-${s}`, systems.includes(s) ? 'on' : 'off']));
  return (
    <svg
      className={`room-drawing room-drawing--${room}`}
      viewBox="0 0 720 450"
      role="img"
      aria-label={label}
      data-ceiling={on(scene?.ceiling)}
      data-feature={on(scene?.feature)}
      data-low={on(scene?.low)}
      data-shade={shade}
      data-music={on(scene?.music)}
      data-screen={on(scene?.screenOn)}
      {...sys}
    >
      <defs>
        <radialGradient id="rd-lamp">
          <stop offset="0" stopColor="#f6dfae" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#e9c27e" stopOpacity="0.38" />
          <stop offset="1" stopColor="#e9c27e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <RoomBox garden={room === 'garden'} />
      <Drawing />
      {room !== 'garden' ? <WallKeypad keys={sceneCount} active={sceneIndex} /> : null}
    </svg>
  );
}
