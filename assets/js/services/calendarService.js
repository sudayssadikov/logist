/**
 * LogiFlow Calendar & Scheduling Service
 * Delivery, loading, driver, and truck scheduling with day/week/month views
 * Backend-ready: mirrors POST /api/calendar, GET /api/calendar, PUT /api/calendar/:id
 */

const calendarService = {
  getEvents() {
    return storage.getCollection(storage.keys.CALENDAR_EVENTS);
  },

  getEventById(id) {
    return storage.getById(storage.keys.CALENDAR_EVENTS, id);
  },

  createEvent(data) {
    const event = {
      id: "EVT-" + Math.floor(10000 + Math.random() * 90000),
      status: "Scheduled",
      color: data.color || this.getColorForType(data.type),
      ...data
    };
    const result = storage.post(storage.keys.CALENDAR_EVENTS, event);
    if (typeof activityLogService !== "undefined") {
      activityLogService.log("calendar_event_created", `Event "${event.title}" scheduled for ${event.date}`, { eventId: event.id });
    }
    return result;
  },

  updateEvent(id, updateData) {
    return storage.put(storage.keys.CALENDAR_EVENTS, id, updateData);
  },

  deleteEvent(id) {
    return storage.delete(storage.keys.CALENDAR_EVENTS, id);
  },

  getColorForType(type) {
    const colors = {
      delivery: "#3b82f6",
      loading: "#10b981",
      driver_schedule: "#f59e0b",
      truck_schedule: "#8b5cf6",
      maintenance: "#ef4444",
      meeting: "#06b6d4",
      other: "#64748b"
    };
    return colors[type] || colors.other;
  },

  getEventsByDate(date) {
    const dateStr = typeof date === "string" ? date : date.toISOString().split("T")[0];
    return storage.query(storage.keys.CALENDAR_EVENTS, e => e.date === dateStr);
  },

  getEventsByDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return storage.query(storage.keys.CALENDAR_EVENTS, e => {
      const d = new Date(e.date);
      return d >= start && d <= end;
    });
  },

  getEventsByType(type) {
    return storage.getByField(storage.keys.CALENDAR_EVENTS, "type", type);
  },

  getMonthData(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPad = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const events = this.getEventsByDateRange(
      firstDay.toISOString().split("T")[0],
      lastDay.toISOString().split("T")[0]
    );

    const days = [];
    for (let i = 0; i < startPad; i++) {
      days.push({ day: null, events: [], isCurrentMonth: false });
    }
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dayEvents = events.filter(e => e.date === dateStr);
      const today = new Date();
      const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
      days.push({ day: d, date: dateStr, events: dayEvents, isCurrentMonth: true, isToday });
    }
    const remaining = 42 - days.length;
    for (let i = 0; i < remaining; i++) {
      days.push({ day: null, events: [], isCurrentMonth: false });
    }
    return { year, month, days, monthName: firstDay.toLocaleDateString("en", { month: "long" }) };
  },

  getWeekData(date) {
    const d = new Date(date);
    const dayOfWeek = d.getDay();
    const start = new Date(d);
    start.setDate(d.getDate() - dayOfWeek);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const current = new Date(start);
      current.setDate(start.getDate() + i);
      const dateStr = current.toISOString().split("T")[0];
      days.push({
        date: dateStr,
        dayName: current.toLocaleDateString("en", { weekday: "short" }),
        dayNumber: current.getDate(),
        events: this.getEventsByDate(dateStr),
        isToday: current.toDateString() === new Date().toDateString()
      });
    }
    return days;
  },

  getDayData(date) {
    const dateStr = typeof date === "string" ? date : date.toISOString().split("T")[0];
    const events = this.getEventsByDate(dateStr);
    const hours = [];
    for (let h = 0; h < 24; h++) {
      const hourStr = `${String(h).padStart(2, "0")}:00`;
      hours.push({
        hour: hourStr,
        events: events.filter(e => e.time && e.time.startsWith(String(h).padStart(2, "0")))
      });
    }
    return { date: dateStr, hours, allEvents: events };
  }
};
