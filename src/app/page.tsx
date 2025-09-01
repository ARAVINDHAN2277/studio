import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[calc(100vh-14rem)] animate-fade-in-down">
      <div className="relative">
        <div className="absolute -top-16 -left-24 w-48 h-48 bg-primary/10 rounded-full filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute -bottom-16 -right-24 w-48 h-48 bg-accent/10 rounded-full filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
          TourneyGrid
        </h1>
      </div>
      <p className="mt-4 max-w-2xl text-lg md:text-xl text-muted-foreground">
        Your Ultimate Sports Tournament Management System. Effortlessly create, manage, and join tournaments with real-time updates and seamless team coordination.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <Link href="/dashboard">
          <Button size="lg" className="w-full sm:w-auto">
            Create Tournament
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button
            size="lg"
            variant="outline"
            className={cn(
              "w-full sm:w-auto bg-accent/10 border-accent text-accent hover:bg-accent/20"
            )}
          >
            Join Tournament
          </Button>
        </Link>
      </div>
    </div>
  );
}
