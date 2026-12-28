import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/Navbar";

export const metadata: Metadata = {
  title: "About IdeaHub",
  description:
    "Learn how IdeaHub helps people share ideas and turn community feedback into action.",
};

const steps = [
  {
    number: "01",
    title: "Share an idea",
    description:
      "Describe a project, event, or improvement you would like to see in your community.",
  },
  {
    number: "02",
    title: "Get community feedback",
    description:
      "People can explore approved ideas and vote for the ones they would like to support.",
  },
  {
    number: "03",
    title: "Move ideas forward",
    description:
      "Submitted ideas are reviewed before approval, helping keep the public idea board focused.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <section className="border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-sky-50 px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <span className="rounded-full border border-primary/15 bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm">
            About IdeaHub
          </span>

          <h1 className="mt-8 max-w-3xl text-4xl font-bold tracking-tight text-navy sm:text-5xl">
            Good ideas grow when we build them together.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
            IdeaHub gives our community one place to share ideas, discover what
            others are proposing, and show support for ideas that could make a
            difference.
          </p>

          <Link
            href="/#ideas"
            className="mt-8 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-hover"
          >
            Explore ideas
          </Link>
        </div>
      </section>

      <section className="border-y border-border bg-card px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">
            How IdeaHub works
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-border bg-background p-6"
              >
                <span className="text-sm font-bold text-primary">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-bold text-navy">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-16 text-center sm:py-20">
        <h2 className="text-2xl font-bold text-navy sm:text-3xl">
          Have an idea to share?
        </h2>
        <p className="mx-auto mt-3 max-w-xl leading-7 text-muted">
          Join the community and help shape what we create next.
        </p>
        <Link
          href="/signup"
          className="mt-7 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-hover"
        >
          Get started
        </Link>
      </section>
    </main>
  );
}
