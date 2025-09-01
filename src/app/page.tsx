import { Button } from '@/components/ui/button';
import { ArrowRight, Trophy, ListChecks, Users, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-14rem)]">
      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-down">
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                TourneyGrid
              </h1>
              <p className="mt-4 max-w-2xl text-lg md:text-xl text-muted-foreground">
                Your Ultimate Sports Tournament Management System. Effortlessly create, manage, and join tournaments with real-time updates and seamless team coordination.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative w-full h-80 rounded-xl overflow-hidden shadow-2xl animate-fade-in-down animation-delay-300">
               <Image
                  src="https://picsum.photos/800/600"
                  alt="Sports tournament collage"
                  fill
                  style={{ objectFit: 'cover' }}
                  data-ai-hint="sports collage"
                />
                 <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold tracking-tight">Features</h2>
            <p className="mt-2 text-lg text-muted-foreground">Everything you need to run a successful tournament.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-card rounded-lg shadow-md transition-transform hover:-translate-y-2">
              <div className="p-4 bg-primary/10 rounded-full mb-4">
                <Trophy className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Tournament Management</h3>
              <p className="text-muted-foreground">Create and configure tournaments with custom rules, formats, and schedules.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-card rounded-lg shadow-md transition-transform hover:-translate-y-2">
               <div className="p-4 bg-primary/10 rounded-full mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Team Registration</h3>
              <p className="text-muted-foreground">Allow teams to register online, manage their rosters, and submit payments.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-card rounded-lg shadow-md transition-transform hover:-translate-y-2">
               <div className="p-4 bg-primary/10 rounded-full mb-4">
                <ListChecks className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Live Scoring & Standings</h3>
              <p className="text-muted-foreground">Update scores in real-time and automatically calculate standings and leaderboards.</p>
            </div>
             <div className="flex flex-col items-center text-center p-6 bg-card rounded-lg shadow-md transition-transform hover:-translate-y-2">
               <div className="p-4 bg-primary/10 rounded-full mb-4">
                <ShieldCheck className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Authentication</h3>
              <p className="text-muted-foreground">Secure user registration and login with Google integration.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="bg-card border-t">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">TourneyGrid</h3>
              <p className="text-muted-foreground">The best way to manage your sports tournaments.</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/dashboard" className="text-muted-foreground hover:text-primary">Dashboard</Link></li>
                <li><Link href="/schedule" className="text-muted-foreground hover:text-primary">Schedule</Link></li>
                <li><Link href="/leaderboard" className="text-muted-foreground hover:text-primary">Leaderboard</Link></li>
              </ul>
            </div>
            <div>
               <h3 className="text-lg font-semibold mb-4">Legal</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-muted-foreground hover:text-primary">Terms of Service</Link></li>
                <li><Link href="#" className="text-muted-foreground hover:text-primary">Privacy Policy</Link></li>
              </ul>
            </div>
             <div>
              <h3 className="text-lg font-semibold mb-4">Follow Us</h3>
              <div className="flex space-x-4">
                {/* Add social media icons here */}
              </div>
            </div>
          </div>
          <div className="mt-8 border-t pt-8 text-center text-muted-foreground">
            <p>© {new Date().getFullYear()} TourneyGrid, Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
