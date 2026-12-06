/**
 * Todos os textos pessoais do portfólio ficam aqui.
 * Edite este arquivo para atualizar informações sem mexer nos componentes.
 */

export const profile = {
  name: "Pedro Henrique",
  role: "Desenvolvedor Front-end",
  tagline: "Designer / Developer",
  year: "2026",
  intro:
    "Transformo ideias em experiências digitais, unindo tecnologia, criatividade e atenção aos detalhes.",
  available: true,
  email: "pedroszh10@gmail.com",
  social: {
    github: "https://github.com/pedroszh",
    linkedin: "https://www.linkedin.com/in/pedro-szh",
  },
};

/** Avatar 360°: se houver vídeo de turntable, ele é usado; senão, a imagem PNG gira via CSS 3D. */
export const avatar = {
  image: "/images/avatar.webp",
  /** giro 360° (fundo branco) — aparece pequeno, na ficha de piloto da capa */
  turntableVideo: "/videos/avatar-turntable.mp4" as string | undefined,
};
