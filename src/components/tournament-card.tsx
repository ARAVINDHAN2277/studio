import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Shield, Users } from 'lucide-react';
import type { Tournament } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TournamentCardProps {
  tournament: Tournament & { 'data-ai-hint'?: string };
}

export default function TournamentCard({ tournament }: TournamentCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-transform transform hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-48 w-full">
        <Image
          src={tournament.imageUrl}
          alt={tournament.name}
          layout="fill"
          objectFit="cover"
          className="bg-muted"
          data-ai-hint={tournament['data-ai-hint']}
        />
        <Badge
          className={cn(
            'absolute top-2 right-2',
            'bg-gradient-to-r from-primary to-accent text-primary-foreground'
          )}
        >
          {tournament.sport}
        </Badge>
      </div>
      <CardHeader>
        <CardTitle>{tournament.name}</CardTitle>
        <CardDescription className="flex items-center pt-1">
          <Calendar className="mr-2 h-4 w-4" />
          {tournament.date}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex items-center text-sm text-muted-foreground">
          <Users className="mr-2 h-4 w-4" />
          <span>{tournament.teams} teams registered</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full">
          <Shield className="mr-2 h-4 w-4" /> Manage
        </Button>
      </CardFooter>
    </Card>
  );
}
