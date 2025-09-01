
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Trophy, ListChecks, Users, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay"

const features = [
    {
        icon: <Trophy className="h-8 w-8 text-primary" />,
        title: 'Tournament Management',
        description: 'Create and configure tournaments with custom rules, formats, and schedules.',
        href: '/create-tournament'
    },
    {
        icon: <Users className="h-8 w-8 text-primary" />,
        title: 'Team Registration',
        description: 'Allow teams to register online, manage their rosters, and submit payments.',
        href: '/register-team'
    },
    {
        icon: <ListChecks className="h-8 w-8 text-primary" />,
        title: 'Live Scoring & Standings',
        description: 'Update scores in real-time and automatically calculate standings and leaderboards.',
        href: '/live-scores'
    },
    {
        icon: <ShieldCheck className="h-8 w-8 text-primary" />,
        title: 'Authentication',
        description: 'Secure user registration and login with Google integration.',
        href: '/auth'
    }
];

const carouselImages = [
    { src: "https://picsum.photos/1200/800?random=10", alt: "Soccer match", hint: "soccer game" },
    { src: "https://picsum.photos/1200/800?random=11", alt: "Basketball court", hint: "basketball court" },
    { src: "https://picsum.photos/1200/800?random=12", alt: "Tennis player serving", hint: "tennis serve" },
    { src: "https://picsum.photos/1200/800?random=13", alt: "American football game", hint: "football game" },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-14rem)] -mx-4 sm:-mx-6 lg:-mx-8">
      {/* Hero Section */}
      <section className="relative w-full h-[60vh] md:h-[80vh] overflow-hidden">
        <Carousel
            className="w-full h-full"
            plugins={[Autoplay({ delay: 5000, stopOnInteraction: false })]}
            opts={{ loop: true }}
        >
            <CarouselContent>
                {carouselImages.map((image, index) => (
                    <CarouselItem key={index}>
                        <div className="relative w-full h-[60vh] md:h-[80vh]">
                            <Image
                                src={image.src}
                                alt={image.alt}
                                fill
                                style={{ objectFit: 'cover' }}
                                className="brightness-50"
                                data-ai-hint={image.hint}
                            />
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
        </Carousel>
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent"></div>
        <div className="absolute inset-0 flex items-center justify-center text-center">
             <div className="container mx-auto px-4 animate-fade-in-down">
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white drop-shadow-lg" style={{ color: '#ececec' }}>
                TourneyGrid
              </h1>
              <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-primary-foreground drop-shadow-md" style={{ color: '#ececec' }}>
                Your Ultimate Sports Tournament Management System. Effortlessly create, manage, and join tournaments with real-time updates and seamless team coordination.
              </p>
              <div className="mt-8">
                <Link href="/dashboard">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold tracking-tight">Everything You Need</h2>
            <p className="mt-2 text-lg text-muted-foreground">A powerful suite of tools to run a successful tournament.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
                <Link href={feature.href} key={feature.title} className="block">
                    <Card className="h-full flex flex-col text-center p-6 bg-card rounded-lg shadow-md transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
                        <CardHeader className="items-center p-0">
                            <div className="p-4 bg-primary/10 rounded-full mb-4">
                                {feature.icon}
                            </div>
                            <CardTitle className="text-xl mb-2">{feature.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <p className="text-muted-foreground">{feature.description}</p>
                        </CardContent>
                    </Card>
                </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="bg-card border-t border-border/50">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">TourneyGrid</h3>
              <p className="text-muted-foreground text-sm">The best way to manage your sports tournaments.</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/dashboard" className="text-sm text-muted-foreground hover:text-primary transition-colors">Dashboard</Link></li>
                <li><Link href="/schedule" className="text-sm text-muted-foreground hover:text-primary transition-colors">Schedule</Link></li>
                <li><Link href="/leaderboard" className="text-sm text-muted-foreground hover:text-primary transition-colors">Leaderboard</Link></li>
              </ul>
            </div>
            <div>
               <h3 className="text-lg font-semibold mb-4 text-foreground">Legal</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>
             <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">Follow Us</h3>
               <p className="text-sm text-muted-foreground">Coming Soon</p>
            </div>
          </div>
          <div className="mt-12 border-t border-border/50 pt-8 text-center text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} TourneyGrid, Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
