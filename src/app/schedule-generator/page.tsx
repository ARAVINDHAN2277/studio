
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { runScheduler } from '@/lib/scheduler';

const scheduleGeneratorSchema = z.object({
  teamNames: z.string().min(1, { message: 'Please enter at least one team name.' })
    .refine(value => value.split('\n').filter(name => name.trim() !== '').length >= 2, {
        message: "You must enter at least two teams."
    }),
  startDate: z.date({ required_error: 'A start date is required.' }),
});

const ScheduleGeneratorSkeleton = () => (
    <div className="max-w-4xl mx-auto">
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
                <div className="space-y-8">
                    <div className="space-y-4">
                        <div className="space-y-2">
                           <Skeleton className="h-4 w-24" />
                           <Skeleton className="h-24 w-full" />
                        </div>
                        <div className="space-y-2">
                           <Skeleton className="h-4 w-24" />
                           <Skeleton className="h-10 w-full" />
                        </div>
                    </div>
                     <Skeleton className="h-11 w-full" />
                </div>
            </CardContent>
        </Card>
    </div>
);

export default function ScheduleGeneratorPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedSchedule, setGeneratedSchedule] = useState('');
  const { userProfile, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && userProfile?.role !== 'Organizer') {
      router.push('/dashboard');
    }
  }, [userProfile, authLoading, router]);

  const form = useForm<z.infer<typeof scheduleGeneratorSchema>>({
    resolver: zodResolver(scheduleGeneratorSchema),
    defaultValues: {
      teamNames: '',
    },
  });

  async function onSubmit(values: z.infer<typeof scheduleGeneratorSchema>) {
    setIsSubmitting(true);
    setGeneratedSchedule('');
    try {
        const teams = values.teamNames.split('\n').map(name => name.trim()).filter(name => name);
        // The scheduler function from the user-provided code might perform intensive calculations.
        // For a real app, this should be moved to a web worker or a serverless function
        // to avoid blocking the main thread.
        const scheduleText = runScheduler(teams, values.startDate);
        setGeneratedSchedule(scheduleText);
        toast({
            title: 'Schedule Generated!',
            description: `The tournament schedule has been successfully created.`,
        });
    } catch (error) {
      console.error('Failed to generate schedule:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'There was an error generating the schedule. Please try again.',
      });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (authLoading || userProfile?.role !== 'Organizer') {
    return <ScheduleGeneratorSkeleton />;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Generate Tournament Schedule</CardTitle>
          <CardDescription>Use the tool below to automatically generate a round-robin schedule.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="teamNames"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Team Names</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter each team name on a new line..."
                          className="min-h-[150px]"
                          {...field}
                        />
                      </FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tournament Start Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Schedule
              </Button>
            </form>
          </Form>

            {generatedSchedule && (
                <div className="mt-8">
                    <h3 className="text-2xl font-bold mb-4">Generated Schedule</h3>
                    <Card className="bg-muted/50">
                        <CardContent className="p-6">
                            <pre className="whitespace-pre-wrap text-sm font-mono">{generatedSchedule}</pre>
                        </CardContent>
                    </Card>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
