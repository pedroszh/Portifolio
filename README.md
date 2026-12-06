# Portfólio — Pedro Henrique

Next.js (App Router) · React · TypeScript · Tailwind CSS · Framer Motion · Lucide · three.js

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Nome, cargo, frase, e-mail e redes | `src/data/profile.ts` |
| Skills (adesivos de patrocínio, logos do simple-icons) | `src/data/skills.ts` |
| Projetos da pista do McQueen | `src/data/projects.ts` (imagens em `public/images/projects/`) |
| Avatar cartoon (contato) | `public/images/avatar.webp` (original em `design-src/`) |
| Foto recortada da abertura | `public/images/pedro-cutout.webp` (original em `design-src/`) |
| Giro 360° (ficha de piloto pequena na abertura) | `public/videos/avatar-turntable.mp4`. Sem o vídeo, o cartoon gira em CSS 3D |
| Modelo 3D do carro | `public/models/mcqueen/` |

## Seções

1. **Largada** — as cinco luzes acendem e apagam e o nome arranca; raio vermelho atrás da foto, ficha de piloto (giro 360°) ao lado do texto e zebra da pista.
2. **Stack** — cada skill é um adesivo de patrocínio com o logo dentro de um pneu (gira no hover).
3. **A pista dos projetos** — o McQueen 3D percorre a pista conforme a rolagem; cada card acende quando o carro passa.
4. **Linha de chegada** — avatar cartoon no pódio, e-mail e redes.

Componentes em `src/components/` (`hero/`, `skills/`, `projects/`, `contact/`, `ui/`).

## Publicação

O site está no **Cloudflare Pages** em https://pedroszh.pages.dev, ligado a este repositório.
Cada `git push` na branch `main` gera um novo deploy sozinho.

- Comando de build: `npm run build` (export estático, `output: "export"` em `next.config.ts`)
- Pasta publicada: `out`
- Node: versão em `.node-version`
