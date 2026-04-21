"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  Target,
  TrendingUp,
  Shield,
  LogIn,
  ArrowRight,
  FileText,
  BarChart3,
  ClipboardList,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";
import Link from "next/link";

interface User {
  id: string;
  email: string;
  full_name?: string | null;
  role: "admin" | "assessor" | "user";
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch((error) => {
        console.error("Error fetching session:", error);
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const features = [
    {
      icon: Users,
      title: "Manajemen Pegawai",
      description:
        "Kelola data pegawai dengan mudah dari SIMPEG Malang secara terintegrasi",
    },
    {
      icon: Target,
      title: "Competency-Based",
      description:
        "Tentukan kompetensi jabatan dan analisis kesenjangan secara otomatis",
    },
    {
      icon: TrendingUp,
      title: "Pengembangan Karir",
      description:
        "Rencanakan pengembangan kompetensi PNS sesuai kebutuhan organisasi",
    },
    {
      icon: BarChart3,
      title: "Reporting & Analytics",
      description:
        "Generate laporan analitis untuk mendukung keputusan strategis",
    },
    {
      icon: FileText,
      title: "SKJ Management",
      description: "Kelola Sasaran Kinerja Jabatan secara efektif dan terukur",
    },
    {
      icon: Shield,
      title: "Aman & Terpercaya",
      description:
        "Data tersimpan dengan aman di infrastruktur pemerintah",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">e-HCDP</h1>
              <p className="text-xs text-muted-foreground">Kabupaten Malang</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {!user && !isLoading && (
              <Link href="/sign-in">
                <Button size="sm">
                  <LogIn className="w-4 h-4 mr-1" />
                  Sign In
                </Button>
              </Link>
            )}
            {user && !isLoading && (
              <Link href="/dashboard">
                <Button size="sm" variant="outline">
                  <Building2 className="w-4 h-4 mr-1" />
                  Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 sm:py-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 px-4 py-1.5 rounded-full mb-6">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
              Aplikasi Resmi Pemerintah Kabupaten Malang
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
            Sistem Informasi{" "}
            <span className="text-blue-600">Human Capital Development</span>
          </h2>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Platform terintegrasi untuk manajemen kompetensi, pengembangan karir, dan perencanaan
            suksesi bagi PNS di Lingkungan Pemerintah Kabupaten Malang
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {!user && !isLoading && (
              <Link href="/sign-in">
                <Button size="lg" className="w-full sm:w-auto">
                  <LogIn className="w-5 h-5 mr-2" />
                  Masuk ke Sistem
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            )}
            {user && !isLoading && (
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
                >
                  <Building2 className="w-5 h-5 mr-2" />
                  Buka Dashboard
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 px-4 bg-white/50 dark:bg-gray-800/50">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-4">
              <div className="text-2xl sm:text-3xl font-bold text-blue-600">5000+</div>
              <div className="text-sm text-muted-foreground">Data Pegawai</div>
            </div>
            <div className="text-center p-4">
              <div className="text-2xl sm:text-3xl font-bold text-blue-600">150+</div>
              <div className="text-sm text-muted-foreground">Unit Kerja</div>
            </div>
            <div className="text-center p-4">
              <div className="text-2xl sm:text-3xl font-bold text-blue-600">50+</div>
              <div className="text-sm text-muted-foreground">Kompetensi</div>
            </div>
            <div className="text-center p-4">
              <div className="text-2xl sm:text-3xl font-bold text-blue-600">100%</div>
              <div className="text-sm text-muted-foreground">Integrasi SIMPEG</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-10">
            <h3 className="text-2xl sm:text-3xl font-bold mb-3">
              Fitur Utama
            </h3>
            <p className="text-muted-foreground">
              Komponen lengkap untuk manajemen SDM berbasis kompetensi
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-5 rounded-xl border bg-white dark:bg-gray-800 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-semibold mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t bg-white/50 dark:bg-gray-800/50">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span className="font-semibold">e-HCDP</span>
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            Pemerintah Kabupaten Malang
          </p>
          <p className="text-xs text-muted-foreground">
            © 2026 Badan Kepegawaian Pengembangan SDM
          </p>
        </div>
      </footer>
    </div>
  );
}