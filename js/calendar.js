import { EventManager } from './event-manager.js';
import { CalendarRenderer } from './calendar-renderer.js';

class Calendar {
  constructor() {
    this.eventManager = new EventManager();
    this.renderer = new CalendarRenderer(this.eventManager);
    
    this.monthDisplay = document.getElementById('monthDisplay');
    this.calendarDays = document.getElementById('calendarDays');
    this.dateModal = document.getElementById('dateModal');
    this.modalDateTitle = document.getElementById('modalDateTitle');
    this.modalDateContent = document.getElementById('modalDateContent');
    this.calendarContainer = document.querySelector('.calendar-container');
    this.eventForm = document.getElementById('eventForm');
    this.eventsList = document.getElementById('eventsList');
    this.currentSelectedDate = null;
    
    this.initEventListeners();
    this.renderer.renderCalendar();
  }

  initEventListeners() {
    document.getElementById('prevMonth').addEventListener('click', () => this.renderer.changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => this.renderer.changeMonth(1));
    
    document.querySelector('.close-modal').addEventListener('click', () => this.closeDateModal());
    this.dateModal.addEventListener('click', (e) => {
      if (e.target === this.dateModal) {
        this.closeDateModal();
      }
    });

    this.eventForm.addEventListener('submit', (e) => this.handleEventSubmit(e));
    document.getElementById('addEventBtn').addEventListener('click', () => this.openAddEventModal());
    
    // Add click event listeners to calendar days
    this.calendarDays.addEventListener('click', (e) => {
      const dayElement = e.target.closest('.calendar-day.current-month');
      if (dayElement) {
        const day = parseInt(dayElement.querySelector('.calendar-day-number').textContent);
        this.openDateModal(day);
      }
    });
  }

  handleEventSubmit(e) {
    e.preventDefault();
    
    const titleInput = document.getElementById('eventTitle');
    const descriptionInput = document.getElementById('eventDescription');
    const timeInput = document.getElementById('eventTime');
    
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const time = timeInput.value;
    
    if (title) {
      const dateKey = this.currentSelectedDate.toISOString().split('T')[0];
      
      this.eventManager.addEvent(dateKey, {
        title,
        description,
        time
      });
      
      this.renderEvents(dateKey);
      this.renderer.updateEventPreviews();
      
      // Clear form inputs
      titleInput.value = '';
      descriptionInput.value = '';
      timeInput.value = '';
    }
  }

  renderEvents(dateKey) {
    const eventsForDate = this.eventManager.getEventsForDate(dateKey);
    
    this.eventsList.innerHTML = '';
    
    eventsForDate.forEach(event => {
      const eventItem = document.createElement('div');
      eventItem.classList.add('event-list-item');
      
      const formattedTime = this.eventManager.convertTo12HourFormat(event.time);
      
      eventItem.innerHTML = `
        <div>
          <strong>${event.title}</strong>
          ${event.description ? `<p>${event.description}</p>` : ''}
          ${event.time ? `<span class="event-time">${formattedTime}</span>` : ''}
        </div>
        <button class="event-delete" data-id="${event.id}">&times;</button>
      `;
      
      const deleteBtn = eventItem.querySelector('.event-delete');
      deleteBtn.addEventListener('click', () => this.deleteEvent(dateKey, event.id));
      
      this.eventsList.appendChild(eventItem);
    });

    const eventItems = Array.from(this.eventsList.children);
    eventItems.sort((a, b) => {
      const timeA = a.querySelector('.event-time')?.textContent;
      const timeB = b.querySelector('.event-time')?.textContent;
      return timeA && timeB ? this.eventManager.compareTimeStrings(timeA, timeB) : 0;
    });

    this.eventsList.innerHTML = '';
    eventItems.forEach(item => this.eventsList.appendChild(item));
  }

  deleteEvent(dateKey, eventId) {
    this.eventManager.deleteEvent(dateKey, eventId);
    this.renderEvents(dateKey);
    this.renderer.updateEventPreviews();
  }

  openDateModal(day) {
    this.currentSelectedDate = new Date(
      this.renderer.currentDate.getFullYear(), 
      this.renderer.currentDate.getMonth(), 
      day
    );

    this.calendarContainer.classList.add('modal-open');

    this.modalDateTitle.textContent = this.currentSelectedDate.toLocaleDateString('en-US', {
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });

    const dateKey = this.currentSelectedDate.toISOString().split('T')[0];
    this.renderEvents(dateKey);

    this.dateModal.style.display = 'block';
  }

  closeDateModal() {
    this.calendarContainer.classList.remove('modal-open');
    this.dateModal.style.display = 'none';
  }

  openAddEventModal() {
    // Open the event form in the modal
    // Note: This method can be expanded to add specific functionality for adding events
    alert('Add Event functionality coming soon!');
  }
}

new Calendar();