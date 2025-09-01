# **App Name**: TourneyGrid

## Core Features:

- Homepage: Display app name, tagline, 'Create Tournament' and 'Join Tournament' buttons.
- Tournament Dashboard: View tournaments in a card/grid layout. Provide options to create and manage tournaments.
- Team Registration: Form to register teams and add players.
- Match Schedule: Display matches in list or calendar format, fetched from Firestore (matches collection).
- Leaderboard: Display team standings, points, and stats. Data is stored in leaderboards/{tournamentId} documents.
- Live Scores: Dynamically update match scores from Firestore (liveScores collection).
- Authentication: Login/Register with role selection: Organizer, Team Manager, Player, Referee, Spectator. Store user info in users/{uid} document.

## Style Guidelines:

- Primary color: Deep Indigo (#663399) to convey a sense of structure and authority. 
- Background color: Light Lavender (#F0F0FF) to offer a clean, non-distracting backdrop.
- Accent color: Electric Violet (#8F00FF) to draw attention to important UI elements like the create/join tournament buttons.
- Font: 'Inter', sans-serif. Suitable for UI, body text, and headlines.
- Use FontAwesome icons for a consistent and scalable visual language.
- Responsive grid layout using Tailwind CSS to adapt to different screen sizes.
- Subtle transition animations on route changes and data updates.