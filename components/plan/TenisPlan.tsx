import { Head, type Layouts, Line, Plate, rect, T } from "./parts";

const TABLES = ["Players", "Courts", "Users"];

/** A database table: header and rows. */
function Table({ x, y, w, h, name, s }: { x: number; y: number; w: number; h: number; name: string; s: number }) {
  const rows = Math.floor((h - 30) / 17);
  return (
    <>
      <Line d={rect(x, y, w, h, 6)} s={s} len={0.08} />
      <T x={x + 12} y={y + 20} s={s + 0.03} tone="silk">
        {name}
      </T>
      {Array.from({ length: rows }, (_, i) => (
        <Line key={i} d={`M${x} ${y + 30 + i * 17}H${x + w}`} s={s + 0.03 + i * 0.01} len={0.05} tone="faint" />
      ))}
    </>
  );
}

function Wide() {
  return (
    <>
      <Head x={0} y={16} s={0}>
        Clients
      </Head>
      <Plate x={0} y={76} w={200} h={96} s={0} title="Browser" text="Users and admins" />
      <Plate x={0} y={294} w={200} h={96} s={0.04} title="Python client" text="Async, with httpx" />
      <Line d="M200 124H300" s={0.14} len={0.08} tone="accent" />
      <Line d="M200 342H300" s={0.17} len={0.08} tone="accent" />

      <Head x={300} y={16} s={0.2}>
        Flask app
      </Head>
      <Plate
        x={300}
        y={76}
        w={260}
        h={96}
        s={0.22}
        title="Blueprints"
        text={["Jinja2 templates,", "image uploads, page caching"]}
      />
      <Plate
        x={300}
        y={294}
        w={260}
        h={96}
        s={0.27}
        title="REST API v1"
        text={["Players and courts,", "OpenAPI 3.0 and Swagger UI"]}
      />
      <Line d="M560 124H660" s={0.38} len={0.08} tone="accent" />
      <Line d="M560 342H660" s={0.4} len={0.08} tone="accent" />
      <Line d="M610 124V342" s={0.42} len={0.08} tone="accent" />

      <Head x={660} y={16} s={0.42}>
        Login
      </Head>
      <Plate x={660} y={76} w={240} h={96} s={0.46} title="User" text={["Only their own players", "and courts"]} />
      <Plate x={660} y={294} w={240} h={96} s={0.5} title="Admin" text="Everything, including users" />
      <Line d="M900 124H940a10 10 0 0 1 10 10V233M900 342H940a10 10 0 0 0 10 -10V233" s={0.6} len={0.08} tone="accent" />
      <Line d="M950 233H1000" s={0.67} len={0.04} tone="accent" />

      <Head x={1000} y={16} s={0.66}>
        MySQL
      </Head>
      <T x={1000} y={56} s={0.7}>
        Through SQLAlchemy
      </T>
      {TABLES.map((name, i) => (
        <Table key={name} x={1000} y={76 + i * 109} w={280} h={96} name={name} s={0.7 + i * 0.06} />
      ))}
      <T x={1000} y={434} s={0.92}>
        Migrations and seeders
      </T>
    </>
  );
}

function Tall() {
  return (
    <>
      <Head x={0} y={16} s={0}>
        Clients
      </Head>
      <Plate x={0} y={36} w={164} h={76} s={0} title="Browser" text="Users and admins" />
      <Plate x={178} y={36} w={164} h={76} s={0.04} title="Python client" text="Async, httpx" />
      <Line d="M140 112V188" s={0.16} len={0.08} tone="accent" />
      <Line d="M318 112V188" s={0.18} len={0.08} tone="accent" />

      <Head x={0} y={164} s={0.2}>
        Flask app
      </Head>
      <Plate
        x={0}
        y={188}
        w={164}
        h={126}
        s={0.24}
        title="Blueprints"
        text={["Jinja2 templates,", "image uploads,", "page caching"]}
      />
      <Plate
        x={178}
        y={188}
        w={164}
        h={126}
        s={0.28}
        title="REST API v1"
        text={["Players and courts,", "OpenAPI 3.0,", "Swagger UI"]}
      />
      <Line d="M140 314V390" s={0.42} len={0.07} tone="accent" />
      <Line d="M318 314V390" s={0.44} len={0.07} tone="accent" />

      <Head x={0} y={366} s={0.46}>
        Login
      </Head>
      <Plate x={0} y={390} w={342} h={76} s={0.5} title="User" text="Only their own players and courts" />
      <Line d="M318 466V478" s={0.56} len={0.02} tone="accent" />
      <Plate x={0} y={478} w={342} h={76} s={0.56} title="Admin" text="Everything, including users" />
      <Line d="M318 554V642" s={0.62} len={0.08} tone="accent" />

      <Head x={0} y={612} s={0.68}>
        MySQL
      </Head>
      <T x={78} y={612} s={0.7}>
        with SQLAlchemy
      </T>
      {TABLES.map((name, i) => (
        <Table key={name} x={0} y={642 + i * 92} w={342} h={80} name={name} s={0.72 + i * 0.06} />
      ))}
      <T x={0} y={928} s={0.92}>
        Migrations and seeders
      </T>
    </>
  );
}

export const tenisPlan: Layouts = {
  description:
    "Technical drawing of Mundo Tenis. Clients: the browser, for users and admins, and an async Python client written with httpx. The Flask app has Blueprints with Jinja2 templates, image uploads and page caching, and a REST API, version 1, for players and courts, documented with OpenAPI 3.0 and Swagger UI. Both go through a login with two roles: users manage only their own players and courts, admins manage everything, including users. Data is kept in MySQL through SQLAlchemy, in players, courts and users, with migrations and seeders.",
  wide: { height: 440, Drawing: Wide },
  tall: { height: 934, Drawing: Tall },
};
