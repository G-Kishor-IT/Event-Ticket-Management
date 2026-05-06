package com.eventbooking.service;

import com.eventbooking.model.Booking;
import com.eventbooking.model.Event;
import com.eventbooking.model.User;
import com.eventbooking.dto.TicketHistoryDTO;
import com.eventbooking.repository.BookingRepository;
import com.eventbooking.repository.EventRepository;
import com.eventbooking.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;

@Service
public class BookingService {
    
    @Autowired
    private EventRepository eventRepository;
    
    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private MailService mailService;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @PostConstruct
    public void seedDatabase() {
        if (eventRepository.count() == 0) {
            eventRepository.save(new Event(
                "Annual Tech Symposium 2024",
                "Information Technology",
                "2024-12-15",
                "10:00 AM",
                "Main Auditorium Hall A",
                250.0,
                50,
                "A full-day event covering the latest in AI, Cloud Computing, and Developer Experience."
            ));
            eventRepository.save(new Event(
                "HR Wellness Workshop",
                "Human Resources",
                "2024-05-20",
                "02:00 PM",
                "Conference Room 2",
                0.0,
                30,
                "Focusing on mental health and work-life balance for all department members."
            ));
            eventRepository.save(new Event(
                "Finance Year End Gala",
                "Finance",
                "2024-06-30",
                "07:30 PM",
                "Hotel Grand Regency",
                1500.0,
                100,
                "Celebrating the end of a successful fiscal year with dinner and awards."
            ));
        }

        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFullName("System Administrator");
            admin.setEmail("admin@eventsphere.com");
            admin.setRole("ROLE_ADMIN");
            userRepository.save(admin);
        }
    }

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public Event getEventById(Long id) {
        return eventRepository.findById(id).orElse(null);
    }

    @Transactional
    public String bookTickets(Long eventId, Booking booking) {
        // Use pessimistic lock to prevent concurrent update deadlock
        Event event = eventRepository.findByIdWithLock(eventId).orElse(null);
        if (event == null) return "Event not found.";
        
        if (booking.getNumberOfTickets() <= 0) {
            return "Number of tickets must be positive.";
        }
        if (booking.getNumberOfTickets() > event.getAvailableTickets()) {
            return "Not enough tickets available. Only " + event.getAvailableTickets() + " remaining.";
        }

        // Update event tickets
        event.setAvailableTickets(event.getAvailableTickets() - booking.getNumberOfTickets());
        eventRepository.save(event);
        
        // Finalize booking
        booking.setEvent(event);
        booking.setEventName(event.getName());
        booking.setTotalAmount(booking.getNumberOfTickets() * event.getTicketPrice());
        bookingRepository.save(booking);
        
        // Send confirmation email
        mailService.sendBookingConfirmation(booking, event);
        
        return "SUCCESS";
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    @Transactional
    public void saveEvent(Event event) {
        if (event.getId() == null) {
            event.setTotalTickets(event.getAvailableTickets());
        }
        eventRepository.save(event);
    }

    @Transactional
    public void deleteEvent(Long id) {
        eventRepository.deleteById(id);
    }

    /**
     * Complete booking after OTP verification
     */
    @Transactional
    public String completeBooking(Long eventId, Booking booking) {
        Event event = eventRepository.findByIdWithLock(eventId).orElse(null);
        if (event == null) return "Event not found.";

        if (booking.getNumberOfTickets() <= 0) {
            return "Number of tickets must be positive.";
        }
        if (booking.getNumberOfTickets() > event.getAvailableTickets()) {
            return "Not enough tickets available. Only " + event.getAvailableTickets() + " remaining.";
        }

        // Update event tickets
        event.setAvailableTickets(event.getAvailableTickets() - booking.getNumberOfTickets());
        eventRepository.save(event);

        // Set booking details
        booking.setEvent(event);
        booking.setEventName(event.getName());
        booking.setTotalAmount(booking.getNumberOfTickets() * event.getTicketPrice());
        bookingRepository.save(booking);

        // Send confirmation email
        mailService.sendBookingConfirmation(booking, event);

        return "SUCCESS";
    }

    /**
     * Get all bookings for a specific user
     */
    public List<Booking> getAllBookingsForUser(String userEmail) {
        System.out.println("[SERVICE] Fetching bookings for email: '" + userEmail + "'");
        List<Booking> bookings = bookingRepository.findByEmailOrderByBookingTimeDesc(userEmail);
        System.out.println("[SERVICE] Found " + bookings.size() + " bookings for '" + userEmail + "'");
        return bookings;
    }

    /**
     * Get ticket history for a user (current + past tickets)
     */
    public TicketHistoryDTO getTicketHistory(String userEmail) {
        System.out.println("[SERVICE] getTicketHistory called with email: '" + userEmail + "'");
        
        // Fetch all bookings for the user
        List<Booking> allBookings = bookingRepository.findByEmailOrderByBookingTimeDesc(userEmail);
        System.out.println("[SERVICE] Found " + allBookings.size() + " total bookings for '" + userEmail + "'");
        
        // Print all bookings for debugging
        for (Booking b : allBookings) {
            System.out.println("  - Booking ID: " + b.getId() + 
                ", Email: '" + b.getEmail() + "'" +
                ", EventName: '" + b.getEventName() + "'" +
                ", Event: " + (b.getEvent() != null ? b.getEvent().getName() : "NULL") +
                ", EventDate: '" + (b.getEvent() != null ? b.getEvent().getDate() : "NULL") + "'");
        }
        
        LocalDate today = LocalDate.now();
        System.out.println("[SERVICE] Today date: " + today);
        
        List<Booking> currentTickets = new ArrayList<>();
        List<Booking> pastTickets = new ArrayList<>();
        
        for (Booking booking : allBookings) {
            if (booking.getEvent() == null) {
                System.out.println("[SERVICE] Skipping booking " + booking.getId() + " - event is NULL");
                continue;
            }
            
            String eventDateStr = booking.getEvent().getDate();
            if (eventDateStr == null || eventDateStr.isEmpty()) {
                System.out.println("[SERVICE] Skipping booking " + booking.getId() + " - event date is NULL/empty");
                continue;
            }
            
            try {
                // Parse the date string - Event.date is stored as String like "2024-12-15"
                LocalDate eventDate = LocalDate.parse(eventDateStr, DATE_FORMATTER);
                System.out.println("[SERVICE] Booking " + booking.getId() + " event date: " + eventDate + ", is today or future: " + !eventDate.isBefore(today));
                
                if (!eventDate.isBefore(today)) {
                    currentTickets.add(booking);
                } else {
                    pastTickets.add(booking);
                }
            } catch (DateTimeParseException e) {
                System.out.println("[SERVICE] ERROR parsing date '" + eventDateStr + "' for booking " + booking.getId() + ": " + e.getMessage());
                // Treat as current if we can't parse it
                currentTickets.add(booking);
            }
        }
        
        System.out.println("[SERVICE] Result: " + currentTickets.size() + " current, " + pastTickets.size() + " past");
        return new TicketHistoryDTO(currentTickets, pastTickets);
    }
}
