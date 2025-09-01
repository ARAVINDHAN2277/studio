
'use client';

import { useEffect, useState } from 'react';
import { getTournament, getApprovedTeams } from '@/lib/firestore';
import { Tournament, Team } from '@/lib/types';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, Users, Shield, Trophy } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const TournamentDetailSkeleton = () => (
    <Card>
        <CardHeader>
            <Skeleton className="h-48 w-full mb-4" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-6">
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                 {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
             </div>
             <div className="space-y-2">
                 <Skeleton className="h-4 w-full" />
                 <Skeleton className="h-4 w-3/4" />
             </div>
             <Skeleton className="h-10 w-48" />
        </CardContent>
    </Card>
);


export default function TournamentDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user, userProfile } = useAuth();
    const [tournament, setTournament] = useState<Tournament | null>(null);
    const [approvedTeams, setApprovedTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const tournamentId = typeof id === 'string' ? id : '';
        if (!tournamentId) {
            router.push('/dashboard');
            return;
        }

        let unsubscribe: (() => void) | undefined;

        async function fetchAndSubscribe() {
            try {
                const fetchedTournament = await getTournament(tournamentId);
                if (!fetchedTournament) {
                    router.push('/dashboard');
                    return;
                }
                setTournament(fetchedTournament);
                
                unsubscribe = getApprovedTeams(tournamentId, (teams) => {
                    setApprovedTeams(teams);
                });

            } catch (error) {
                console.error("Failed to fetch tournament:", error);
                router.push('/dashboard');
            } finally {
                setLoading(false);
            }
        }

        fetchAndSubscribe();

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, [id, router]);

    if (loading) {
        return <TournamentDetailSkeleton />;
    }

    if (!tournament) {
        return null; // or a "Not Found" component
    }

    const startDate = tournament.startDate?.toDate ? format(tournament.startDate.toDate(), 'PPP') : 'N/A';
    const endDate = tournament.endDate?.toDate ? format(tournament.endDate.toDate(), 'PPP') : 'N/A';
    const isOrganizer = userProfile?.role === 'Organizer' && user?.uid === tournament.organizerId;
    const registrationPercentage = tournament.teams > 0 ? ((tournament.registeredTeams || 0) / tournament.teams) * 100 : 0;

    return (
        <div className="max-w-5xl mx-auto">
            <Card className="overflow-hidden">
                 <div className="relative h-64 w-full">
                    <Image
                    src={tournament.imageUrl}
                    alt={tournament.name}
                    fill
                    style={{ objectFit: 'cover' }}
                    className="bg-muted"
                    data-ai-hint={tournament['data-ai-hint']}
                    />
                </div>
                <CardHeader className="border-b">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                        <div>
                            <CardTitle className="text-4xl font-extrabold tracking-tight">{tournament.name}</CardTitle>
                            <CardDescription className="mt-2 text-lg">
                                {startDate} - {endDate}
                            </CardDescription>
                        </div>
                         {isOrganizer && (
                            <Link href={`/tournaments/${tournament.id}/registrations`}>
                                <Button className="mt-4 md:mt-0">
                                    <Shield className="mr-2 h-4 w-4" />
                                    Manage Registrations
                                </Button>
                            </Link>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="p-6 space-y-8">
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        <div className="flex flex-col items-center justify-center p-4 bg-secondary/50 rounded-lg">
                            <Trophy className="h-8 w-8 text-primary mb-2" />
                            <p className="text-sm text-muted-foreground">Sport</p>
                            <p className="text-lg font-semibold">{tournament.sport}</p>
                        </div>
                        <div className="flex flex-col items-center justify-center p-4 bg-secondary/50 rounded-lg">
                            <Users className="h-8 w-8 text-primary mb-2" />
                            <p className="text-sm text-muted-foreground">Max Teams</p>
                            <p className="text-lg font-semibold">{tournament.teams}</p>
                        </div>
                        <div className="flex flex-col items-center justify-center p-4 bg-secondary/50 rounded-lg">
                            <Calendar className="h-8 w-8 text-primary mb-2" />
                            <p className="text-sm text-muted-foreground">Starts On</p>
                            <p className="text-lg font-semibold">{startDate}</p>
                        </div>
                         <div className="flex flex-col items-center justify-center p-4 bg-secondary/50 rounded-lg">
                            <Calendar className="h-8 w-8 text-primary mb-2" />
                            <p className="text-sm text-muted-foreground">Ends On</p>
                            <p className="text-lg font-semibold">{endDate}</p>
                        </div>
                    </div>
                    
                    <div className="space-y-4">
                        <h3 className="text-xl font-semibold">Registration Status</h3>
                        <div className="space-y-2">
                             <div className="flex justify-between items-center text-md text-muted-foreground">
                                <span>Teams Approved</span>
                                <span>{tournament.registeredTeams || 0} / {tournament.teams}</span>
                            </div>
                            <Progress value={registrationPercentage} aria-label={`${registrationPercentage}% of teams registered`} />
                        </div>
                    </div>

                    <div className="space-y-4">
                         <h3 className="text-xl font-semibold">Approved Teams</h3>
                         {approvedTeams.length > 0 ? (
                             <Card>
                                 <Table>
                                     <TableHeader>
                                         <TableRow>
                                             <TableHead>Team Name</TableHead>
                                             <TableHead>Manager Name</TableHead>
                                         </TableRow>
                                     </TableHeader>
                                     <TableBody>
                                         {approvedTeams.map((team) => (
                                             <TableRow key={team.id}>
                                                 <TableCell className="font-medium">{team.teamName}</TableCell>
                                                 <TableCell>{team.managerName}</TableCell>
                                             </TableRow>
                                         ))}
                                     </TableBody>
                                 </Table>
                             </Card>
                         ) : (
                             <div className="border rounded-lg p-8 text-center text-muted-foreground">
                                 <p>No teams have been approved yet.</p>
                             </div>
                         )}
                    </div>

                </CardContent>
            </Card>
        </div>
    );
}
