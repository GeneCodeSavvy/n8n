"use client";

import Link from "next/link";
import {
  Zap,
  Shield,
  Workflow,
  Code2,
  Database,
  Globe,
  MessageSquare,
  Mail,
  Bot,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const integrations = [
  {
    name: "Telegram",
    desc: "Send messages via Bot API",
    status: "Active",
    icon: MessageSquare,
  },
  {
    name: "Gmail",
    desc: "Send emails with Resend",
    status: "Active",
    icon: Mail,
  },
  {
    name: "AI Agents",
    desc: "OpenAI, Gemini, Claude",
    status: "Active",
    icon: Bot,
  },
];

const features = [
  {
    icon: Workflow,
    title: "Visual Workflow Builder",
    desc: "Build workflows visually with React Flow's intuitive drag-and-drop canvas.",
  },
  {
    icon: Globe,
    title: "Global Integrations",
    desc: "Connect tools like Telegram and Gmail in a snap.",
  },
  {
    icon: Shield,
    title: "Secure Credentials",
    desc: "Your API keys and credentials stay safe with secure storage.",
  },
  {
    icon: Zap,
    title: "Instant Execution",
    desc: "Run workflows and see results in real-time.",
  },
  {
    icon: Code2,
    title: "Modern Stack",
    desc: "Built with Next.js 15, React 19, and TypeScript.",
  },
  {
    icon: Database,
    title: "Scalable Storage",
    desc: "Reliable data persistence with PostgreSQL and Prisma.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 bg-background/80 backdrop-blur-md border-b z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">n8n</span>
            </div>
            <span className="text-lg font-semibold">n8n</span>
          </Link>
          <div className="flex items-center gap-4">
            <a
              href="#features"
              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors hidden sm:block"
            >
              Features
            </a>
            <a
              href="#integrations"
              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors hidden sm:block"
            >
              Integrations
            </a>
            <Button asChild>
              <Link href="/dashboard">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      <section className="relative pt-20 pb-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="relative container mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full mb-6">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Open-Source Workflow Automation
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 tracking-tight leading-tight">
              Build Automations <br />
              <span className="text-primary">Without Code</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Connect your apps and automate workflows visually. No coding required, just drag, drop, and connect.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gap-2">
                <Link href="/dashboard">
                  Start Building
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="https://github.com/GeneCodeSavvy/n8n" target="_blank" rel="noopener noreferrer">
                  View on GitHub
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A complete toolkit for building and running automated workflows
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <div
                key={i}
                className="bg-card border rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="integrations" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Connect Your Apps</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Integrate with popular services and automate across platforms
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
            {integrations.map((integration, i) => (
              <div
                key={i}
                className="bg-card border rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <integration.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold">{integration.name}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {integration.desc}
                    </p>
                    <span
                      className={`inline-block text-xs px-2 py-0.5 rounded-full ${
                        integration.status === "Active"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {integration.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Create your first workflow in minutes. No credit card required.
          </p>
          <Button asChild size="lg" className="gap-2">
            <Link href="/dashboard">
              Open Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t py-8 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">n8n</span>
            </div>
            <span className="font-semibold">n8n</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Open-source workflow automation platform
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/GeneCodeSavvy/n8n"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://codexsavvy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Portfolio
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
