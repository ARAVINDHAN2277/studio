
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { GridIcon, Menu, User, LogOut, Search } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Input } from './ui/input';

const navLinks = [
  { href: '/dashboard', label: 'Tournaments', roles: ['Organizer', 'Team Manager', 'Player', 'Referee', 'Spectator'] },
  { href: '/schedule', label: 'Schedule', roles: ['Organizer', 'Team Manager', 'Player', 'Referee', 'Spectator'] },
  { href: '/leaderboard', label: 'Leaderboard', roles: ['Organizer', 'Team Manager', 'Player', 'Referee', 'Spectator'] },
  { href: '/live-scores', label: 'Live Scores', roles: ['Organizer', 'Team Manager', 'Player', 'Referee', 'Spectator'] },
];

const teamManagerLink = { href: '/register-team', label: 'Register Team', roles: ['Team Manager'] };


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
    const { user, signOutUser } = useAuth();
    const userProfile = { displayName: user?.displayName, photoURL: user?.photoURL };
    
    if (!user) {
        return (
             <div className="flex items-center gap-2">
                <Link href="/auth?tab=login">
                    <Button variant="outline">
                        Sign In
                    </Button>
                </Link>
                 <Link href="/auth?tab=register">
                    <Button>
                        Register
                    </Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="flex items-center gap-4">
            <Link href="/player-profile">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={userProfile?.photoURL || ''} alt={userProfile?.displayName || 'User'} />
                    <AvatarFallback>{userProfile?.displayName?.charAt(0) || <User />}</AvatarFallback>
                </Avatar>
            </Link>
            <Button variant="ghost" size="icon" onClick={signOutUser}>
                <LogOut className="h-5 w-5" />
                <span className="sr-only">Sign Out</span>
            </Button>
        </div>
    )
}

export default function ClientHeader() {
  const [isClient, setIsClient] = useState(false)
  const { user, userProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setIsClient(true)
  }, [])

  const availableNavLinks = navLinks.filter(link => 
    !userProfile || link.roles.includes(userProfile.role)
  );
  
  const showRegisterTeamLink = !user || (userProfile && userProfile.role === 'Team Manager');

  const handleRegisterTeamClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
        router.push('/auth?tab=login');
    } else if (userProfile?.role === 'Team Manager') {
        router.push('/register-team');
    }
  }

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
                {user && availableNavLinks.map((link) => (
                  <NavLink key={link.href} href={link.href}>
                    {link.label}
                  </NavLink>
                ))}
                 {showRegisterTeamLink && (
                    <a href="/register-team" onClick={handleRegisterTeamClick} className="transition-colors hover:text-primary text-muted-foreground cursor-pointer">
                        {teamManagerLink.label}
                    </a>
                )}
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
                        {user && availableNavLinks.map((link) => (
                          <NavLink key={link.href} href={link.href}>
                            {link.label}
                          </NavLink>
                        ))}
                        {showRegisterTeamLink && (
                            <a href="/register-team" onClick={handleRegisterTeamClick} className="transition-colors hover:text-primary text-muted-foreground cursor-pointer">
                                {teamManagerLink.label}
                            </a>
                        )}
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              <div className="w-full flex-1 md:w-auto md:flex-none">
                <div className="relative hidden md:block">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search..." className="pl-8 sm:w-64" />
                </div>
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
