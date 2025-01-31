class Calendar {
  constructor() {
    this.currentDate = new Date();
    this.monthDisplay = document.getElementById('monthDisplay');
    this.calendarDays = document.getElementById('calendarDays');
    this.dateModal = document.getElementById('dateModal');
    this.modalDateTitle = document.getElementById('modalDateTitle');
    this.modalDateContent = document.getElementById('modalDateContent');
    this.calendarContainer = document.querySelector('.calendar-container');
    this.eventForm = document.getElementById('eventForm');
    this.eventsList = document.getElementById('eventsList');
    
    this.events = this.loadEvents();
    this.currentSelectedDate = null;
    
    this.initEventListeners();
    this.renderCalendar();
  }

  initEventListeners() {
    document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));
    
    // Close modal event listeners
    document.querySelector('.close-modal').addEventListener('click', () => this.closeDateModal());
    this.dateModal.addEventListener('click', (e) => {
      if (e.target === this.dateModal) {
        this.closeDateModal();
      }
    });

    // Event form submission
    this.eventForm.addEventListener('submit', (e) => this.handleEventSubmit(e));

    // Add event listener for add event button
    document.getElementById('addEventBtn').addEventListener('click', () => this.handleAddEvent());
  }

  loadEvents() {
    const storedEvents = localStorage.getItem('calendarEvents');
    return storedEvents ? JSON.parse(storedEvents) : {};
  }

  saveEvents() {
    localStorage.setItem('calendarEvents', JSON.stringify(this.events));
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
      
      if (!this.events[dateKey]) {
        this.events[dateKey] = [];
      }
      
      this.events[dateKey].push({
        id: Date.now(),
        title,
        description,
        time
      });
      
      this.saveEvents();
      this.renderEvents(dateKey);
      this.updateEventPreviews();
      
      // Clear form inputs
      titleInput.value = '';
      descriptionInput.value = '';
      timeInput.value = '';
    }
  }

  renderEvents(dateKey) {
    const eventsForDate = this.events[dateKey] || [];
    
    // Clear existing events
    this.eventsList.innerHTML = '';
    
    // Render events
    eventsForDate.forEach(event => {
      const eventItem = document.createElement('div');
      eventItem.classList.add('event-list-item');
      
      // Convert 24-hour time to 12-hour format
      const formattedTime = this.convertTo12HourFormat(event.time);
      
      eventItem.innerHTML = `
        <div>
          <strong>${event.title}</strong>
          ${event.description ? `<p>${event.description}</p>` : ''}
          ${event.time ? `<span class="event-time">${formattedTime}</span>` : ''}
        </div>
        <button class="event-delete" data-id="${event.id}">&times;</button>
      `;
      
      // Add delete event listener
      const deleteBtn = eventItem.querySelector('.event-delete');
      deleteBtn.addEventListener('click', () => this.deleteEvent(dateKey, event.id));
      
      this.eventsList.appendChild(eventItem);
    });

    // Sort events by time if time is available
    const eventItems = Array.from(this.eventsList.children);
    eventItems.sort((a, b) => {
      const timeA = a.querySelector('.event-time')?.textContent;
      const timeB = b.querySelector('.event-time')?.textContent;
      return timeA && timeB ? this.compareTimeStrings(timeA, timeB) : 0;
    });

    // Clear and re-append sorted events
    this.eventsList.innerHTML = '';
    eventItems.forEach(item => this.eventsList.appendChild(item));
  }

  deleteEvent(dateKey, eventId) {
    if (this.events[dateKey]) {
      this.events[dateKey] = this.events[dateKey].filter(event => event.id !== eventId);
      
      // Remove the date key if no events remain
      if (this.events[dateKey].length === 0) {
        delete this.events[dateKey];
      }
      
      this.saveEvents();
      this.renderEvents(dateKey);
      this.updateEventPreviews();
    }
  }

  changeMonth(delta) {
    this.currentDate.setMonth(this.currentDate.getMonth() + delta);
    this.renderCalendar();
  }

  renderCalendar() {
    const firstDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
    const lastDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
    
    this.monthDisplay.textContent = firstDayOfMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
    
    this.calendarDays.innerHTML = '';
    
    // Add days from previous month
    const prevMonthLastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 0);
    const startingDay = firstDayOfMonth.getDay();
    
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
    
    // Create day number element
    const dayNumberElement = document.createElement('span');
    dayNumberElement.textContent = day;
    dayNumberElement.classList.add('calendar-day-number');
    dayElement.appendChild(dayNumberElement);

    // Create events preview container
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

      // Add events preview
      const dateKey = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const eventsForDay = this.events[dateKey] || [];
      
      // Limit to 2 event previews
      eventsForDay.slice(0, 2).forEach(event => {
        const eventPreview = document.createElement('div');
        eventPreview.classList.add('event-preview');
        
        const formattedTime = this.convertTo12HourFormat(event.time);
        
        eventPreview.innerHTML = `
          ${event.time ? `<span class="event-preview-time">${formattedTime}</span>` : ''}
          <span class="event-preview-title">${event.title}</span>
        `;
        
        eventsPreviewContainer.appendChild(eventPreview);
      });

      // Add click event to show modal
      dayElement.addEventListener('click', () => this.openDateModal(day));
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
      eventsPreviewContainer.innerHTML = ''; // Clear existing previews
      
      const dateKey = `${this.currentDate.getFullYear()}-${String(this.currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const eventsForDay = this.events[dateKey] || [];
      
      // Limit to 2 event previews
      eventsForDay.slice(0, 2).forEach(event => {
        const eventPreview = document.createElement('div');
        eventPreview.classList.add('event-preview');
        
        const formattedTime = this.convertTo12HourFormat(event.time);
        
        eventPreview.innerHTML = `
          ${event.time ? `<span class="event-preview-time">${formattedTime}</span>` : ''}
          <span class="event-preview-title">${event.title}</span>
        `;
        
        eventsPreviewContainer.appendChild(eventPreview);
      });
    });
  }

  handleAddEvent() {
    // Placeholder for future event addition functionality
    alert('Add Event functionality coming soon!');
  }

  openDateModal(day) {
    this.currentSelectedDate = new Date(
      this.currentDate.getFullYear(), 
      this.currentDate.getMonth(), 
      day
    );

    // Add modal-open class to calendar container
    this.calendarContainer.classList.add('modal-open');

    this.modalDateTitle.textContent = this.currentSelectedDate.toLocaleDateString('en-US', {
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });

    // Render events for this date
    const dateKey = this.currentSelectedDate.toISOString().split('T')[0];
    this.renderEvents(dateKey);

    this.dateModal.style.display = 'block';
  }

  closeDateModal() {
    // Remove modal-open class from calendar container
    this.calendarContainer.classList.remove('modal-open');
    this.dateModal.style.display = 'none';
  }

  // Helper method to convert 24-hour time to 12-hour format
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

  // Helper method to compare time strings in 12-hour format
  compareTimeStrings(timeA, timeB) {
    const parseTime = (timeStr) => {
      const match = timeStr.match(/(\d+)(?::(\d+))?\s*(AM|PM)/);
      if (!match) return 0;
      
      let [, hour, minute = '00', period] = match;
      hour = parseInt(hour, 10);
      minute = parseInt(minute, 10);
      
      // Convert to 24-hour format for comparison
      if (period === 'PM' && hour !== 12) hour += 12;
      if (period === 'AM' && hour === 12) hour = 0;
      
      return hour * 60 + minute;
    };
    
    return parseTime(timeA) - parseTime(timeB);
  }
}

new Calendar();