import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { Tournament } from "@/lib/types";
import TournamentCard from "@/components/tournament-card";
import Link from "next/link";

const mockTournaments: Tournament[] = [
  { id: '1', name: 'Summer Soccer Showdown', sport: 'Soccer', date: 'July 15-18, 2024', teams: 16, imageUrl: 'https://picsum.photos/600/400?random=1', "data-ai-hint": "soccer tournament" },
  { id: '2', name: 'Hoops Fest 3x3', sport: 'Basketball', date: 'August 5-7, 2024', teams: 32, imageUrl: 'https://picsum.photos/600/400?random=2', "data-ai-hint": "basketball tournament" },
  { id: '3', name: 'Gridiron Glory', sport: 'American Football', date: 'September 1-10, 2024', teams: 8, imageUrl: 'https://picsum.photos/600/400?random=3', "data-ai-hint": "football game" },
  { id: '4', name: 'Diamond Dreams Classic', sport: 'Baseball', date: 'June 20-25, 2024', teams: 12, imageUrl: 'https://picsum.photos/600/400?random=4', "data-ai-hint": "baseball game" },
  { id: '5', name: 'Net Masters Invitational', sport: 'Tennis', date: 'July 22-26, 2024', teams: 24, imageUrl: 'https://picsum.photos/600/400?random=5', "data-ai-hint": "tennis match" },
  { id: '6', name: 'Spike Masters Volleyball', sport: 'Volleyball', date: 'August 12-14, 2024', teams: 16, imageUrl: 'https://picsum.photos/600/400?random=6', "data-ai-hint": "volleyball match" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tournament Dashboard</h1>
          <p className="text-muted-foreground">View, manage, and create your tournaments.</p>
        </div>
        <Link href="/create-tournament">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Tournament
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {mockTournaments.map((tournament) => (
          <TournamentCard key={tournament.id} tournament={tournament} />
        ))}
      </div>
    </div>
  );
}
