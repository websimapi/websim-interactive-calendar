export class CalendarRenderer {
  constructor(eventManager) {
    this.eventManager = eventManager;
    this.currentDate = new Date();
    this.monthDisplay = document.getElementById('monthDisplay');
    this.calendarDays = document.getElementById('calendarDays');
  }

  renderCalendar() {
    const firstDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
    const lastDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
    
    this.monthDisplay.textContent = firstDayOfMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
    
    this.calendarDays.innerHTML = '';
    
    const prevMonthLastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 0);
    const startingDay = firstDayOfMonth.getDay();
    
    // Add days from previous month
    for (let i = startingDay - 1; i >= 0; i--) {
      const dayElement = this.createDayElement(prevMonthLastDay.getDate() - i, false);
      this.calendarDays.appendChild(dayElement);
    }
    
    // Add days of current month
    for (let day = 1; day <= lastDayOfMonth.getDate(); day++) {
      const dayElement = this.createDayElement(day, true);
      this.calendarDays.appendChild(dayElement);
    }
    
    // Add days from next month
    const remainingCells = 42 - this.calendarDays.children.length;
    for (let day = 1; day <= remainingCells; day++) {
      const dayElement = this.createDayElement(day, false);
      this.calendarDays.appendChild(dayElement);
    }
    
    this.updateEventPreviews();
  }

  createDayElement(day, isCurrentMonth) {
    const dayElement = document.createElement('div');
    dayElement.classList.add('calendar-day');
    
    const dayNumberElement = document.createElement('span');
    dayNumberElement.textContent = day;
    dayNumberElement.classList.add('calendar-day-number');
    dayElement.appendChild(dayNumberElement);

    const eventsPreviewContainer = document.createElement('div');
    eventsPreviewContainer.classList.add('calendar-day-events');
    dayElement.appendChild(eventsPreviewContainer);
    
    if (isCurrentMonth) {
      dayElement.classList.add('current-month');
      
      const today = new Date();
      if (
        this.currentDate.getFullYear() === today.getFullYear() &&
        this.currentDate.getMonth() === today.getMonth() &&
        day === today.getDate()
      ) {
        dayElement.classList.add('today');
      }

      const dateKey = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const eventsForDay = this.eventManager.getEventsForDate(dateKey);
      
      eventsForDay.slice(0, 2).forEach(event => {
        const eventPreview = document.createElement('div');
        eventPreview.classList.add('event-preview');
        
        const formattedTime = this.eventManager.convertTo12HourFormat(event.time);
        
        eventPreview.innerHTML = `
          ${event.time ? `<span class="event-preview-time">${formattedTime}</span>` : ''}
          <span class="event-preview-title">${event.title}</span>
        `;
        
        eventsPreviewContainer.appendChild(eventPreview);
      });
    } else {
      dayElement.classList.add('other-month');
    }
    
    return dayElement;
  }

  updateEventPreviews() {
    const dayElements = document.querySelectorAll('.calendar-day.current-month');
    
    dayElements.forEach(dayElement => {
      const day = parseInt(dayElement.querySelector('.calendar-day-number').textContent);
      const eventsPreviewContainer = dayElement.querySelector('.calendar-day-events');
      eventsPreviewContainer.innerHTML = '';
      
      const dateKey = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const eventsForDay = this.eventManager.getEventsForDate(dateKey);
      
      eventsForDay.slice(0, 2).forEach(event => {
        const eventPreview = document.createElement('div');
        eventPreview.classList.add('event-preview');
        
        const formattedTime = this.eventManager.convertTo12HourFormat(event.time);
        
        eventPreview.innerHTML = `
          ${event.time ? `<span class="event-preview-time">${formattedTime}</span>` : ''}
          <span class="event-preview-title">${event.title}</span>
        `;
        
        eventsPreviewContainer.appendChild(eventPreview);
      });
    });
  }

  changeMonth(delta) {
    this.currentDate.setMonth(this.currentDate.getMonth() + delta);
    this.renderCalendar();
  }
}