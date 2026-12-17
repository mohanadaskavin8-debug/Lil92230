import { Link } from 'wouter';

export default function NotFound() {
  return (
    <main className="gutter flex min-h-[100svh] flex-col justify-between bg-signal py-8 text-black">
      <Link href="/" className="type-cond text-[1.9rem] leading-none">
        Lil 9
      </Link>
      <div>
        <p className="type-wide text-[clamp(7rem,30vw,26rem)]">404</p>
        <h1 className="type-cond mt-4 text-[clamp(2.5rem,7vw,6rem)]">This page doesn't exist</h1>
        <Link
          href="/"
          className="type-ui mt-8 inline-block rounded-full bg-black px-6 py-4 text-plate transition-colors hover:bg-plate hover:text-black"
        >
          Go to the homepage
        </Link>
      </div>
    </main>
  );
}
