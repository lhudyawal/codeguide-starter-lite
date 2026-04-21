"use client";

import { useState, useEffect } from "react";
import Chat from "@/components/chat";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  Zap,
  Database,
  Shield,
  ExternalLink,
  Building2,
  ArrowRight,
  LogIn,
  UserPlus,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";
import Link from "next/link";

interface User {
  id: string;
  email: string;
  full_name?: string | null;
  role: 'admin' | 'assessor' | 'user';
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch current user session
    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch((error) => {
        console.error('Error fetching session:', error);
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="text-center py-12 sm:py-16 relative px-4">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {!user && !isLoading && (
              <Link href="/sign-in">
                <Button size="sm" className="text-xs sm:text-sm">
                  <LogIn className="w-3 h-3 mr-1" />
                  Sign In
                </Button>
              </Link>
            )}
            {user && !isLoading && (
              <Link href="/dashboard">
                <Button size="sm" variant="outline" className="text-xs sm:text-sm">
                  <Building2 className="w-3 h-3 mr-1" />
                  Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* e-HCDP Quick Access - Only for signed in users */}
        {user && !isLoading && (
          <div className="mb-8">
            <Link href="/dashboard">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg">
                <Building2 className="mr-2 h-5 w-5" />
                Open e-HCDP Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-4">
          <Image
            src="/codeguide-logo.png"
            alt="CodeGuide Logo"
            width={50}
            height={50}
            className="rounded-xl sm:w-[60px] sm:h-[60px]"
          />
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 bg-clip-text text-transparent">
            CodeGuide Starter
          </h1>
        </div>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
          Build faster with your AI coding agent
        </p>
      </div>

      <main className="container mx-auto px-4 sm:px-6 pb-12 sm:pb-8 max-w-5xl">
        <div className="text-center mb-8">
          <div className="text-4xl sm:text-5xl mb-2">⚠️</div>
          <div className="font-bold text-lg sm:text-xl mb-1">Setup Required</div>
          <div className="text-sm sm:text-base text-muted-foreground">
            Add environment variables to get started
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {/* Supabase */}
          <div className="text-center p-3 sm:p-4 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10">
            <div className="flex justify-center mb-3">
              <Database className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
            </div>
            <div className="font-semibold mb-2 text-sm sm:text-base">
              Supabase DB
            </div>
            <div className="text-xs text-muted-foreground mb-2">
              <div className="font-mono bg-green-100 dark:bg-green-800 px-2 py-1 rounded mb-1">NEXT_PUBLIC_SUPABASE_URL</div>
              <div className="font-mono bg-green-100 dark:bg-green-800 px-2 py-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                window.open("https://supabase.com/dashboard", "_blank")
              }
              className="w-full text-xs sm:text-sm"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Dashboard
            </Button>
          </div>

          {/* AI */}
          <div className="text-center p-3 sm:p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 sm:col-span-2 md:col-span-1">
            <div className="flex justify-center mb-3">
              <Zap className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
            </div>
            <div className="font-semibold mb-2 text-sm sm:text-base">
              AI SDK
            </div>
            <div className="text-xs text-muted-foreground mb-2">
              <div className="font-mono bg-purple-100 dark:bg-purple-800 px-2 py-1 rounded mb-1">OPENAI_API_KEY</div>
              <div className="font-mono bg-purple-100 dark:bg-purple-800 px-2 py-1 rounded">ANTHROPIC_API_KEY</div>
            </div>
            <div className="grid grid-cols-2 gap-1 sm:gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  window.open("https://platform.openai.com", "_blank")
                }
                className="text-xs px-1 sm:px-2"
              >
                OpenAI
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  window.open("https://console.anthropic.com", "_blank")
                }
                className="text-xs px-1 sm:px-2"
              >
                Anthropic
              </Button>
            </div>
          </div>
        </div>

        {/* Chat Section */}
        {user && !isLoading && (
          <div className="mt-6 sm:mt-8">
            <Chat />
          </div>
        )}
      </main>
    </div>
  );
}
