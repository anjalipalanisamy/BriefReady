export default function AnimatedBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-mesh opacity-80 dark:opacity-60" />
      <div className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] dark:opacity-40" />
      <div className="absolute -left-24 top-10 h-72 w-72 animate-float-slow rounded-full bg-brand-500/25 blur-3xl dark:bg-brand-500/20" />
      <div className="absolute -right-24 top-1/3 h-80 w-80 animate-float-slow rounded-full bg-accent-500/20 blur-3xl [animation-delay:-5s] dark:bg-accent-500/15" />
      <div className="absolute bottom-0 left-1/3 h-72 w-72 animate-float-slow rounded-full bg-fuchsia-500/15 blur-3xl [animation-delay:-9s] dark:bg-fuchsia-500/10" />
    </div>
  );
}