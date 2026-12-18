import { Link } from 'wouter';

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col justify-between bg-night px-[var(--pad)] py-6 text-plate">
      <Link
        href="/"
        className="display text-[24px] leading-[0.8]"
        style={{ fontVariationSettings: "'wdth' 125", fontWeight: 860 }}
      >
        Lil 9
      </Link>
      <div>
        <p
          className="display tabular text-[clamp(7rem,30vw,26rem)] leading-[0.8]"
          style={{ fontVariationSettings: "'wdth' 125", fontWeight: 860 }}
        >
          404
        </p>
        <h1 className="mt-6 text-lead font-semibold">This page doesn't exist.</h1>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center bg-plate px-5 text-meta font-semibold text-night transition-colors hover:bg-white"
        >
          Go to the homepage
        </Link>
      </div>
    </main>
  );
}
