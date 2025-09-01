
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { PlusCircle, Trash2, Loader2, ArrowLeft, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getTournamentOnce, registerTeam, getRegisteredTeamForUser } from '@/lib/firestore';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { Tournament, Team, RegistrationStatus } from '@/lib/types';
import Link from 'next/link';

const playerSchema = z.object({
  name: z.string().min(2, { message: "Player's name must be at least 2 characters." }),
  number: z.coerce.number().min(0, { message: "Player's number cannot be negative." }),
});

const teamRegistrationSchema = z.object({
  tournamentId: z.string().min(1, { message: 'A tournament ID is required.' }),
  managerId: z.string().min(1, { message: 'A manager ID is required.' }),
  teamName: z.string().min(3, { message: 'Team name must be at least 3 characters.' }),
  managerName: z.string().min(2, { message: "Manager's name is required." }),
  managerEmail: z.string().email({ message: 'A valid email is required for the manager.' }),
  players: z.array(playerSchema).min(1, { message: 'At least one player is required.' }),
  status: z.custom<RegistrationStatus>()
});

const TeamRegistrationSkeleton = () => (
    <div className="container mx-auto max-w-4xl py-12">
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
                <div className="space-y-8">
                     <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </div>
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-9 w-32" />
                    </div>
                     <Skeleton className="h-11 w-full" />
                </div>
            </CardContent>
        </Card>
    </div>
);

