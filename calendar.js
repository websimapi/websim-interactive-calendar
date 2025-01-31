class Calendar {
  constructor() {
    this.currentDate = new Date();
    this.monthDisplay = document.getElementById('monthDisplay');
    this.calendarDays = document.getElementById('calendarDays');
    this.dateModal = document.getElementById('dateModal');
    this.modalDateTitle = document.getElementById('modalDateTitle');
    this.modalDateContent = document.getElementById('modalDateContent');
    this.calendarContainer = document.querySelector('.calendar-container');
    
    this.initEventListeners();
    this.renderCalendar();

    // Add event listener for add event button
    document.getElementById('addEventBtn').addEventListener('click', () => this.handleAddEvent());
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
  }

  createDayElement(day, isCurrentMonth) {
    const dayElement = document.createElement('div');
    dayElement.textContent = day;
    dayElement.classList.add('calendar-day');
    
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

      // Add click event to show modal
      dayElement.addEventListener('click', () => this.openDateModal(day));
    } else {
      dayElement.classList.add('other-month');
    }
    
    return dayElement;
  }

  openDateModal(day) {
    const fullDate = new Date(
      this.currentDate.getFullYear(), 
      this.currentDate.getMonth(), 
      day
    );

    // Add modal-open class to calendar container
    this.calendarContainer.classList.add('modal-open');

    this.modalDateTitle.textContent = fullDate.toLocaleDateString('en-US', {
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });

    // Reset modal content
    this.modalDateContent.innerHTML = `
      <p>No events or details for this date.</p>
    `;

    this.dateModal.style.display = 'block';
  }

  closeDateModal() {
    // Remove modal-open class from calendar container
    this.calendarContainer.classList.remove('modal-open');
    this.dateModal.style.display = 'none';
  }

  handleAddEvent() {
    // Placeholder for future event addition functionality
    alert('Add Event functionality coming soon!');
  }
}

new Calendar();