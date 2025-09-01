import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy } from "lucide-react";
import type { TeamStanding } from "@/lib/types";

const mockLeaderboard: TeamStanding[] = [
  { rank: 1, teamName: 'Vipers FC', played: 3, wins: 3, losses: 0, draws: 0, points: 9 },
  { rank: 2, teamName: 'Eagles United', played: 3, wins: 2, losses: 1, draws: 0, points: 6 },
  { rank: 3, teamName: 'Titans', played: 3, wins: 2, losses: 1, draws: 0, points: 6 },
  { rank: 4, teamName: 'Ravens', played: 3, wins: 1, losses: 1, draws: 1, points: 4 },
  { rank: 5, teamName: 'Sharks', played: 3, wins: 1, losses: 1, draws: 1, points: 4 },
  { rank: 6, teamName: 'Panthers', played: 3, wins: 1, losses: 2, draws: 0, points: 3 },
  { rank: 7, teamName: 'Wolves', played: 3, wins: 0, losses: 2, draws: 1, points: 1 },
  { rank: 8, teamName: 'Stallions', played: 3, wins: 0, losses: 2, draws: 1, points: 1 },
];

const TrophyIcon = ({ rank }: { rank: number }) => {
    let colorClass = '';
    switch (rank) {
      case 1:
        colorClass = 'text-yellow-500'; // Gold
        break;
      case 2:
        colorClass = 'text-slate-400'; // Silver
        break;
      case 3:
        colorClass = 'text-yellow-700'; // Bronze
        break;
      default:
        return null;
    }
    return <Trophy className={`ml-2 h-5 w-5 ${colorClass}`} />;
};

export default function LeaderboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground">Check out the current team standings.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Team Standings</CardTitle>
            <CardDescription>Points are awarded as: 3 for a win, 1 for a draw, 0 for a loss.</CardDescription>
          </div>
          <div className="mt-4 md:mt-0 w-full md:w-auto">
             <Select defaultValue="summer-showdown">
              <SelectTrigger className="w-full md:w-[280px]">
                <SelectValue placeholder="Select Tournament" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="summer-showdown">Summer Soccer Showdown</SelectItem>
                <SelectItem value="hoops-fest">Hoops Fest 3x3</SelectItem>
                <SelectItem value="gridiron-glory">Gridiron Glory</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Rank</TableHead>
                <TableHead>Team</TableHead>
                <TableHead className="text-center">P</TableHead>
                <TableHead className="text-center">W</TableHead>
                <TableHead className="text-center">L</TableHead>
                <TableHead className="text-center">D</TableHead>
                <TableHead className="text-right">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockLeaderboard.map((team, index) => (
                <TableRow key={team.rank} className={index < 3 ? 'bg-primary/5' : ''}>
                  <TableCell className="font-bold text-lg">
                    <div className="flex items-center">
                       {team.rank}
                       <TrophyIcon rank={team.rank} />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{team.teamName}</TableCell>
                  <TableCell className="text-center">{team.played}</TableCell>
                  <TableCell className="text-center">{team.wins}</TableCell>
                  <TableCell className="text-center">{team.losses}</TableCell>
                  <TableCell className="text-center">{team.draws}</TableCell>
                  <TableCell className="text-right font-bold text-lg text-primary">{team.points}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
