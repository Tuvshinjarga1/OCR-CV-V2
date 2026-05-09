'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Upload,
  Briefcase,
  BarChart3,
  Settings,
  FileText,
  Zap,
} from 'lucide-react';

const navigation = [
  { name: 'Хяналтын самбар', href: '/', icon: LayoutDashboard },
  { name: 'CV Байршуулах', href: '/upload', icon: Upload },
  { name: 'Нэр дэвшигчид', href: '/candidates', icon: Users },
  { name: 'Ажлын байр', href: '/jobs', icon: Briefcase },
  { name: 'Аналитик', href: '/analytics', icon: BarChart3 },
  { name: 'Системийн төлөв', href: '/status', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
          <FileText className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-lg font-semibold">CV Analyzer</h1>
          <p className="text-xs text-muted-foreground">Монгол хэл дээр</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-accent/50 p-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Zap className="h-4 w-4 text-green-500" />
            <span>Үнэгүй API-ууд</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Groq AI, Tesseract.js
          </p>
        </div>
      </div>
    </div>
  );
}
