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
    
    this.fillCalendarDays(prevMonthLastDay, startingDay, lastDayOfMonth);
    this.updateEventPreviews();
  }

  fillCalendarDays(prevMonthLastDay, startingDay, lastDayOfMonth) {
    this.addPreviousMonthDays(prevMonthLastDay, startingDay);
    this.addCurrentMonthDays(lastDayOfMonth);
    this.addNextMonthDays();
  }

  addPreviousMonthDays(prevMonthLastDay, startingDay) {
    for (let i = startingDay - 1; i >= 0; i--) {
      this.calendarDays.appendChild(this.createDayElement(prevMonthLastDay.getDate() - i, false));
    }
  }

  addCurrentMonthDays(lastDayOfMonth) {
    for (let day = 1; day <= lastDayOfMonth.getDate(); day++) {
      this.calendarDays.appendChild(this.createDayElement(day, true));
    }
  }

  addNextMonthDays() {
    const remainingCells = 42 - this.calendarDays.children.length;
    for (let day = 1; day <= remainingCells; day++) {
      this.calendarDays.appendChild(this.createDayElement(day, false));
    }
  }

  createDayElement(day, isCurrentMonth) {
    const dayElement = document.createElement('div');
    dayElement.classList.add('calendar-day', isCurrentMonth ? 'current-month' : 'other-month');
    
    const dayNumberElement = document.createElement('span');
    dayNumberElement.textContent = day;
    dayNumberElement.classList.add('calendar-day-number');
    dayElement.appendChild(dayNumberElement);

    const eventsPreviewContainer = document.createElement('div');
    eventsPreviewContainer.classList.add('calendar-day-events');
    dayElement.appendChild(eventsPreviewContainer);
    
    if (isCurrentMonth) {
      const today = new Date();
      if (
        this.currentDate.getFullYear() === today.getFullYear() &&
        this.currentDate.getMonth() === today.getMonth() &&
        day === today.getDate()
      ) {
        dayElement.classList.add('today');
      }

      this.addEventPreviews(dayElement, day);
    }
    
    return dayElement;
  }

  addEventPreviews(dayElement, day) {
    const dateKey = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const eventsForDay = this.eventManager.getEventsForDate(dateKey);
    const eventsPreviewContainer = dayElement.querySelector('.calendar-day-events');
    
    eventsForDay.slice(0, 2).forEach(event => {
      const eventPreview = this.createEventPreview(event);
      eventsPreviewContainer.appendChild(eventPreview);
    });
  }

  createEventPreview(event) {
    const eventPreview = document.createElement('div');
    eventPreview.classList.add('event-preview');
    
    const formattedTime = this.eventManager.convertTo12HourFormat(event.time);
    
    eventPreview.innerHTML = `
      ${event.time ? `<span class="event-preview-time">${formattedTime}</span>` : ''}
      <span class="event-preview-title">${event.title}</span>
    `;
    
    return eventPreview;
  }

  updateEventPreviews() {
    const dayElements = document.querySelectorAll('.calendar-day.current-month');
    
    dayElements.forEach(dayElement => {
      const day = parseInt(dayElement.querySelector('.calendar-day-number').textContent);
      const eventsPreviewContainer = dayElement.querySelector('.calendar-day-events');
      eventsPreviewContainer.innerHTML = '';
      
      this.addEventPreviews(dayElement, day);
    });
  }

  changeMonth(delta) {
    this.currentDate.setMonth(this.currentDate.getMonth() + delta);
    this.renderCalendar();
  }
}