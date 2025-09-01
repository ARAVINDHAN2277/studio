'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { Tournament } from "@/lib/types";
import TournamentCard from "@/components/tournament-card";
import Link from "next/link";
import { getTournaments } from '@/lib/firestore';
import { Skeleton } from '@/components/ui/skeleton';

const DashboardSkeleton = () => (
  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
    {[...Array(6)].map((_, i) => (
      <div key={i} className="flex flex-col space-y-3">
        <Skeleton className="h-[200px] w-full rounded-xl" />
        <div className="space-y-2 p-4">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export default function DashboardPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTournaments() {
      try {
        const fetchedTournaments = await getTournaments();
        setTournaments(fetchedTournaments);
      } catch (error) {
        console.error("Failed to fetch tournaments:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTournaments();
  }, []);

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

      {loading ? (
        <DashboardSkeleton />
      ) : tournaments.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((tournament) => (
            <TournamentCard key={tournament.id} tournament={tournament} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
            <h3 className="text-2xl font-semibold tracking-tight">No tournaments found</h3>
            <p className="text-sm text-muted-foreground mt-2">Get started by creating a new tournament.</p>
            <Link href="/create-tournament" className='mt-4'>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Tournament
                </Button>
            </Link>
        </div>
      )}
    </div>
  );
}
