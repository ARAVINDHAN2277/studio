
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Shield, Users, CheckCircle, Eye, Clock } from 'lucide-react';
import type { Tournament, Team } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { Progress } from '@/components/ui/progress';
import { useState, useEffect } from 'react';
import { getRegisteredTeamForUser } from '@/lib/firestore';

interface TournamentCardProps {
  tournament: Tournament & { 'data-ai-hint'?: string };
}

export default function TournamentCard({ tournament }: TournamentCardProps) {
  const { user, userProfile } = useAuth();
  const [registeredTeam, setRegisteredTeam] = useState<Team | null>(null);
  const [isCheckingRegistration, setIsCheckingRegistration] = useState(true);

  const startDate = tournament.startDate?.toDate ? format(tournament.startDate.toDate(), 'MMM d') : 'N/A';
  const endDate = tournament.endDate?.toDate ? format(tournament.endDate.toDate(), 'd, yyyy') : 'N/A';
  const dateRange = startDate !== 'N/A' && endDate !== 'N/A' ? `${startDate} - ${endDate}` : 'Date not set';
  
  const registeredTeams = tournament.registeredTeams ?? 0;
  const totalTeams = tournament.teams ?? 0;

  const canManage = userProfile?.role === 'Organizer' && user?.uid === tournament.organizerId;
  const canRegister = userProfile?.role === 'Team Manager';
  const isFull = registeredTeams >= totalTeams;

  const registrationPercentage = totalTeams > 0 ? (registeredTeams / totalTeams) * 100 : 0;

  useEffect(() => {
    if (canRegister && user) {
        setIsCheckingRegistration(true);
        // This subscription can be expensive if you have many tournaments on the dashboard.
        // For a real-world app, you might want to fetch this data on demand.
        getRegisteredTeamForUser(tournament.id, user.uid, (team) => {
             setRegisteredTeam(team);
             setIsCheckingRegistration(false);
        });
    } else {
        setIsCheckingRegistration(false);
    }
  }, [canRegister, user, tournament.id]);


  const renderButton = () => {
    if (canManage) {
        return (
             <Link href={`/tournaments/${tournament.id}`} className="w-full">
                <Button className="w-full"><Shield className="mr-2 h-4 w-4" /> Manage</Button>
            </Link>
        );
    }

    if (canRegister) {
        if (isCheckingRegistration) {
            return <Button className="w-full" disabled>Checking Status...</Button>
        }
        if (registeredTeam) {
             if (registeredTeam.status === 'approved') {
                 return <Button className="w-full" disabled variant="secondary"><CheckCircle className="mr-2 h-4 w-4" /> Approved</Button>
             }
             if (registeredTeam.status === 'rejected') {
                 return <Button className="w-full" disabled variant="destructive"><CheckCircle className="mr-2 h-4 w-4" /> Rejected</Button>
             }
             return <Button className="w-full" disabled variant="outline"><Clock className="mr-2 h-4 w-4" /> Pending Approval</Button>
        }
        if (isFull) {
            return <Button className="w-full" disabled>Registration Closed</Button>;
        }
        return (
            <Link href={`/register-team?tournamentId=${tournament.id}`} className="w-full">
                <Button className="w-full">Register Your Team</Button>
            </Link>
        );
    }

    return (
        <Link href={`/tournaments/${tournament.id}`} className="w-full">
            <Button className="w-full" variant="secondary"><Eye className="mr-2 h-4 w-4" /> View Details</Button>
        </Link>
    );
  }

  return (
    <Card className="flex flex-col overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-48 w-full">
        <Image
          src={tournament.imageUrl}
          alt={tournament.name}
          fill
          style={{ objectFit: 'cover' }}
          className="bg-muted"
          data-ai-hint={tournament['data-ai-hint']}
        />
        <Badge
          className={cn(
            'absolute top-2 right-2',
            'bg-primary text-primary-foreground'
          )}
        >
          {tournament.sport}
        </Badge>
      </div>
      <CardHeader>
        <CardTitle>{tournament.name}</CardTitle>
        <CardDescription className="flex items-center pt-1">
          <Calendar className="mr-2 h-4 w-4" />
          {dateRange}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="space-y-2">
            <div className="flex justify-between items-center text-sm text-muted-foreground">
                <div className='flex items-center'>
                    <Users className="mr-2 h-4 w-4" />
                    <span>Teams Approved</span>
                </div>
                 <span>{registeredTeams} / {totalTeams}</span>
            </div>
            <Progress value={registrationPercentage} aria-label={`${registrationPercentage}% of teams registered`} />
        </div>
      </CardContent>
      <CardFooter>
        {renderButton()}
      </CardFooter>
    </Card>
  );
}
