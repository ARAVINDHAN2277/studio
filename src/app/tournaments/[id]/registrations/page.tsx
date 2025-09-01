
'use client';

import { useEffect, useState } from 'react';
import { getTournamentOnce, getPendingRegistrations, updateTeamRegistrationStatus } from '@/lib/firestore';
import { Tournament, Team } from '@/lib/types';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check, X, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";


const RegistrationPageSkeleton = () => (
    <Card>
        <CardHeader>
            <Skeleton className="h-8 w-1/2 mb-2" />
            <Skeleton className="h-4 w-3/4" />
        </CardHeader>
        <CardContent>
             <div className="space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
        </CardContent>
    </Card>
);

export default function ManageRegistrationsPage() {
    const { id: tournamentId } = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const { user, userProfile, loading: authLoading } = useAuth();
    const [tournament, setTournament] = useState<Tournament | null>(null);
    const [pendingTeams, setPendingTeams] = useState<Team[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const [updatingTeamId, setUpdatingTeamId] = useState<string | null>(null);

    useEffect(() => {
        if (typeof tournamentId !== 'string') {
            router.push('/dashboard');
            return;
        }

        if (!authLoading && user) {
            async function fetchData() {
                try {
                    const fetchedTournament = await getTournamentOnce(tournamentId);
                    if (!fetchedTournament || fetchedTournament.organizerId !== user.uid) {
                        toast({ variant: 'destructive', title: 'Unauthorized', description: "You don't have access to this page." });
                        router.push('/dashboard');
                        return;
                    }
                    setTournament(fetchedTournament);
                    
                    const unsubscribe = getPendingRegistrations(tournamentId, (teams) => {
                        setPendingTeams(teams);
                        setLoadingData(false);
                    });

                    return () => unsubscribe();
                } catch (error) {
                    console.error("Failed to fetch data:", error);
                    toast({ variant: 'destructive', title: 'Error', description: "Could not load registration data."});
                    router.push('/dashboard');
                }
            }
            fetchData();
        } else if (!authLoading && !user) {
            toast({ variant: 'destructive', title: 'Unauthorized', description: "You must be logged in to view this page." });
            router.push('/auth');
        }
    }, [tournamentId, authLoading, user, router, toast]);

    const handleUpdateStatus = async (teamId: string, status: 'approved' | 'rejected') => {
        setUpdatingTeamId(teamId);
        try {
            await updateTeamRegistrationStatus(teamId, tournamentId as string, status);
            toast({
                title: 'Success',
                description: `Team registration has been ${status}.`,
            });
        } catch (error: any) {
             toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: error.message,
            });
        } finally {
            setUpdatingTeamId(null);
        }
    }


    if (authLoading || loadingData) {
        return <RegistrationPageSkeleton />;
    }

    if (!tournament) {
        // This case should be handled by the redirect, but as a fallback
        return <div>Tournament not found.</div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage Registrations for "{tournament.name}"</CardTitle>
                <CardDescription>Review and approve or reject team registration requests.</CardDescription>
            </CardHeader>
            <CardContent>
                {pendingTeams.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Team Name</TableHead>
                            <TableHead>Manager</TableHead>
                            <TableHead>Player Count</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pendingTeams.map((team) => (
                            <TableRow key={team.id}>
                                <TableCell className="font-medium">{team.teamName}</TableCell>
                                <TableCell>{team.managerName}</TableCell>
                                <TableCell>{team.players.length}</TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button 
                                        size="icon" 
                                        variant="outline" 
                                        className="text-green-500 hover:text-green-500 hover:bg-green-500/10"
                                        onClick={() => handleUpdateStatus(team.id, 'approved')}
                                        disabled={!!updatingTeamId}
                                    >
                                        {updatingTeamId === team.id ? <Loader2 className="animate-spin" /> : <Check className="h-4 w-4" />}
                                    </Button>
                                    <Button 
                                        size="icon" 
                                        variant="outline" 
                                        className="text-red-500 hover:text-red-500 hover:bg-red-500/10"
                                        onClick={() => handleUpdateStatus(team.id, 'rejected')}
                                        disabled={!!updatingTeamId}
                                    >
                                       {updatingTeamId === team.id ? <Loader2 className="animate-spin" /> : <X className="h-4 w-4" />}
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                 ) : (
                    <div className="text-center py-12 text-muted-foreground">
                        <p>No pending registrations at the moment.</p>
                    </div>
                )}
            </CardContent>
             <CardFooter>
                 <Link href={`/tournaments/${tournament.id}`}>
                    <Button variant="outline">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Tournament Details
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    );
}
