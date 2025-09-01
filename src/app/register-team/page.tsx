
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getTournaments, registerTeam } from '@/lib/firestore';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tournament } from '@/lib/types';

const playerSchema = z.object({
  name: z.string().min(2, { message: "Player's name must be at least 2 characters." }),
  number: z.coerce.number().min(0, { message: "Player's number cannot be negative." }),
});

const teamRegistrationSchema = z.object({
  tournamentId: z.string().min(1, { message: 'Please select a tournament.' }),
  teamName: z.string().min(3, { message: 'Team name must be at least 3 characters.' }),
  managerName: z.string().min(2, { message: "Manager's name is required." }),
  managerEmail: z.string().email({ message: 'A valid email is required for the manager.' }),
  players: z.array(playerSchema).min(1, { message: 'At least one player is required.' }),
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


export default function TeamRegistrationPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { userProfile, loading: authLoading } = useAuth();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loadingTournaments, setLoadingTournaments] = useState(true);

  useEffect(() => {
    if (!authLoading && (!userProfile || userProfile.role !== 'Team Manager')) {
      router.push('/auth');
    }
  }, [userProfile, authLoading, router]);

  useEffect(() => {
    async function fetchTournaments() {
        try {
            const fetchedTournaments = await getTournaments();
            const openTournaments = fetchedTournaments.filter(t => t.registeredTeams < t.teams);
            setTournaments(openTournaments);
        } catch (error) {
            console.error("Failed to fetch tournaments:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not load available tournaments.',
            });
        } finally {
            setLoadingTournaments(false);
        }
    }
    fetchTournaments();
  }, [toast]);


  const form = useForm<z.infer<typeof teamRegistrationSchema>>({
    resolver: zodResolver(teamRegistrationSchema),
    defaultValues: {
      tournamentId: '',
      teamName: '',
      managerName: '',
      managerEmail: '',
      players: [{ name: '', number: 0 }],
    },
  });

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
        description: `Team ${values.teamName} has been successfully registered.`,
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

  if (authLoading || !userProfile || userProfile.role !== 'Team Manager') {
    return <TeamRegistrationSkeleton />;
  }

  return (
    <div className="container mx-auto max-w-4xl py-12">
      <Card>
        <CardHeader>
          <CardTitle>Team Registration</CardTitle>
          <CardDescription>Fill out the form to register your team for a tournament.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-4">
                 <FormField
                    control={form.control}
                    name="tournamentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Tournament</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loadingTournaments}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a tournament to join..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {loadingTournaments ? (
                                <SelectItem value="loading" disabled>Loading tournaments...</SelectItem>
                            ) : tournaments.length > 0 ? (
                                tournaments.map((tournament) => (
                                <SelectItem key={tournament.id} value={tournament.id}>
                                    {tournament.name} ({tournament.sport})
                                </SelectItem>
                                ))
                            ) : (
                                <SelectItem value="none" disabled>No open tournaments available</SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                Register Team
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
