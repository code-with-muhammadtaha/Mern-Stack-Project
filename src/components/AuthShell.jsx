import { Wordmark } from "./Bits";

// login / signup / otp sab pages ka common frame
export default function AuthShell({ title, sub, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between border-r border-line bg-stone/50 p-12 lg:flex">
        <Wordmark />
        <blockquote className="max-w-sm font-serif text-3xl leading-snug tracking-tight text-ink">
          Small shelves, well kept. Find things worth having and talk about them.
        </blockquote>
        <p className="text-xs text-muted">© {new Date().getFullYear()} Stall</p>
      </aside>

      <section className="flex flex-col justify-center px-6 py-12 sm:px-14">
        <div className="mx-auto w-full max-w-sm">
          <Wordmark className="mb-10 block lg:hidden" />
          <h1 className="font-serif text-4xl font-medium tracking-tight">{title}</h1>
          {sub && <p className="mt-2 text-[15px] text-muted">{sub}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-sm text-muted">{footer}</div>}
        </div>
      </section>
    </div>
  );
}
