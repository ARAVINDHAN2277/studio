
'use client';

import { useEffect, useState, useMemo } from 'react';
import { getTournament, getApprovedTeams, updateTournamentSchedule } from '@/lib/firestore';
import { Tournament, Team } from '@/lib/types';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, Users, Shield, Trophy, Loader2, ListOrdered } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { runScheduler } from '@/lib/scheduler';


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
    const { toast } = useToast();
    const { user, userProfile } = useAuth();
    const [tournament, setTournament] = useState<Tournament | null>(null);
    const [approvedTeams, setApprovedTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);
    const [venues, setVenues] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isApproving, setIsApproving] = useState(false);

    useEffect(() => {
        const tournamentId = typeof id === 'string' ? id : '';
        if (!tournamentId) {
            router.push('/dashboard');
            return;
        }

        const unsubTournament = getTournament(tournamentId, (fetchedTournament) => {
             if (!fetchedTournament) {
                toast({ variant: "destructive", title: "Tournament not found."});
                router.push('/dashboard');
                return;
            }
            setTournament(fetchedTournament);
            setLoading(false);
        });
        
        const unsubTeams = getApprovedTeams(tournamentId, (teams) => {
            setApprovedTeams(teams);
        });

        return () => {
            unsubTournament();
            unsubTeams();
        };
    }, [id, router, toast]);

    const sortedApprovedTeams = useMemo(() => {
        return [...approvedTeams].sort((a, b) => a.teamName.localeCompare(b.teamName));
    }, [approvedTeams]);

    const handleGenerateSchedule = async () => {
        if (!tournament || approvedTeams.length === 0) return;
        
        const venueList = venues.split('\n').map(v => v.trim()).filter(v => v);
        if (venueList.length === 0) {
            toast({ variant: 'destructive', title: 'Please provide at least one venue.' });
            return;
        }

        setIsGenerating(true);
        try {
            const teamNames = approvedTeams.map(t => t.teamName);
            const scheduleText = runScheduler(teamNames, tournament.startDate.toDate(), venueList);
            
            await updateTournamentSchedule(tournament.id, scheduleText, 'pending');
            
            toast({ title: 'Schedule Generated', description: 'Review the schedule and approve it.' });

        } catch (error) {
            console.error("Error generating schedule", error);
            toast({ variant: 'destructive', title: 'Failed to generate schedule.' });
        } finally {
            setIsGenerating(false);
        }
    }

    const handleApproveSchedule = async () => {
        if (!tournament) return;
        setIsApproving(true);
        try {
            await updateTournamentSchedule(tournament.id, tournament.schedule!, 'approved');
             toast({ title: 'Schedule Approved!', description: 'The schedule is now visible to all users.' });
        } catch (error) {
            console.error("Error approving schedule", error);
            toast({ variant: 'destructive', title: 'Failed to approve schedule.' });
        } finally {
            setIsApproving(false);
        }
    }

    if (loading) {
        return <TournamentDetailSkeleton />;
    }

    if (!tournament) {
        return null; // or a "Not Found" component
    }

    const startDate = tournament.startDate?.toDate ? format(tournament.startDate.toDate(), 'PPP') : 'N/A';
    const endDate = tournament.endDate?.toDate ? format(tournament.endDate.toDate(), 'PPP') : 'N/A';
    const isOrganizer = userProfile?.role === 'Organizer' && user?.uid === tournament.organizerId;
    const registrationPercentage = tournament.teams > 0 ? ((approvedTeams.length || 0) / tournament.teams) * 100 : 0;
    const areAllTeamsApproved = approvedTeams.length === tournament.teams;
    
    const canShowScheduleGenerator = isOrganizer && areAllTeamsApproved && !tournament.schedule;
    const canShowPendingSchedule = isOrganizer && tournament.schedule && tournament.scheduleStatus === 'pending';
    const canShowApprovedSchedule = tournament.schedule && tournament.scheduleStatus === 'approved';

    return (
        <div className="max-w-5xl mx-auto space-y-8">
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
                                <span>{approvedTeams.length} / {tournament.teams}</span>
                            </div>
                            <Progress value={registrationPercentage} aria-label={`${registrationPercentage}% of teams registered`} />
                        </div>
                    </div>

                    <div className="space-y-4">
                         <h3 className="text-xl font-semibold">Approved Teams</h3>
                         {sortedApprovedTeams.length > 0 ? (
                             <Card>
                                 <Table>
                                     <TableHeader>
                                         <TableRow>
                                             <TableHead>Team Name</TableHead>
                                             <TableHead>Manager Name</TableHead>
                                         </TableRow>
                                     </TableHeader>
                                     <TableBody>
                                         {sortedApprovedTeams.map((team) => (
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
                     
                    {canShowApprovedSchedule && !isOrganizer && (
                        <div className="space-y-4">
                             <h3 className="text-xl font-semibold">Schedule</h3>
                             <Link href={`/schedule?tournamentId=${tournament.id}`}>
                                <Button variant="outline" className="w-full">
                                    <ListOrdered className="mr-2 h-4 w-4" />
                                    View Official Schedule
                                </Button>
                             </Link>
                        </div>
                    )}
                </CardContent>
            </Card>

            {canShowScheduleGenerator && (
                <Card>
                    <CardHeader>
                        <CardTitle>Generate Schedule</CardTitle>
                        <CardDescription>All teams have been approved. Provide a list of available venues (one per line) to generate the tournament schedule. The algorithm will create a round-robin schedule and attempt to minimize travel distance for away teams.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label htmlFor="venues" className="block text-sm font-medium text-foreground mb-2">Available Venues</label>
                            <Textarea
                                id="venues"
                                placeholder="e.g.,&#10;Main Stadium&#10;Community Field&#10;North Park Arena"
                                className="min-h-[100px]"
                                value={venues}
                                onChange={(e) => setVenues(e.target.value)}
                            />
                        </div>
                         <Button onClick={handleGenerateSchedule} disabled={isGenerating}>
                            {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Generate Schedule
                        </Button>
                    </CardContent>
                </Card>
            )}

            {canShowPendingSchedule && (
                 <Card>
                    <CardHeader>
                        <CardTitle>Generated Schedule (Pending Approval)</CardTitle>
                        <CardDescription>Review the generated schedule. Once approved, it will be visible to everyone.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Card className="bg-muted/50 max-h-[500px] overflow-y-auto">
                            <CardContent className="p-6">
                                <pre className="whitespace-pre-wrap text-sm font-mono">{tournament.schedule}</pre>
                            </CardContent>
                        </Card>
                        <Button onClick={handleApproveSchedule} disabled={isApproving}>
                             {isApproving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Approve Schedule
                        </Button>
                    </CardContent>
                </Card>
            )}
            
            {canShowApprovedSchedule && isOrganizer && (
                <Card>
                    <CardHeader>
                        <CardTitle>Official Tournament Schedule</CardTitle>
                        <CardDescription>The official schedule for all matches.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Card className="bg-muted/50 max-h-[500px] overflow-y-auto">
                            <CardContent className="p-6">
                                <pre className="whitespace-pre-wrap text-sm font-mono">{tournament.schedule}</pre>
                            </CardContent>
                        </Card>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
