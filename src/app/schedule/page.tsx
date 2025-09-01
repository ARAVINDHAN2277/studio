'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, List, MapPin, Clock } from "lucide-react";
import type { Match } from "@/lib/types";
import { getMatches } from '@/lib/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function SchedulePage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = getMatches((data) => {
        setMatches(data);
        setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Match Schedule</h1>
        <p className="text-muted-foreground">Find details about upcoming, live, and finished matches.</p>
      </div>
      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list"><List className="mr-2 h-4 w-4" />List View</TabsTrigger>
          <TabsTrigger value="calendar"><CalendarDays className="mr-2 h-4 w-4" />Calendar View</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>All Matches</CardTitle>
              <CardDescription>A complete list of all matches in the tournament.</CardDescription>
            </CardHeader>
            <CardContent>
             {loading ? (
                <div className="space-y-2">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                </div>
             ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Match</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matches.map((match) => (
                    <TableRow key={match.id}>
                      <TableCell>
                        <div className="font-medium">{match.teamA}</div>
                        <div className="text-sm text-muted-foreground">vs</div>
                        <div className="font-medium">{match.teamB}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span>{match.date.toDate().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                          <Clock className="mr-2 h-4 w-4" />
                          <span>{match.time}</span>
                          <span className="mx-2">|</span>
                          <MapPin className="mr-2 h-4 w-4" />
                           <span>{match.venue}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={match.status === 'Live' ? 'destructive' : match.status === 'Finished' ? 'secondary' : 'default'} className="capitalize">
                          {match.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
             )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="calendar">
          <Card>
            <CardHeader>
               <CardTitle>Calendar View</CardTitle>
               <CardDescription>A calendar view of the tournament schedule.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-96">
                <div className="text-center">
                    <CalendarDays className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">Calendar view is coming soon!</p>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
