import { profile } from "@/data/profile";

const links = [
  { href: "#stack", label: "Stack" },
  { href: "#projetos", label: "Projetos" },
  { href: "#contato", label: "Contato" },
];

export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
      <nav className="pointer-events-auto mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 lg:px-10">
        <a href="#inicio" className="display text-xl tracking-tight" aria-label="Início">
          PH<span className="align-super text-[0.5em]">©</span>
        </a>
        <ul className="label hidden items-center gap-8 md:flex">
          {links.map((l, i) => (
            <li key={l.href}>
              <a href={l.href} className="group inline-flex gap-1.5 hover:opacity-70">
                <span className="opacity-50">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#contato" className="label flex items-center gap-2">
          {profile.available && (
            <span className="h-2 w-2 rounded-full bg-white [animation:blink_1.6s_infinite]" />
          )}
          <span className="hidden sm:inline">Disponível para projetos</span>
          <span className="sm:hidden">Contato</span>
        </a>
      </nav>
    </header>
  );
}
