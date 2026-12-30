import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page center">
      <h1>🧭 Tersesat, ya?</h1>
      <Link href="/" className="big-btn">
        🏝️ Ke pulau
      </Link>
    </main>
  );
}
