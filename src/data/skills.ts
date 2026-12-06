/** Logos: simple-icons (CC0). Fica fora de profile.ts para não entrar no bundle do cliente. */
import {
  siClaude,
  siCss,
  siFramer,
  siGit,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siReact,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";

export type Skill = { name: string; kind: string; icon: SimpleIcon; highlight?: boolean };

/** Stack — aparece como adesivos de patrocínio na seção "Stack". */
export const skills: Skill[] = [
  { name: "HTML5", kind: "Estrutura", icon: siHtml5 },
  { name: "CSS3", kind: "Estilo", icon: siCss },
  { name: "JavaScript", kind: "Linguagem", icon: siJavascript },
  { name: "TypeScript", kind: "Linguagem", icon: siTypescript },
  { name: "React", kind: "Interface", icon: siReact },
  { name: "Next.js", kind: "Framework", icon: siNextdotjs },
  { name: "Tailwind CSS", kind: "Estilo", icon: siTailwindcss },
  { name: "Framer Motion", kind: "Movimento", icon: siFramer },
  { name: "Git & GitHub", kind: "Versões", icon: siGit },
  { name: "Engenharia de IA", kind: "Claude Code", icon: siClaude, highlight: true },
];
