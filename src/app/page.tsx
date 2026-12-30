import Link from "next/link";
import { THEME, SERVICE_YEAR } from "@/themes";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 font-sans flex items-center justify-center p-8">
      <div className="max-w-xl w-full text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Watchnight {SERVICE_YEAR}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-wide">{THEME.name || "Watchnight"}</h1>
        <p className="mt-4 text-neutral-400">
          Open the control console on the laptop screen, then use it to open the stage window and drag
          that onto the projector.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/control/"
            className="rounded-xl bg-gold px-6 py-5 text-lg font-semibold text-black hover:brightness-110"
          >
            Control console
          </Link>
          <Link
            href="/stage/"
            className="rounded-xl border border-neutral-700 px-6 py-5 text-lg font-semibold hover:border-neutral-500"
          >
            Stage (projector)
          </Link>
        </div>
      </div>
    </main>
  );
}
