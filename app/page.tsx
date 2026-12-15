import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Clipboard,
  Globe2,
  Link2,
  Scissors,
  Send,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const steps = [
  {
    icon: Clipboard,
    title: "Copy the original URL",
    description: "Start with the exact page you want to share, even if its address is long or full of tracking parameters.",
  },
  {
    icon: Scissors,
    title: "Give it a shorter address",
    description: "A short URL redirects to the original page. You share a simpler address without changing where it goes.",
  },
  {
    icon: Send,
    title: "Share it anywhere",
    description: "Drop the short link into a group chat, an email, or a social post without interrupting the message.",
  },
];

const questions = [
  {
    id: "destination",
    question: "Does a short link change the destination?",
    answer: "No. A short link is a shortcut. Opening it sends you to the page at the original URL.",
  },
  {
    id: "sharing",
    question: "Where can I share a short link?",
    answer: "Anywhere you would share a regular URL. Short links are especially useful in messages, social bios, and printed materials where space is limited.",
  },
  {
    id: "preview",
    question: "Can I create a link from this page?",
    answer: "Not yet. The preview shows what a short link looks like, but it does not create links or redirect to another site.",
  },
];

export default function Home() {
  return (
    <div id="top" className="landing flex flex-1 flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-lg focus:bg-background focus:p-3 focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <header className="mx-auto grid min-h-18 w-full max-w-7xl grid-cols-[auto_1fr] items-center gap-3 px-5 sm:grid-cols-[1fr_auto_1fr] sm:gap-6 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 rounded-lg text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Link2 aria-hidden="true" className="size-5 -rotate-45" />
          </span>
          <span>Linkcut<span className="text-primary">.</span></span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-2 sm:flex">
          <Button variant="ghost" render={<a href="#how-it-works" />} nativeButton={false}>
            How it works
          </Button>
          <Button variant="ghost" render={<a href="#faq" />} nativeButton={false}>
            FAQ
          </Button>
        </nav>
        <div className="flex min-h-10 items-center justify-self-end gap-1 sm:gap-2">
          <Suspense>
            <Show when="signed-out">
              <SignInButton>
                <Button variant="ghost" className="min-h-10 cursor-pointer sm:px-4">Sign in</Button>
              </SignInButton>
              <SignUpButton>
                <Button className="min-h-10 cursor-pointer sm:px-4">Sign up</Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </Suspense>
        </div>
      </header>
      <Separator />

      <main id="main-content" tabIndex={-1}>
        <section
          aria-labelledby="hero-title"
          className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-18 lg:grid-cols-[1fr_1.04fr] lg:gap-14 lg:px-12 lg:py-22"
        >
          <div className="flex flex-col items-start gap-5">
            <Badge variant="secondary" className="h-7 px-3">
              <Scissors aria-hidden="true" data-icon="inline-start" />
              URL shortener preview
            </Badge>
            <h1
              id="hero-title"
              className="text-[clamp(2.875rem,7vw,5.75rem)] leading-[0.98] font-bold tracking-[-0.075em]"
            >
              Long links.
              <br />
              <span className="text-primary">Short story.</span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              Turn unwieldy URLs into short, readable links that fit right in your messages, posts, and emails.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2 sm:gap-3">
              <Button
                size="lg"
                className="min-h-12 px-4"
                render={<a href="#link-preview" />}
                nativeButton={false}
              >
                See an example
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="min-h-12 px-4"
                render={<a href="#how-it-works" />}
                nativeButton={false}
              >
                How it works
              </Button>
            </div>
          </div>

          <section
            id="link-preview"
            aria-labelledby="example-title"
            tabIndex={-1}
            className="relative isolate flex min-w-0 scroll-mt-6 items-center justify-center overflow-hidden rounded-3xl bg-preview bg-[radial-gradient(var(--preview-pattern)_1px,transparent_1px)] bg-size-[20px_20px] px-4 py-9 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:px-10 sm:py-14"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 -right-32 -z-10 size-88 rounded-full border border-primary/15 bg-secondary/40"
            />
            <Card className="w-full max-w-md [--card-spacing:--spacing(5)] shadow-xl shadow-primary/10 sm:[--card-spacing:--spacing(6)]">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle id="example-title">The Linkcut preview</CardTitle>
                  <Badge variant="outline">Example</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col">
                  <dl>
                    <dt className="mb-2 font-mono text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Original URL
                    </dt>
                    <dd className="flex min-w-0 items-center gap-2.5 rounded-lg bg-muted px-3 py-3 text-muted-foreground">
                      <Globe2 aria-hidden="true" className="size-4 shrink-0" />
                      <code className="truncate text-xs sm:text-sm">
                        example.com/events/spring-launch?source=newsletter
                      </code>
                    </dd>
                  </dl>
                  <div aria-hidden="true" className="flex justify-center py-2">
                    <ArrowDown className="size-5 text-primary" />
                  </div>
                  <dl>
                    <dt className="mb-2 font-mono text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Short link
                    </dt>
                    <dd className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg bg-secondary px-3 py-3 text-secondary-foreground">
                      <Link2 aria-hidden="true" className="size-4 shrink-0" />
                      <code className="text-xs font-semibold wrap-anywhere sm:text-sm">linkcut.example/spring</code>
                      <Check aria-hidden="true" className="ml-auto size-4" />
                    </dd>
                  </dl>
                </div>
              </CardContent>
              <CardFooter className="justify-center">
                <p className="text-xs text-muted-foreground">Illustrative example, not a live link.</p>
              </CardFooter>
            </Card>
          </section>
        </section>

        <Separator />
        <section
          id="how-it-works"
          aria-labelledby="steps-title"
          className="mx-auto flex max-w-7xl scroll-mt-6 flex-col gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="flex flex-col items-start gap-3">
            <p className="font-mono text-xs font-semibold tracking-widest text-primary uppercase">How it works</p>
            <h2 id="steps-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              From pasted to posted.
            </h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <li key={title}>
                <Card className="h-full [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]">
                  <CardHeader className="gap-4">
                    <div className="flex items-center justify-between">
                      <span className="grid size-10 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <Badge variant="outline">Step {index + 1}</Badge>
                    </div>
                    <CardTitle><h3>{title}</h3></CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{description}</CardDescription>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <Separator />
        <section
          id="faq"
          aria-labelledby="faq-title"
          className="mx-auto grid max-w-7xl scroll-mt-6 gap-6 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[1fr_1.4fr] lg:px-12"
        >
          <div className="flex flex-col gap-3">
            <p className="font-mono text-xs font-semibold tracking-widest text-primary uppercase">FAQ</p>
            <h2 id="faq-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              A little more about short links.
            </h2>
          </div>
          <Accordion>
            {questions.map(({ id, question, answer }) => (
              <AccordionItem key={id} value={id}>
                <AccordionTrigger className="gap-4 py-4">{question}</AccordionTrigger>
                <AccordionContent className="pb-4">
                  <p className="max-w-prose leading-relaxed text-muted-foreground">{answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>

      <Separator />
      <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8 lg:px-12">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link2 aria-hidden="true" className="size-4 -rotate-45 text-primary" />
          <span>Linkcut</span>
        </p>
        <Button variant="ghost" render={<a href="#top" />} nativeButton={false}>
          Back to top
          <ArrowUp aria-hidden="true" data-icon="inline-end" />
        </Button>
      </footer>
    </div>
  );
}
