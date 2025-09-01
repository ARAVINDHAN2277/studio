'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { GridIcon, Menu, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/schedule', label: 'Schedule' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/live-scores', label: 'Live Scores' },
  { href: '/register-team', label: 'Register Team' },
  { href: '/create-tournament', label: 'Create Tournament' },
  { href: '/player-profile', label: 'Profile' },
];

const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        'transition-colors hover:text-primary',
        isActive ? 'text-primary font-semibold' : 'text-muted-foreground'
      )}
    >
      {children}
    </Link>
  );
};

const UserProfileButton = () => {
    return (
        <nav className="flex items-center">
            <Link href="/auth">
                <Button variant="ghost" className="relative">
                <User className="h-5 w-5" />
                <span className="sr-only">Login</span>
                </Button>
            </Link>
        </nav>
    )
}

export default function ClientHeader() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])
  
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {isClient ? (
          <>
            <div className="mr-4 hidden md:flex">
              <Link href="/" className="mr-6 flex items-center space-x-2">
                <GridIcon className="h-6 w-6 text-primary" />
                <span className="font-bold">TourneyGrid</span>
              </Link>
              <nav className="flex items-center space-x-6 text-sm font-medium">
                {navLinks.map((link) => (
                  <NavLink key={link.href} href={link.href}>
                    {link.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
              <div className="md:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Menu className="h-5 w-5" />
                      <span className="sr-only">Toggle Menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="pr-0">
                    <Link href="/" className="flex items-center">
                      <GridIcon className="h-6 w-6 text-primary" />
                      <span className="ml-2 font-bold">TourneyGrid</span>
                    </Link>
                    <div className="my-4 h-[calc(100vh-8rem)] pb-10 pl-6">
                      <div className="flex flex-col space-y-3">
                        {navLinks.map((link) => (
                          <NavLink key={link.href} href={link.href}>
                            {link.label}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              <div className="w-full flex-1 md:w-auto md:flex-none">
                {/* Future search bar could go here */}
              </div>
              
              <UserProfileButton />
            </div>
          </>
        ) : (
          <div className="w-full h-full"></div>
        )}
      </div>
    </header>
  );
}