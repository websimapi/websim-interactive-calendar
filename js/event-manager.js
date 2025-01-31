export class EventManager {
  constructor() {
    this.events = this.loadEvents();
  }

  loadEvents() {
    const storedEvents = localStorage.getItem('calendarEvents');
    return storedEvents ? JSON.parse(storedEvents) : {};
  }

  saveEvents() {
    localStorage.setItem('calendarEvents', JSON.stringify(this.events));
  }

  addEvent(dateKey, eventData) {
    if (!this.events[dateKey]) {
      this.events[dateKey] = [];
    }
    
    const event = {
      id: Date.now(),
      ...eventData
    };
    
    this.events[dateKey].push(event);
    this.saveEvents();
    return event;
  }

  deleteEvent(dateKey, eventId) {
    if (this.events[dateKey]) {
      this.events[dateKey] = this.events[dateKey].filter(event => event.id !== eventId);
      
      if (this.events[dateKey].length === 0) {
        delete this.events[dateKey];
      }
      
      this.saveEvents();
    }
  }

  getEventsForDate(dateKey) {
    return this.events[dateKey] || [];
  }

  convertTo12HourFormat(time) {
    if (!time) return '';
    
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const minutePart = minutes ? `:${minutes}` : '';
    
    if (hour === 0) return `12${minutePart} AM`;
    if (hour === 12) return `12${minutePart} PM`;
    if (hour > 12) return `${hour - 12}${minutePart} PM`;
    return `${hour}${minutePart} AM`;
  }

  compareTimeStrings(timeA, timeB) {
    const parseTime = (timeStr) => {
      const match = timeStr.match(/(\d+)(?::(\d+))?\s*(AM|PM)/);
      if (!match) return 0;
      
      let [, hour, minute = '00', period] = match;
      hour = parseInt(hour, 10);
      minute = parseInt(minute, 10);
      
      if (period === 'PM' && hour !== 12) hour += 12;
      if (period === 'AM' && hour === 12) hour = 0;
      
      return hour * 60 + minute;
    };
    
    return parseTime(timeA) - parseTime(timeB);
  }
}