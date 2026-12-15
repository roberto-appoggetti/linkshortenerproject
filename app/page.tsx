import { Show, SignInButton, SignUpButton } from "@clerk/nextjs";
import {
  ArrowRightIcon,
  BarChart3Icon,
  Link2Icon,
  MousePointerClickIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react";
import { Suspense } from "react";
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

const features = [
  {
    icon: ZapIcon,
    title: "Instant short links",
    description:
      "Paste a long URL and get a clean, shareable short link in a single click.",
  },
  {
    icon: BarChart3Icon,
    title: "Click analytics",
    description:
      "See how often each of your links is opened so you know what resonates.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Private by default",
    description:
      "Your links live in your own account. Only you can view and manage them.",
  },
];

const steps = [
  {
    icon: Link2Icon,
    title: "Paste your URL",
    description: "Drop in any long link you want to share.",
  },
  {
    icon: ZapIcon,
    title: "Get a short link",
    description: "We generate a compact link that is ready to copy.",
  },
  {
    icon: MousePointerClickIcon,
    title: "Share and track",
    description: "Send it anywhere and watch the clicks come in.",
  },
];

function HeroActions() {
  return (
    <Suspense>
      <Show when="signed-out">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <SignUpButton>
            <Button size="lg">
              Get started for free
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </SignUpButton>
          <SignInButton>
            <Button size="lg" variant="outline">
              Sign in
            </Button>
          </SignInButton>
        </div>
      </Show>
      <Show when="signed-in">
        <Badge variant="secondary">You&apos;re signed in</Badge>
      </Show>
    </Suspense>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-6 py-24 text-center">
        <Badge variant="outline">
          <Link2Icon data-icon="inline-start" />
          Simple link shortener
        </Badge>
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
          Short links, big impact
        </h1>
        <p className="max-w-2xl text-balance text-lg text-muted-foreground">
          Turn long, messy URLs into short links that are easy to share and
          easy to track. Create your free account and start in seconds.
        </p>
        <HeroActions />
      </section>

      <Separator />

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-20">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Everything you need
          </h2>
          <p className="text-muted-foreground">
            Powerful basics, none of the clutter.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <feature.icon />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-20">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <p className="text-muted-foreground">Three steps, no learning curve.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <Card key={step.title}>
              <CardHeader>
                <Badge variant="secondary">Step {index + 1}</Badge>
                <CardTitle>{step.title}</CardTitle>
                <CardDescription>{step.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <step.icon />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-3xl flex-col px-6 pb-24">
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Ready to shorten your first link?</CardTitle>
            <CardDescription>
              Join for free and keep all your links in one place.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Suspense>
              <Show when="signed-out">
                <SignUpButton>
                  <Button size="lg">
                    Create your account
                    <ArrowRightIcon data-icon="inline-end" />
                  </Button>
                </SignUpButton>
              </Show>
              <Show when="signed-in">
                <Badge variant="secondary">You&apos;re all set</Badge>
              </Show>
            </Suspense>
          </CardFooter>
        </Card>
      </section>
    </main>
  );
}
