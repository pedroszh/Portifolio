/**
 * Projetos exibidos na pista do McQueen.
 * Cada item vira um card que "acende" quando o carro passa por ele.
 * Para adicionar um projeto: coloque a imagem em /public/images/projects/
 * e preencha os campos abaixo. `image` é opcional (sem ela aparece um placeholder).
 */

export type Project = {
  slug: string;
  title: string;
  category: string;
  description: string;
  stack: string[];
  image?: string;
  liveUrl?: string;
  repoUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "doce-memoria",
    title: "Doce Memória",
    category: "Confeitaria artesanal",
    description:
      "Site para uma confeitaria artesanal, com página inicial animada que alterna entre os sabores e cardápio dos produtos.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    image: "/images/projects/doce-memoria.webp",
    repoUrl: "https://github.com/pedroszh/site-bolo",
  },
  {
    slug: "fia-salao",
    title: "Fia Salão de Beleza",
    category: "Site institucional · cliente",
    description:
      "Site para uma cliente do setor de beleza: serviços, depoimentos e agendamento direto pelo WhatsApp. Entregue do layout à publicação.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    image: "/images/projects/fia-salao.webp",
    liveUrl: "https://fiasalaodebeleza.com",
    repoUrl: "https://github.com/pedroszh/projeto-fia-sal-o",
  },
  {
    slug: "vellare",
    title: "Vellaré",
    category: "Alta joalheria · conceito",
    description:
      "Site conceitual para uma joalheria, com vitrine de produtos, filtros por categoria, busca e sacola de compras.",
    stack: ["React", "TypeScript", "Tailwind CSS", "Motion"],
    image: "/images/projects/vellare.webp",
    repoUrl: "https://github.com/pedroszh/LP-Joias",
  },
  {
    slug: "vertice-cimo",
    title: "Vértice · CIMO",
    category: "App financeiro · landing page",
    description:
      "Página do Vértice, app financeiro da CIMO para motoristas de aplicativo: quanto sobrou hoje, a meta do dia e o custo de cada km rodado, claros logo de cara.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    image: "/images/projects/vertice-cimo.webp",
    liveUrl: "https://vertice.cimo.tec.br",
    repoUrl: "https://github.com/pedroszh/cimo",
  },
];
