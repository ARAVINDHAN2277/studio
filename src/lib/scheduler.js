
'use client';

// Helper function to add toRadians to Math, if it doesn't exist.
if (typeof Math.toRadians === 'undefined') {
    Math.toRadians = function(degrees) {
      return degrees * Math.PI / 180;
    };
}

class Location {
  constructor(latitude, longitude, name) {
    this.latitude = latitude;
    this.longitude = longitude;
    this.name = name;
  }

  getLatitude() { return this.latitude; }
  getLongitude() { return this.longitude; }
  getName() { return this.name; }

  // Calculate distance between two locations using Haversine formula (in kilometers)
  distanceTo(other) {
    const EARTH_RADIUS_KM = 6371;
    
    const lat1Rad = Math.toRadians(this.latitude);
    const lat2Rad = Math.toRadians(other.latitude);
    const lon1Rad = Math.toRadians(this.longitude);
    const lon2Rad = Math.toRadians(other.longitude);
    
    const dLat = lat2Rad - lat1Rad;
    const dLon = lon2Rad - lon1Rad;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1Rad) * Math.cos(lat2Rad) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    
    return EARTH_RADIUS_KM * c;
  }
}

class Match {
  constructor(homeTeam, awayTeam, round, homeTeamName, awayTeamName, 
              venue, matchDate, travelDistance) {
    this.homeTeam = homeTeam;
    this.awayTeam = awayTeam;
    this.round = round;
    this.homeTeamName = homeTeamName;
    this.awayTeamName = awayTeamName;
    this.venue = venue;
    this.matchDate = matchDate;
    this.travelDistance = travelDistance;  // Travel distance for away team
  }
  
  toString() {
    const formatter = new Intl.DateTimeFormat('en-US', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
    return `Round ${this.round} (${formatter.format(this.matchDate)}): ${this.homeTeamName} vs ${this.awayTeamName} at ${this.venue} (Travel distance: ${this.travelDistance.toFixed(2)} km)`;
  }
  
  getHomeTeam() { return this.homeTeam; }
  getAwayTeam() { return this.awayTeam; }
  getRound() { return this.round; }
  getHomeTeamName() { return this.homeTeamName; }
  getAwayTeamName() { return this.awayTeamName; }
  getVenue() { return this.venue; }
  getMatchDate() { return this.matchDate; }
  getTravelDistance() { return this.travelDistance; }
}

class RoundRobinScheduler {
  constructor(teamNames, includeReverseFixtures, venues, teamLocations, startDate, daysPerRound) {
    this.numTeams = teamNames.length;
    this.includeReverseFixtures = includeReverseFixtures;
    this.teamNames = new Map();
    this.venues = venues;
    this.teamLocations = teamLocations;
    this.startDate = startDate;
    this.daysPerRound = daysPerRound;
    
    for (let i = 0; i < teamNames.length; i++) {
      this.teamNames.set(i + 1, teamNames[i]);
    }
  }
  
  getTeamName(teamNumber) {
    return this.teamNames.has(teamNumber) ? this.teamNames.get(teamNumber) : `Team ${teamNumber}`;
  }
  
  getVenue(teamNumber) {
    return this.venues.has(teamNumber) ? this.venues.get(teamNumber) : `${this.getTeamName(teamNumber)} Home Ground`;
  }
  
  getTeamLocation(teamNumber) {
    return this.teamLocations.has(teamNumber) ? 
      this.teamLocations.get(teamNumber) : 
      new Location(0, 0, `${this.getTeamName(teamNumber)} Location`);
  }
  
  calculateTravelDistance(homeTeam, awayTeam) {
    const homeLocation = this.getTeamLocation(homeTeam);
    const awayLocation = this.getTeamLocation(awayTeam);
    return awayLocation.distanceTo(homeLocation);
  }
  
  getDateForRound(round) {
    const result = new Date(this.startDate);
    result.setDate(result.getDate() + (round - 1) * this.daysPerRound);
    return result;
  }
  
