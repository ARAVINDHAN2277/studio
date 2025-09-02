
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, List } from "lucide-react";
import type { Tournament } from "@/lib/types";
import { getTournaments } from '@/lib/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function SchedulePage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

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
          <Accordion type="single" collapsible className="w-full">
            {tournaments.map((tournament) => (
               <AccordionItem value={tournament.id} key={tournament.id}>
                <AccordionTrigger className='text-xl hover:no-underline'>
                    {tournament.name}
                </AccordionTrigger>
                <AccordionContent>
                   <Card className="bg-muted/50 max-h-[600px] overflow-y-auto">
                        <CardContent className="p-6">
                            <pre className="whitespace-pre-wrap text-sm font-mono">{tournament.schedule}</pre>
                        </CardContent>
                    </Card>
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
