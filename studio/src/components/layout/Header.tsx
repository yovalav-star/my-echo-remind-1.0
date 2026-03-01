import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Bell, History, PlusCircle, TrendingUp } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Bell className="h-6 w-6 text-primary" />
          <span className="font-bold sm:inline-block text-xl font-headline">
            EchoRemind
          </span>
        </Link>
        <nav className="flex items-center gap-2 ml-auto">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/progress">
              <TrendingUp className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Progress</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/history">
              <History className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">History</span>
            </Link>
          </Button>
          <ThemeToggle />
          <Button size="sm" asChild>
            <Link href="/tasks/new">
              <PlusCircle className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">New Task</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
