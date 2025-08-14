import { parse, isToday, isTomorrow, addDays, format } from 'date-fns';

export interface ParsedTask {
  title: string;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  dueDate: Date | null;
  project: string | null;
}

export function parseTaskInput(input: string): ParsedTask {
  let title = input.trim();
  let priority: 'low' | 'medium' | 'high' = 'medium';
  let tags: string[] = [];
  let dueDate: Date | null = null;
  let project: string | null = null;

  // Extract priority indicators (!high, !med, !low)
  const priorityMatch = title.match(/\s*!(high|med|medium|low)\s*/i);
  if (priorityMatch) {
    const priorityText = priorityMatch[1].toLowerCase();
    if (priorityText === 'high') priority = 'high';
    else if (priorityText === 'med' || priorityText === 'medium') priority = 'medium';
    else if (priorityText === 'low') priority = 'low';
    title = title.replace(priorityMatch[0], ' ').trim();
  }

  // Extract tags (#tag)
  const tagMatches = title.match(/#(\w+)/g);
  if (tagMatches) {
    tags = tagMatches.map(tag => tag.substring(1));
    tagMatches.forEach(tag => {
      title = title.replace(tag, '').trim();
    });
  }

  // Extract project (@project)
  const projectMatch = title.match(/@(\w+)/);
  if (projectMatch) {
    project = projectMatch[1];
    title = title.replace(projectMatch[0], '').trim();
  }

  // Parse due dates
  dueDate = parseDueDate(title);
  if (dueDate) {
    // Remove the parsed date from title
    title = removeDateFromTitle(title);
  }

  return {
    title: title.trim(),
    priority,
    tags,
    dueDate,
    project,
  };
}

function parseDueDate(text: string): Date | null {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Common date patterns
  const patterns = [
    // Today/tomorrow
    { regex: /\btoday\b/i, date: () => today },
    { regex: /\btomorrow\b/i, date: () => addDays(today, 1) },
    
    // Relative days
    { regex: /\bin\s*(\d+)\s*days?\b/i, date: (match: RegExpMatchArray) => addDays(today, parseInt(match[1])) },
    { regex: /\bnext\s*week\b/i, date: () => addDays(today, 7) },
    
    // Weekdays
    { regex: /\b(monday|mon)\b/i, date: () => getNextWeekday(1) },
    { regex: /\b(tuesday|tue)\b/i, date: () => getNextWeekday(2) },
    { regex: /\b(wednesday|wed)\b/i, date: () => getNextWeekday(3) },
    { regex: /\b(thursday|thu)\b/i, date: () => getNextWeekday(4) },
    { regex: /\b(friday|fri)\b/i, date: () => getNextWeekday(5) },
    { regex: /\b(saturday|sat)\b/i, date: () => getNextWeekday(6) },
    { regex: /\b(sunday|sun)\b/i, date: () => getNextWeekday(0) },
    
    // Specific dates
    { regex: /\b(\d{1,2})\/(\d{1,2})\b/, date: (match: RegExpMatchArray) => {
      const month = parseInt(match[1]) - 1; // JavaScript months are 0-indexed
      const day = parseInt(match[2]);
      const year = now.getFullYear();
      const date = new Date(year, month, day);
      return date < today ? new Date(year + 1, month, day) : date;
    }},
    
    // Time patterns (for today)
    { regex: /\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/i, date: (match: RegExpMatchArray) => {
      let hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      const ampm = match[3]?.toLowerCase();
      
      if (ampm === 'pm' && hours !== 12) hours += 12;
      if (ampm === 'am' && hours === 12) hours = 0;
      
      const date = new Date(today);
      date.setHours(hours, minutes);
      return date;
    }},
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match) {
      try {
        return pattern.date(match);
      } catch {
        continue;
      }
    }
  }

  return null;
}

function getNextWeekday(targetDay: number): Date {
  const today = new Date();
  const currentDay = today.getDay();
  let daysUntilTarget = targetDay - currentDay;
  
  if (daysUntilTarget <= 0) {
    daysUntilTarget += 7; // Next week
  }
  
  return addDays(today, daysUntilTarget);
}

function removeDateFromTitle(title: string): string {
  const datePatterns = [
    /\btoday\b/i,
    /\btomorrow\b/i,
    /\bin\s*\d+\s*days?\b/i,
    /\bnext\s*week\b/i,
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\b/i,
    /\b\d{1,2}\/\d{1,2}\b/,
    /\b\d{1,2}:\d{2}\s*(am|pm)?\b/i,
  ];

  let cleanTitle = title;
  datePatterns.forEach(pattern => {
    cleanTitle = cleanTitle.replace(pattern, '').trim();
  });

  // Clean up extra spaces
  return cleanTitle.replace(/\s+/g, ' ').trim();
}