function TeamRegistrationFormComponent() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, userProfile, loading: authLoading } = useAuth();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loadingTournament, setLoadingTournament] = useState(true);
  const [registeredTeam, setRegisteredTeam] = useState<Team | null>(null);

  const tournamentId = searchParams.get('tournamentId');

  useEffect(() => {
    if (!authLoading) {
      if (!user || !userProfile || userProfile.role !== 'Team Manager') {
        toast({
            variant: 'destructive',
            title: 'Unauthorized',
            description: 'You must be logged in as a Team Manager to register a team.',
        });
        router.push('/auth');
      }
    }
  }, [user, userProfile, authLoading, router, toast]);

  useEffect(() => {
    if (!tournamentId) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'No tournament selected. Please go back to the dashboard and choose a tournament.',
        });
        setLoadingTournament(false);
        return;
    }
    
    if (!user) return; // Wait for user to be available

    async function fetchTournamentData() {
        setLoadingTournament(true);
        try {
            const fetchedTournament = await getTournamentOnce(tournamentId!);
            if (!fetchedTournament) {
                throw new Error('Tournament not found.');
            }
            
            // This can be fetched in parallel after we confirm the tournament exists
            const unsub = getRegisteredTeamForUser(tournamentId, user!.uid, (team) => {
                 setRegisteredTeam(team);
                 // Check if tournament is full only if user is not already registered
                 if (fetchedTournament.registeredTeams >= fetchedTournament.teams && !team) {
                    toast({
                        variant: 'destructive',
                        title: 'Registration Closed',
                        description: 'This tournament is already full.',
                    });
                    router.push('/dashboard');
                 }
            });
            
            setTournament(fetchedTournament);
            return () => unsub(); // Return cleanup function

        } catch (error: any) {
            console.error("Failed to fetch tournament data:", error);
            toast({
                variant: 'destructive',
                title: 'Error Loading Tournament',
                description: error.message || 'Could not load the selected tournament.',
            });
            router.push('/dashboard');
        } finally {
            setLoadingTournament(false);
        }
    }
    
    const cleanupPromise = fetchTournamentData();
    
    return () => {
        cleanupPromise.then(cleanup => cleanup && cleanup());
    }

  }, [tournamentId, user, toast, router]);


  const form = useForm<z.infer<typeof teamRegistrationSchema>>({
    resolver: zodResolver(teamRegistrationSchema),
    defaultValues: {
      tournamentId: tournamentId || '',
      managerId: '',
      teamName: '',
      managerName: userProfile?.displayName || '',
      managerEmail: userProfile?.email || '',
      players: [{ name: '', number: 0 }],
      status: 'pending',
    },
  });

  useEffect(() => {
    if (tournamentId) form.setValue('tournamentId', tournamentId);
    if (user) form.setValue('managerId', user.uid);
  }, [tournamentId, user, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'players',
  });

  async function onSubmit(values: z.infer<typeof teamRegistrationSchema>) {
    setIsSubmitting(true);
    try {
      await registerTeam(values);
      toast({
        title: 'Registration Submitted!',
        description: `Your request to register team ${values.teamName} for ${tournament?.name} has been sent for approval.`,
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error.message || 'There was an error registering your team. Please try again.',
      });
      setIsSubmitting(false);
    }
  }

  if (authLoading || loadingTournament) {
    return <TeamRegistrationSkeleton />;
  }
  
  if (!tournament) {
      return (
          <div className="container mx-auto max-w-4xl py-12">
            <Card>
                <CardHeader>
                    <CardTitle>Error</CardTitle>
                    <CardDescription>Could not load tournament details.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>The tournament you are trying to register for could not be found. Please return to the dashboard.</p>
                </CardContent>
                <CardFooter>
                     <Link href="/dashboard">
                        <Button variant="outline">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Dashboard
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
          </div>
      )
  }

  if (registeredTeam) {
    const statusMessages = {
        pending: {
            icon: <Clock className="h-16 w-16 text-yellow-500 mx-auto" />,
            title: "Registration Pending Approval",
            description: `Your application for team "${registeredTeam.teamName}" is awaiting organizer approval.`,
        },
        approved: {
            icon: <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />,
            title: "Registration Approved!",
            description: `Your team, "${registeredTeam.teamName}", is confirmed for the tournament.`,
        },
        rejected: {
            icon: <CheckCircle className="h-16 w-16 text-red-500 mx-auto" />,
            title: "Registration Rejected",
            description: `Unfortunately, your application for team "${registeredTeam.teamName}" was not approved.`,
        }
    };
    const currentStatus = registeredTeam.status || 'pending';
    const {icon, title, description} = statusMessages[currentStatus];

    return (
        <div className="container mx-auto max-w-4xl py-12">
            <Card>
                <CardHeader>
                    <CardTitle>Registration Status for "{tournament.name}"</CardTitle>
                    <CardDescription>Here is the current status of your registration.</CardDescription>
                </CardHeader>
                <CardContent className="text-center space-y-4 py-12">
                    {icon}
                    <p className="text-xl font-semibold">{title}</p>
                    <p className="text-muted-foreground">{description}</p>
                </CardContent>
                <CardFooter>
                     <Link href="/dashboard">
                        <Button variant="outline">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Dashboard
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
          </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl py-12">
      <Card>
        <CardHeader>
          <CardTitle>Team Registration for "{tournament.name}"</CardTitle>
          <CardDescription>Fill out the form to register your team. You are registering for the <span className="font-semibold">{tournament.sport}</span> tournament.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="teamName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Team Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., The All-Stars" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="managerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Manager Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="managerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Manager Email</FormLabel>
                        <FormControl>
                          <Input placeholder="manager@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <FormLabel>Players</FormLabel>
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-end gap-4">
                    <FormField
                      control={form.control}
                      name={`players.${index}.name`}
                      render={({ field }) => (
                        <FormItem className="flex-grow">
                          <FormLabel className={index !== 0 ? 'sr-only' : ''}>Player Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Jane Smith" {...field} />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`players.${index}.number`}
                      render={({ field }) => (
                        <FormItem>
                           <FormLabel className={index !== 0 ? 'sr-only' : ''}>Number</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="10" {...field} className="w-24" />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '', number: 0 })}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Player
                </Button>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit for Approval
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function TeamRegistrationPage() {
    return (
        <Suspense fallback={<TeamRegistrationSkeleton />}>
            <TeamRegistrationFormComponent />
        </Suspense>
    )
}
