
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Search, CalendarPlus } from "lucide-react";
import { Tournament } from "@/lib/types";
import TournamentCard from "@/components/tournament-card";
import Link from "next/link";
import { getTournaments } from '@/lib/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';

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
  const { userProfile } = useAuth();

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
          <h1 className="text-3xl font-bold tracking-tight">Tournaments</h1>
          <p className="text-muted-foreground">Browse, manage, and create your tournaments.</p>
        </div>
        {userProfile?.role === 'Organizer' && (
           <div className="flex gap-2">
             <Link href="/schedule-generator">
                <Button variant="outline">
                  <CalendarPlus className="mr-2 h-4 w-4" />
                  Generate Schedule
                </Button>
              </Link>
             <Link href="/create-tournament">
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Tournament
              </Button>
            </Link>
           </div>
        )}
      </div>

       <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search tournaments..." className="pl-9" />
        </div>
        <Select>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="ongoing">Ongoing</SelectItem>
            <SelectItem value="finished">Finished</SelectItem>
          </SelectContent>
        </Select>
         <Select>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filter by sport" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sports</SelectItem>
            <SelectItem value="soccer">Soccer</SelectItem>
            <SelectItem value="basketball">Basketball</SelectItem>
            <SelectItem value="tennis">Tennis</SelectItem>
          </SelectContent>
        </Select>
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
            {userProfile?.role === 'Organizer' && (
                <Link href="/create-tournament" className='mt-4'>
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Tournament
                    </Button>
                </Link>
            )}
        </div>
      )}
    </div>
  );
}
