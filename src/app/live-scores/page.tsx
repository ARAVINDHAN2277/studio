'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import type { LiveMatch } from '@/lib/types';
import { cn } from '@/lib/utils';

const initialLiveMatches: LiveMatch[] = [
  { id: '1', teamA: 'Vipers FC', teamB: 'Eagles United', scoreA: 1, scoreB: 1, time: "68'", sport: 'Soccer' },
  { id: '2', teamA: 'Titans', teamB: 'Giants', scoreA: 88, scoreB: 92, time: 'Q4 2:13', sport: 'Basketball' },
  { id: '3', teamA: 'Stallions', teamB: 'Jets', scoreA: 2, scoreB: 0, time: "2nd Period", sport: 'Hockey' },
];

const LiveScoreCard = ({ match }: { match: LiveMatch }) => {
  return (
    <Card className="bg-gradient-to-br from-card to-secondary/30 shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-base">{match.sport}</CardTitle>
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
            <span className="text-4xl font-bold text-primary">{match.scoreA}</span>
            <span className="text-2xl font-light text-muted-foreground">-</span>
            <span className="text-4xl font-bold text-primary">{match.scoreB}</span>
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
  const [liveMatches, setLiveMatches] = useState<LiveMatch[]>(initialLiveMatches);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveMatches(prevMatches =>
        prevMatches.map(match => {
          // Randomly decide whether to update score for team A or B
          const shouldUpdate = Math.random() > 0.7; // 30% chance of score update
          if (!shouldUpdate) return match;

          if (match.sport === 'Basketball') {
             const scoreChange = Math.random() > 0.5 ? 2 : 3;
             return Math.random() > 0.5
              ? { ...match, scoreA: match.scoreA + scoreChange }
              : { ...match, scoreB: match.scoreB + scoreChange };
          }
           if (match.sport === 'Soccer' || match.sport === 'Hockey') {
             return Math.random() > 0.5
              ? { ...match, scoreA: match.scoreA + 1 }
              : { ...match, scoreB: match.scoreB + 1 };
          }
          return match;
        })
      );
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Live Scores</h1>
        <p className="text-muted-foreground">Follow the action as it happens.</p>
      </div>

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
    </div>
  );
}
