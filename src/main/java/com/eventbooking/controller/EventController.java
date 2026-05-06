package com.eventbooking.controller;

import com.eventbooking.model.Booking;
import com.eventbooking.model.Event;
import com.eventbooking.model.User;
import com.eventbooking.repository.BookingRepository;
import com.eventbooking.repository.EventRepository;
import com.eventbooking.service.BookingService;
import com.eventbooking.service.OtpService;
import com.eventbooking.service.UserService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class EventController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private OtpService otpService;

    @Autowired
    private UserService userService;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EventRepository eventRepository;

    @GetMapping("/")
    public String showHomePage(Model model) {
        model.addAttribute("events", bookingService.getAllEvents());
        return "index";
    }

    @GetMapping("/event/{id}")
    public String viewEventDetails(@PathVariable Long id, Model model) {
        Event event = bookingService.getEventById(id);
        if (event == null) return "redirect:/";
        model.addAttribute("event", event);
        return "event-details";
    }

    @GetMapping("/booking")
    public String showBookingForm(@RequestParam(required = false) Long eventId, Model model) {
        if (eventId == null) return "redirect:/";
        
        Event event = bookingService.getEventById(eventId);
        if (event == null) return "redirect:/";
        
        Booking booking = new Booking();
        model.addAttribute("booking", booking);
        model.addAttribute("event", event);
        return "booking";
    }

    @PostMapping("/book")
    public String processBooking(@RequestParam Long eventId, @ModelAttribute Booking booking, 
                                RedirectAttributes redirectAttributes, HttpSession session, Model model) {
        
        // Get event from database (NOT manually created)
        Event event = eventRepository.findById(eventId).orElse(null);
        
        if (event == null) {
            return "redirect:/";
        }

        // FIXED: Set proper email from User entity if authenticated
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal().toString())) {
            String username = auth.getName();
            User user = userService.findByUsername(username);
            if (user != null && user.getEmail() != null && !user.getEmail().trim().isEmpty()) {
                booking.setEmail(user.getEmail().trim());
                System.out.println("[BOOKING] Email set from User record: " + booking.getEmail() + " (username: " + username + ")");
            } else {
                System.out.println("[BOOKING] WARNING: Auth user '" + username + "' has no valid email in DB");
            }
        } else {
            System.out.println("[BOOKING] Anonymous user, using form email: " + booking.getEmail());
        }

        // Validate email before proceeding (fails fast on invalid)
        try {
            otpService.validateEmailForBooking(booking);
        } catch (IllegalArgumentException e) {
            model.addAttribute("error", e.getMessage());
            model.addAttribute("booking", booking);
            model.addAttribute("event", event);
            return "booking";
        }

        // Validate booking data
        if (booking.getNumberOfTickets() <= 0) {
            model.addAttribute("error", "Number of tickets must be positive.");
            model.addAttribute("booking", booking);
            model.addAttribute("event", event);
            return "booking";
        }

        if (booking.getNumberOfTickets() > event.getAvailableTickets()) {
            model.addAttribute("error", "Not enough tickets available. Only " + event.getAvailableTickets() + " remaining.");
            model.addAttribute("booking", booking);
            model.addAttribute("event", event);
            return "booking";
        }

        // FIX: Set the event relationship using the fetched event (not a new one)
        booking.setEvent(event);
        booking.setEventName(event.getName());
        booking.setTotalAmount(booking.getNumberOfTickets() * event.getTicketPrice());
        
        // Save booking to database BEFORE sending OTP
        bookingRepository.save(booking);

        // Generate and send OTP
        otpService.createAndSendOtp(booking);

        // FIX: Save booking again with OTP fields
        bookingRepository.save(booking);

        // Store ONLY booking ID in session
        session.setAttribute("bookingId", booking.getId());

        // Redirect to OTP verification page
        return "redirect:/otp/verify";
    }

    @GetMapping("/confirmation")
    public String showConfirmationPage(Model model) {
        if (!model.containsAttribute("bookingConfirmed")) {
            return "redirect:/";
        }
        return "confirmation";
    }

    @GetMapping("/admin/dashboard")
    public String showAdminDashboard(Model model) {
        model.addAttribute("bookings", bookingService.getAllBookings());
        model.addAttribute("events", bookingService.getAllEvents());
        model.addAttribute("newEvent", new Event());
        return "dashboard";
    }

    @PostMapping("/admin/event/add")
    public String addEvent(@ModelAttribute Event event, RedirectAttributes redirectAttributes) {
        bookingService.saveEvent(event);
        redirectAttributes.addFlashAttribute("message", "Event added successfully!");
        return "redirect:/admin/dashboard";
    }

    @PostMapping("/admin/event/delete/{id}")
    public String deleteEvent(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        bookingService.deleteEvent(id);
        redirectAttributes.addFlashAttribute("message", "Event deleted successfully!");
        return "redirect:/admin/dashboard";
    }

    /**
     * Show ticket history for logged-in user
     */
    @GetMapping("/my-tickets")
    public String showMyTickets(Model model) {
        // Get authentication - Spring Security stores the logged-in user's identity
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return "redirect:/login";
        }

        // Get the user's email - this is typically the username in Spring Security
        String userEmail = auth.getName();
        System.out.println("[CONTROLLER] Logged-in user: '" + userEmail + "'");
        System.out.println("[CONTROLLER] User authorities: " + auth.getAuthorities());

        // Also try Principal if available
        if (auth.getPrincipal() instanceof org.springframework.security.core.userdetails.User) {
            org.springframework.security.core.userdetails.User springUser = 
                (org.springframework.security.core.userdetails.User) auth.getPrincipal();
            System.out.println("[CONTROLLER] Spring User email: '" + springUser.getUsername() + "'");
        }

        // Fetch all bookings for this user
        var allBookings = bookingService.getAllBookingsForUser(userEmail);
        
        if (allBookings.isEmpty()) {
            System.out.println("[CONTROLLER] No bookings found for '" + userEmail + "'");
            
            // Let's also try with the email from the User entity if username might be different
            // But for now, just return empty results
        } else {
            System.out.println("[CONTROLLER] Found " + allBookings.size() + " bookings");
        }

        // Fetch ticket history (current + past)
        var ticketHistory = bookingService.getTicketHistory(userEmail);

        System.out.println("[CONTROLLER] Current tickets: " + ticketHistory.getCurrentTicketCount());
        System.out.println("[CONTROLLER] Past tickets: " + ticketHistory.getPastTicketCount());

        // Add to model - use empty list if null to prevent Thymeleaf errors
        model.addAttribute("currentTickets", ticketHistory.getCurrentTickets());
        model.addAttribute("pastTickets", ticketHistory.getPastTickets());
        model.addAttribute("currentTicketCount", ticketHistory.getCurrentTicketCount());
        model.addAttribute("pastTicketCount", ticketHistory.getPastTicketCount());

        return "my-tickets";
    }
}
