import { circle, Head, type Layouts, Line, measure, Plate, rect, T } from "./parts";

const TOOLS = [
  "Courses",
  "Course contents",
  "Assignments",
  "Assignment status",
  "Upcoming deadlines",
  "Grades",
  "Announcements",
  "Wikis",
  "File downloads",
];
const FUNCTIONS = 12;

/** The server as a rack with one unit per tool, all on the same data bar. */
function Rack({ x, y, w, unit, s }: { x: number; y: number; w: number; unit: number; s: number }) {
  const h = unit * TOOLS.length;
  return (
    <>
      <Line d={rect(x, y, w, h)} s={s} len={0.14} />
      {TOOLS.map((name, i) => (
        <g key={name}>
          {i > 0 && <Line d={`M${x} ${y + i * unit}H${x + w}`} s={s + 0.03 + i * 0.01} len={0.06} tone="faint" />}
          <T x={x + 18} y={y + (i + 0.5) * unit + 5} s={s + 0.06 + i * 0.012} tone="silk">
            {name}
          </T>
          <Line d={circle(x + w - 24, y + (i + 0.5) * unit, 3.5)} s={s + 0.08 + i * 0.012} len={0.03} tone="accent" />
        </g>
      ))}
    </>
  );
}

function Wide() {
  return (
    <>
      <Head x={0} y={16} s={0}>
        AI assistant
      </Head>
      <Plate x={0} y={194} w={200} h={78} s={0} title="Claude" text="or any MCP client" />
      <T x={214} y={222} s={0.12}>
        JSON-RPC
      </T>
      <T x={214} y={256} s={0.12}>
        over stdio
      </T>
      <Line d="M200 233H320" s={0.1} len={0.08} tone="accent" />

      <Head x={320} y={16} s={0.14}>
        Server
      </Head>
      <T x={320} y={46} s={0.2} tone="silk">
        9 tools <tspan className="ash">in a single Python file</tspan>
      </T>
      <Line d={measure(320, 610, 60)} s={0.16} len={0.08} tone="faint" />
      <Rack x={320} y={76} w={290} unit={314 / 9} s={0.16} />
      <T x={320} y={434} s={0.36}>
        16 tests on 3 operating systems
      </T>
      {TOOLS.map((name, i) => (
        <Line
          key={name}
          d={`M610 ${76 + (i + 0.5) * (314 / 9)}H650`}
          s={0.38 + Math.abs(i - 4) * 0.01}
          len={0.04}
          tone="accent"
        />
      ))}
      <Line d={`M650 ${76 + 314 / 18}V${390 - 314 / 18}`} s={0.42} len={0.06} tone="accent" />
      <Line d="M650 233H740" s={0.46} len={0.06} tone="accent" />

      <Head x={740} y={16} s={0.46}>
        Allow-list
      </Head>
      <T x={740} y={46} s={0.52} tone="silk">
        12 functions
      </T>
      <Line d={measure(740, 860, 60)} s={0.5} len={0.06} tone="faint" />
      <Line d={rect(740, 76, 120, 314)} s={0.5} len={0.12} />
      {Array.from({ length: FUNCTIONS }, (_, i) => (
        <Line key={i} d={`M764 ${76 + (i + 0.5) * (314 / FUNCTIONS)}H836`} s={0.55 + i * 0.008} len={0.04} />
      ))}
      <T x={740} y={434} s={0.66}>
        None submits or edits
      </T>

      <Line d="M860 233H1080" s={0.68} len={0.1} tone="accent" />
      <T x={950} y={222} s={0.72}>
        HTTPS
      </T>
      <Plate x={920} y={312} w={222} h={78} s={0.72} title="Access key" text="System credential store" />
      <Line d="M970 312V233" s={0.8} len={0.05} tone="accent" />

      <Head x={1080} y={16} s={0.78}>
        Moodle
      </Head>
      <Plate x={1080} y={194} w={200} h={78} s={0.8} title="Web services" text="Your own account" />
    </>
  );
}

function Tall() {
  return (
    <>
      <Head x={0} y={16} s={0}>
        AI assistant
      </Head>
      <Plate x={0} y={36} w={342} h={66} s={0} title="Claude" text="or any MCP client" />
      <T x={0} y={138} s={0.12}>
        JSON-RPC over stdio
      </T>
      <Line d="M318 102V228" s={0.1} len={0.08} tone="accent" />

      <Head x={0} y={182} s={0.16}>
        Server
      </Head>
      <T x={0} y={208} s={0.2} tone="silk">
        9 tools <tspan className="ash">in a single Python file</tspan>
      </T>
      <Rack x={0} y={228} w={342} unit={36} s={0.2} />
      <Line d="M318 228V552" s={0.26} len={0.22} tone="accent" />
      <T x={0} y={580} s={0.52}>
        16 tests on 3 operating systems
      </T>
      <Line d="M318 552V646" s={0.52} len={0.06} tone="accent" />

      <Head x={0} y={630} s={0.58}>
        Allow-list
      </Head>
      <Line d={rect(0, 646, 342, 76)} s={0.58} len={0.1} />
      {Array.from({ length: FUNCTIONS }, (_, i) => (
        <Line key={i} d={`M${(i + 0.5) * (342 / FUNCTIONS)} 664V704`} s={0.61 + i * 0.006} len={0.04} />
      ))}
      <T x={0} y={750} s={0.68} tone="silk">
        12 functions
      </T>
      <T x={0} y={771} s={0.69}>
        None submits or edits
      </T>
      <Line d="M318 722V936" s={0.7} len={0.12} tone="accent" />
      <Plate x={0} y={800} w={230} h={66} s={0.76} title="Access key" text="System credential store" />
      <Line d="M230 833H318" s={0.83} len={0.05} tone="accent" />
      <T x={262} y={821} s={0.84}>
        HTTPS
      </T>

      <Head x={0} y={920} s={0.86}>
        Moodle
      </Head>
      <Plate x={0} y={936} w={342} h={66} s={0.86} title="Web services" text="Your own account" />
    </>
  );
}

export const moodlePlan: Layouts = {
  description:
    "Technical drawing of Moodle MCP. An AI assistant, Claude or any other MCP client, talks JSON-RPC over stdio to the server: a single Python file with 9 tools (courses, course contents, assignments and their status, upcoming deadlines, grades, announcements, wikis and file downloads), tested with 16 tests on 3 operating systems. Requests go through an allow-list of 12 functions, none of which submits or edits, and reach the web services of Moodle over HTTPS with an access key kept in the system credential store.",
  wide: { height: 440, Drawing: Wide },
  tall: { height: 1004, Drawing: Tall },
};
