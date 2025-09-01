'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import type { Match } from '@/lib/types';
import { getLiveMatches } from '@/lib/firestore';
import { Skeleton } from '@/components/ui/skeleton';

const LiveScoreCard = ({ match }: { match: Match }) => {
  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-base">{match.venue}</CardTitle>
           <Badge variant="destructive" className="animate-pulse">
            LIVE
          </Badge>
        </div>
        <CardDescription className="flex items-center">
          <Clock className="mr-1.5 h-4 w-4" /> {match.time}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between space-x-4">
          <div className="flex-1 text-center truncate">
            <p className="text-lg font-semibold">{match.teamA}</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-4xl font-bold text-primary">{match.scoreA ?? 0}</span>
            <span className="text-2xl font-light text-muted-foreground">-</span>
            <span className="text-4xl font-bold text-primary">{match.scoreB ?? 0}</span>
          </div>
          <div className="flex-1 text-center truncate">
            <p className="text-lg font-semibold">{match.teamB}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function LiveScoresPage() {
  const [liveMatches, setLiveMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = getLiveMatches((data) => {
      setLiveMatches(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Live Scores</h1>
        <p className="text-muted-foreground">Follow the action as it happens.</p>
      </div>

      {loading ? (
         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {liveMatches.map((match) => (
            <LiveScoreCard key={match.id} match={match} />
          ))}
           {liveMatches.length === 0 && (
              <Card className="col-span-full flex items-center justify-center h-64">
                  <p className="text-muted-foreground">No live matches at the moment.</p>
              </Card>
          )}
        </div>
      )}
    </div>
  );
}
