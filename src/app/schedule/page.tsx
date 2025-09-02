
'use client';

import { useState, useEffect, Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, MapPin, Swords } from "lucide-react";
import type { Tournament } from "@/lib/types";
import { getTournaments } from '@/lib/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useSearchParams } from 'next/navigation';

const parseSchedule = (scheduleText: string) => {
    if (!scheduleText) return [];
    const rounds = scheduleText.split('\n\n').filter(r => r.trim().startsWith('Round'));
    return rounds.map(roundBlock => {
        const lines = roundBlock.trim().split('\n');
        const roundTitleLine = lines[0] || '';
        const matches = lines.slice(1).map(line => {
            const parts = line.trim().split(' at ');
            const teamsPart = parts[0] || '';
            const venue = parts[1] || 'N/A';
            const teams = teamsPart.split(' vs ');
            const teamA = teams[0] || 'TBA';
            const teamB = teams[1] || 'TBA';
            return { teamA, teamB, venue };
        });
        
        // Extract date from round title, e.g., "Round 1 (Friday, 1, September, 2025):"
        const dateMatch = roundTitleLine.match(/\(([^)]+)\)/);
        const roundDate = dateMatch ? dateMatch[1] : 'Date TBD';

        return { roundTitle: roundTitleLine.split('(')[0].trim(), roundDate, matches };
    });
}

function SchedulePageComponent() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const defaultTournamentId = searchParams.get('tournamentId');

  useEffect(() => {
    const unsubscribe = getTournaments((data) => {
        setTournaments(data.filter(t => t.schedule && t.scheduleStatus === 'approved'));
        setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Match Schedules</h1>
        <p className="text-muted-foreground">Find official schedules for all approved tournaments.</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Official Schedules</CardTitle>
          <CardDescription>A complete list of all approved match schedules.</CardDescription>
        </CardHeader>
        <CardContent>
         {loading ? (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
         ) : tournaments.length > 0 ? (
          <Accordion type="single" collapsible className="w-full" defaultValue={defaultTournamentId || undefined}>
            {tournaments.map((tournament) => (
               <AccordionItem value={tournament.id} key={tournament.id}>
                <AccordionTrigger className='text-xl hover:no-underline'>
                    {tournament.name}
                </AccordionTrigger>
                <AccordionContent>
                   <div className="space-y-6 pl-2 border-l-2 border-primary/20 ml-1">
                        {tournament.schedule && parseSchedule(tournament.schedule).map((round, index) => (
                            <div key={index} className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-primary/10 p-2 rounded-full">
                                        <CalendarDays className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold">{round.roundTitle}</h3>
                                        <p className="text-sm text-muted-foreground">{round.roundDate}</p>
                                    </div>
                                </div>

                                <div className="space-y-3 pl-4">
                                    {round.matches.map((match, matchIndex) => (
                                        <Card key={matchIndex} className="bg-background/50 hover:bg-accent/50 transition-colors">
                                           <CardContent className="p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-4 text-lg font-medium">
                                                    <span>{match.teamA}</span>
                                                    <Swords className="h-5 w-5 text-muted-foreground" />
                                                    <span>{match.teamB}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <MapPin className="h-4 w-4" />
                                                    <span>{match.venue}</span>
                                                </div>
                                           </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        ))}
                   </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
         ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
                <CalendarDays className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="text-2xl font-semibold tracking-tight mt-4">No Schedules Published</h3>
                <p className="text-sm text-muted-foreground mt-2">Schedules will appear here once they are approved by the organizers.</p>
            </div>
         )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function SchedulePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SchedulePageComponent />
        </Suspense>
    )
}
