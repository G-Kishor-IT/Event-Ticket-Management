package com.eventbooking.controller;

import com.eventbooking.model.Booking;
import com.eventbooking.model.Event;
import com.eventbooking.model.User;
import com.eventbooking.repository.BookingRepository;
import com.eventbooking.repository.EventRepository;
import com.eventbooking.repository.UserRepository;
import com.eventbooking.service.BookingService;
import com.eventbooking.service.OtpService;
import com.eventbooking.service.UserService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST API Controller for React Frontend
 * Reuses existing services and business logic
 * Does NOT modify existing Thymeleaf controllers
 */
@RestController
@RequestMapping("/api")
public class ApiController {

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

    @Autowired
    private UserRepository userRepository;

    // ==================== EVENTS ====================

    @GetMapping("/events")
    public ResponseEntity<List<Event>> getAllEvents() {
        try {
            List<Event> events = bookingService.getAllEvents();
            return ResponseEntity.ok(events);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/event/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        try {
            Event event = bookingService.getEventById(id);
            if (event == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(event);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // ==================== BOOKING ====================

    @PostMapping("/book")
    public ResponseEntity<Map<String, Object>> createBooking(
            @RequestBody Map<String, Object> bookingData,
            HttpSession session) {
        try {
            Map<String, Object> response = new HashMap<>();

            // Get event ID from request
            Long eventId = Long.parseLong(bookingData.get("eventId").toString());
            Event event = eventRepository.findById(eventId).orElse(null);

            if (event == null) {
                response.put("success", false);
                response.put("message", "Event not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Create booking object
            Booking booking = new Booking();
            booking.setUserName((String) bookingData.get("userName"));
            booking.setEmail((String) bookingData.get("email"));
            booking.setDepartment((String) bookingData.get("department"));
            booking.setNumberOfTickets(Integer.parseInt(bookingData.get("numberOfTickets").toString()));
            booking.setEvent(event);
            booking.setEventName(event.getName());
            booking.setTotalAmount(booking.getNumberOfTickets() * event.getTicketPrice());

            // Validate booking
            if (booking.getNumberOfTickets() <= 0) {
                response.put("success", false);
                response.put("message", "Number of tickets must be positive");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            if (booking.getNumberOfTickets() > event.getAvailableTickets()) {
                response.put("success", false);
                response.put("message", "Not enough tickets available. Only " + event.getAvailableTickets() + " remaining");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            // Save booking
            bookingRepository.save(booking);

            // Generate and send OTP
            otpService.createAndSendOtp(booking);
            bookingRepository.save(booking);

            // Store booking ID in session
            session.setAttribute("bookingId", booking.getId());

            response.put("success", true);
            response.put("message", "Booking created. OTP sent to email");
            response.put("bookingId", booking.getId());
            response.put("redirectUrl", "/otp/verify");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Booking failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // ==================== OTP ====================

    @GetMapping("/otp/verify")
    public ResponseEntity<Map<String, Object>> getOtpVerificationData(HttpSession session) {
        try {
            Map<String, Object> response = new HashMap<>();
            Long bookingId = (Long) session.getAttribute("bookingId");

            if (bookingId == null) {
                response.put("success", false);
                response.put("message", "No booking found in session");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Booking booking = bookingRepository.findById(bookingId).orElse(null);
            if (booking == null) {
                response.put("success", false);
                response.put("message", "Booking not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Event event = booking.getEvent();
            long validitySeconds = otpService.getOtpValiditySeconds(booking);

            response.put("success", true);
            response.put("booking", booking);
            response.put("event", event);
            response.put("validitySeconds", Math.max(0, validitySeconds));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/otp/verify")
    public ResponseEntity<Map<String, Object>> verifyOtp(
            @RequestBody Map<String, String> otpData,
            HttpSession session) {
        try {
            Map<String, Object> response = new HashMap<>();
            Long bookingId = (Long) session.getAttribute("bookingId");

            if (bookingId == null) {
                response.put("success", false);
                response.put("message", "No booking found in session");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Booking booking = bookingRepository.findById(bookingId).orElse(null);
            if (booking == null) {
                response.put("success", false);
                response.put("message", "Booking not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Event event = booking.getEvent();
            String enteredOtp = otpData.get("otp");
            String result = otpService.verifyOtp(booking, enteredOtp);

            if ("OTP_VERIFIED".equals(result)) {
                booking.setOtpVerified(true);
                bookingRepository.save(booking);
                session.removeAttribute("bookingId");

                response.put("success", true);
                response.put("message", "OTP verified successfully");
                response.put("booking", booking);
                response.put("event", event);
                response.put("redirectUrl", "/confirmation");

                return ResponseEntity.ok(response);
            } else if ("OTP_EXPIRED".equals(result)) {
                bookingRepository.save(booking);
                response.put("success", false);
                response.put("message", "OTP has expired");
                response.put("expired", true);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            } else if ("MAX_ATTEMPTS_EXCEEDED".equals(result)) {
                bookingRepository.save(booking);
                response.put("success", false);
                response.put("message", "Maximum OTP attempts exceeded");
                response.put("maxAttemptsExceeded", true);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            } else if ("OTP_MISMATCH".equals(result)) {
                int remainingAttempts = 5 - booking.getOtpAttempts();
                bookingRepository.save(booking);
                response.put("success", false);
                response.put("message", "Invalid OTP. " + remainingAttempts + " attempts remaining");
                response.put("remainingAttempts", remainingAttempts);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            response.put("success", false);
            response.put("message", "OTP verification failed");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/otp/resend")
    public ResponseEntity<Map<String, Object>> resendOtp(HttpSession session) {
        try {
            Map<String, Object> response = new HashMap<>();
            Long bookingId = (Long) session.getAttribute("bookingId");

            if (bookingId == null) {
                response.put("success", false);
                response.put("message", "No booking found in session");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Booking booking = bookingRepository.findById(bookingId).orElse(null);
            if (booking == null) {
                response.put("success", false);
                response.put("message", "Booking not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Reset OTP attempts and generate new OTP
            booking.setOtpAttempts(0);
            otpService.createAndSendOtp(booking);
            bookingRepository.save(booking);

            response.put("success", true);
            response.put("message", "OTP resent to email");
            response.put("validitySeconds", otpService.getOtpValiditySeconds(booking));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // ==================== MY TICKETS ====================

    @GetMapping("/my-tickets")
    public ResponseEntity<Map<String, Object>> getMyTickets() {
        try {
            Map<String, Object> response = new HashMap<>();
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null || !authentication.isAuthenticated()) {
                response.put("success", false);
                response.put("message", "Not authenticated");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            String username = authentication.getName();
            User user = userRepository.findByUsername(username).orElse(null);

            if (user == null) {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Get bookings by email, ordered by booking time (most recent first)
            List<Booking> bookings = bookingRepository.findByEmailOrderByBookingTimeDesc(user.getEmail());

            response.put("success", true);
            response.put("bookings", bookings);
            response.put("username", username);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // ==================== AUTH ====================

    @GetMapping("/auth/user")
    public ResponseEntity<Map<String, Object>> getCurrentUser() {
        try {
            Map<String, Object> response = new HashMap<>();
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

            if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
                response.put("authenticated", false);
                return ResponseEntity.ok(response);
            }

            response.put("authenticated", true);
            response.put("username", authentication.getName());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("authenticated", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/auth/register")
    public ResponseEntity<Map<String, Object>> registerUser(@RequestBody User user) {
        try {
            Map<String, Object> response = new HashMap<>();

            if (userService.usernameExists(user.getUsername())) {
                response.put("success", false);
                response.put("message", "Username already exists");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            userService.registerUser(user);

            response.put("success", true);
            response.put("message", "Registration successful. Please login.");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