  // Method to generate optimal schedule using simulated annealing
  generateOptimizedSchedule(iterations, initialTemperature) {
    let currentSchedule = this.generateInitialSchedule();
    let currentCost = this.calculateTotalDistance(currentSchedule);
    
    let bestSchedule = [...currentSchedule];
    let bestCost = currentCost;
    
    let temperature = initialTemperature;
    
    for (let i = 0; i < iterations; i++) {
      // Create a neighbor solution by swapping two matches within the same round
      let newSchedule = [...currentSchedule];
      this.performRandomSwap(newSchedule);
      
      let newCost = this.calculateTotalDistance(newSchedule);
      
      // Decide whether to accept the new solution
      if (this.acceptNewSolution(currentCost, newCost, temperature)) {
        currentSchedule = newSchedule;
        currentCost = newCost;
        
        if (newCost < bestCost) {
          bestSchedule = [...newSchedule];
          bestCost = newCost;
        }
      }
      
      // Cool down the temperature
      temperature *= 0.99;
    }
    
    console.log(`Optimization complete. Initial total distance: ${this.calculateTotalDistance(this.generateInitialSchedule())} km`);
    console.log(`Optimized total distance: ${bestCost} km`);
    
    return bestSchedule;
  }
  
  acceptNewSolution(currentCost, newCost, temperature) {
    if (newCost < currentCost) {
      return true;
    }
    
    const acceptanceProbability = Math.exp((currentCost - newCost) / temperature);
    return Math.random() < acceptanceProbability;
  }
  
  performRandomSwap(schedule) {
    // Group matches by round
    const roundToMatches = new Map();
    for (const match of schedule) {
      if (!roundToMatches.has(match.getRound())) {
        roundToMatches.set(match.getRound(), []);
      }
      roundToMatches.get(match.getRound()).push(match);
    }
    
    // Select a random round
    const rounds = Array.from(roundToMatches.keys());
    const randomRound = rounds[Math.floor(Math.random() * rounds.length)];
    const matchesInRound = roundToMatches.get(randomRound);
    
    if (matchesInRound.length < 2) {
      return; // Cannot swap if there's only one match in the round
    }
    
    // Select two random matches to swap
    const index1 = Math.floor(Math.random() * matchesInRound.length);
    let index2;
    do {
      index2 = Math.floor(Math.random() * matchesInRound.length);
    } while (index1 === index2);
    
    // Find the indices in the original schedule
    const scheduleIndex1 = schedule.indexOf(matchesInRound[index1]);
    const scheduleIndex2 = schedule.indexOf(matchesInRound[index2]);
    
    // Swap home and away teams
    const match1 = schedule[scheduleIndex1];
    const match2 = schedule[scheduleIndex2];
    
    // Create new matches with swapped teams but keeping original venues
    const newMatch1 = new Match(
      match2.getHomeTeam(),
      match1.getAwayTeam(),
      match1.getRound(),
      this.getTeamName(match2.getHomeTeam()),
      this.getTeamName(match1.getAwayTeam()),
      this.getVenue(match2.getHomeTeam()),
      match1.getMatchDate(),
      this.calculateTravelDistance(match2.getHomeTeam(), match1.getAwayTeam())
    );
    
    const newMatch2 = new Match(
      match1.getHomeTeam(),
      match2.getAwayTeam(),
      match2.getRound(),
      this.getTeamName(match1.getHomeTeam()),
      this.getTeamName(match2.getAwayTeam()),
      this.getVenue(match1.getHomeTeam()),
      match2.getMatchDate(),
      this.calculateTravelDistance(match1.getHomeTeam(), match2.getAwayTeam())
    );
    
    schedule[scheduleIndex1] = newMatch1;
    schedule[scheduleIndex2] = newMatch2;
  }
  
  calculateTotalDistance(schedule) {
    return schedule.reduce((sum, match) => sum + match.getTravelDistance(), 0);
  }
  
  // Generate initial schedule (used as starting point for optimization)
  generateInitialSchedule() {
    const schedule = [];
    let teams = Array.from({ length: this.numTeams }, (_, i) => i + 1);
    
    if (this.numTeams % 2 !== 0) {
      teams.push(0); // Add a bye
    }
    const totalTeams = teams.length;

    const numRounds = totalTeams - 1;
    for (let round = 0; round < numRounds; round++) {
      const roundDate = this.getDateForRound(round + 1);
      for (let i = 0; i < totalTeams / 2; i++) {
        const team1 = teams[i];
        const team2 = teams[totalTeams - 1 - i];
        
        if (team1 !== 0 && team2 !== 0) {
          if (round % 2 === 0) { // Alternate home/away based on round for fairness
            const distance = this.calculateTravelDistance(team1, team2);
            schedule.push(new Match(
              team1, 
              team2, 
              round + 1, 
              this.getTeamName(team1), 
              this.getTeamName(team2), 
              this.getVenue(team1), 
              roundDate, 
              distance
            ));
          } else {
            const distance = this.calculateTravelDistance(team2, team1);
            schedule.push(new Match(
              team2, 
              team1, 
              round + 1, 
              this.getTeamName(team2), 
              this.getTeamName(team1), 
              this.getVenue(team2), 
              roundDate, 
              distance
            ));
          }
        }
      }

      // Rotate teams array for next round, keeping team at index 0 fixed.
      const firstTeam = teams.shift();
      const lastTeam = teams.pop();
      teams.unshift(lastTeam);
      teams.unshift(firstTeam);
    }
  
    if (this.includeReverseFixtures) {
      const originalSize = schedule.length;
      for (let i = 0; i < originalSize; i++) {
        const match = schedule[i];
        const reverseFixtureDate = this.getDateForRound(match.getRound() + numRounds);
        const distance = this.calculateTravelDistance(match.getAwayTeam(), match.getHomeTeam());
        schedule.push(new Match(
          match.getAwayTeam(),
          match.getHomeTeam(),
          match.getRound() + numRounds,
          match.getAwayTeamName(),
          match.getHomeTeamName(),
          this.getVenue(match.getAwayTeam()),
          reverseFixtureDate,
          distance
        ));
      }
    }
    
    return schedule;
  }
  
