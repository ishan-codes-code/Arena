import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TournamentsList } from "../components/tournaments-list";

export function ConsoleTournamentsView() {
  return (
    <main className="min-w-0 flex-1 bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-12 pt-6 sm:px-6 sm:pb-14 sm:pt-8 lg:px-10 lg:pt-10">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex items-center gap-2 font-mono text-xs uppercase text-muted-foreground">
            <li>
              <Link
                href="/console/games"
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Console
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3" />
            </li>
            <li aria-current="page" className="text-foreground">
              Tournaments
            </li>
          </ol>
        </nav>

        <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:pb-7">
          <div className="min-w-0">
            <p className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
              <span className="size-1.5 bg-primary" aria-hidden="true" />
              Competition control
            </p>
            <h1 className="font-display text-4xl font-black leading-[0.95] tracking-[-0.06em] sm:text-5xl lg:text-6xl">
              Tournaments
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Create and manage Arena events from one place.
            </p>
          </div>
          <Link
            href="/console/tournaments/new"
            className={cn(
              buttonVariants({ size: "lg" }),
              "min-h-11 w-full gap-2 px-4 font-semibold sm:w-auto",
            )}
          >
            Create tournament
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </header>

        <section aria-labelledby="all-tournaments-heading" className="mt-7 sm:mt-9">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-eyebrow">EVENT OPERATIONS</p>
              <h2
                id="all-tournaments-heading"
                className="mt-1 font-display text-2xl font-black tracking-[-0.05em] sm:text-3xl"
              >
                All tournaments
              </h2>
            </div>
          </div>
          <TournamentsList />
        </section>
      </div>
    </main>
  );
}
