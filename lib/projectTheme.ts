/** The 3D form each project takes. See components/three/shapes.ts. */
export type ShapeId = "order" | "tools" | "chart" | "figure" | "court";

export interface ProjectTheme {
  shape: ShapeId;
  /** Gradient of the 3D form and of the project's marker: dark to light. */
  colors: [string, string, string];
  /** Very soft page tint behind the form. */
  tint: string;
}

export const introTheme: ProjectTheme = {
  shape: "order",
  colors: ["#2a2bff", "#7aa2ff", "#ffb8a3"],
  tint: "#cdd6ff",
};

const themes: Record<string, ProjectTheme> = {
  "moodle-mcp": { shape: "tools", colors: ["#f58a07", "#ffb52e", "#ffe6a6"], tint: "#ffe9bd" },
  "bicimad-forecast": { shape: "chart", colors: ["#1a2ffb", "#4f9bff", "#ffb08f"], tint: "#c6dcff" },
  "eurichallenge-2026": { shape: "figure", colors: ["#e8235f", "#ff6f91", "#ffc0a8"], tint: "#ffd0dc" },
  "mundo-tenis": { shape: "court", colors: ["#c9431f", "#f0743f", "#ffb36b"], tint: "#ffd8c4" },
};

export const projectTheme = (id: string): ProjectTheme => themes[id] ?? introTheme;