  rotateArray(teams) {
    const lastTeam = teams[teams.length - 1];
    for (let i = teams.length - 1; i > 1; i--) {
      teams[i] = teams[i - 1];
    }
    teams[1] = lastTeam;
  }
  
  printSchedule(schedule) {
    const roundMap = new Map();
    for (const match of schedule) {
      if (!roundMap.has(match.getRound())) {
        roundMap.set(match.getRound(), []);
      }
      roundMap.get(match.getRound()).push(match);
    }
    
    const formatter = new Intl.DateTimeFormat('en-US', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
    
    // Sort the rounds
    const sortedRounds = Array.from(roundMap.keys()).sort((a, b) => a - b);
    let scheduleText = '';

    for (const round of sortedRounds) {
      const roundMatches = roundMap.get(round);
      if (roundMatches.length > 0) {
        const roundDate = roundMatches[0].getMatchDate();
        scheduleText += `\nRound ${round} (${formatter.format(roundDate)}):\n`;
        for (const match of roundMatches) {
          scheduleText += `  ${match.getHomeTeamName()} vs ${match.getAwayTeamName()} at ${match.getVenue()} (Travel: ${match.getTravelDistance().toFixed(2)} km)\n`;
        }
      }
    }
    
    scheduleText += "\nSchedule Statistics:\n";
    scheduleText += `Total teams: ${this.numTeams}\n`;
    scheduleText += `Total rounds: ${roundMap.size}\n`;
    scheduleText += `Total matches: ${schedule.length}\n`;
    scheduleText += `Start date: ${formatter.format(this.startDate)}\n`;
    
    // Find the end date
    let endDate = this.startDate;
    for (const match of schedule) {
      if (match.getMatchDate() > endDate) {
        endDate = match.getMatchDate();
      }
    }
    scheduleText += `End date: ${formatter.format(endDate)}\n`;
    scheduleText += `Total travel distance: ${this.calculateTotalDistance(schedule).toFixed(2)} km\n`;

    return scheduleText;
  }
  
}

// Example usage
export function runScheduler(teamNames, startDate) {
  // Hardcoded venues and locations for now. In a real app, this would come from user input or a database.
  const venues = new Map();
  teamNames.forEach((_, i) => {
    venues.set(i + 1, `Venue ${i + 1}`);
  });

  // Example locations (major Indian cities)
  const locations = [
      new Location(12.9716, 77.5946, "Venue 1"), // Bangalore
      new Location(13.0827, 80.2707, "Venue 2"), // Chennai
      new Location(17.3850, 78.4867, "Venue 3"), // Hyderabad
      new Location(28.7041, 77.1025, "Venue 4"), // Delhi
      new Location(19.0760, 72.8777, "Venue 5"), // Mumbai
      new Location(22.5726, 88.3639, "Venue 6"), // Kolkata
      new Location(18.5204, 73.8567, "Venue 7"), // Pune
      new Location(26.9124, 75.7873, "Venue 8"), // Jaipur
      new Location(30.7333, 76.7794, "Venue 9"), // Chandigarh
      new Location(25.3176, 82.9739, "Venue 10") // Varanasi
  ];
  
  const teamLocations = new Map();
  teamNames.forEach((_, i) => {
    // Cycle through the locations array
    teamLocations.set(i + 1, locations[i % locations.length]);
  });
  
  const scheduler = new RoundRobinScheduler(
    teamNames, true, venues, teamLocations, startDate, 7);
    
  const schedule = scheduler.generateOptimizedSchedule(10000, 1000.0);
  const scheduleText = scheduler.printSchedule(schedule);
  return scheduleText
}
