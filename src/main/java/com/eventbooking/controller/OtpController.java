package com.eventbooking.controller;

import com.eventbooking.model.Booking;
import com.eventbooking.model.Event;
import com.eventbooking.repository.BookingRepository;
import com.eventbooking.repository.EventRepository;
import com.eventbooking.service.BookingService;
import com.eventbooking.service.OtpService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/otp")
public class OtpController {

    @Autowired
    private OtpService otpService;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EventRepository eventRepository;

    /**
     * Show OTP verification page
     */
    @GetMapping("/verify")
    public String showOtpVerificationPage(HttpSession session, Model model) {
        // Get booking ID from session and retrieve from database
        Long bookingId = (Long) session.getAttribute("bookingId");

        if (bookingId == null) {
            return "redirect:/";
        }

        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null) {
            return "redirect:/";
        }

        Event event = booking.getEvent();
        if (event == null) {
            return "redirect:/";
        }

        // Debug logs for OTP verification
        System.out.println("Stored OTP: " + booking.getOtp());
        System.out.println("Generated Time: " + booking.getOtpGeneratedTime());

        // Calculate OTP validity time
        long validitySeconds = otpService.getOtpValiditySeconds(booking);

        model.addAttribute("booking", booking);
        model.addAttribute("event", event);
        model.addAttribute("validitySeconds", Math.max(0, validitySeconds));
        model.addAttribute("message", (String) session.getAttribute("otpMessage"));

        // Clear the message after displaying
        session.removeAttribute("otpMessage");

        return "otp-verification";
    }

    /**
     * Verify OTP and complete booking
     */
    @PostMapping("/verify")
    public String verifyOtp(
            @RequestParam String otp,
            HttpSession session,
            Model model,
            RedirectAttributes redirectAttributes) {

        // Get booking ID from session and retrieve from database
        Long bookingId = (Long) session.getAttribute("bookingId");

        if (bookingId == null) {
            return "redirect:/";
        }

        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null) {
            return "redirect:/";
        }

        Event event = booking.getEvent();
        if (event == null) {
            return "redirect:/";
        }

        // Debug logs for OTP verification
        System.out.println("Stored OTP: " + booking.getOtp());
        System.out.println("Entered OTP: " + otp);
        System.out.println("Generated Time: " + booking.getOtpGeneratedTime());

        // Verify OTP using database object
        String result = otpService.verifyOtp(booking, otp);

        if ("OTP_VERIFIED".equals(result)) {
            // OTP is correct - Update booking and save to database
            booking.setOtpVerified(true);
            bookingRepository.save(booking);

            // CRITICAL FIX: Complete the booking (decrement event tickets, send email)
            System.out.println("[OTP] OTP verified. Completing booking ID: " + booking.getId() + " for event ID: " + event.getId());
            bookingService.completeBooking(event.getId(), booking);

            // Clear session data
            session.removeAttribute("bookingId");

            // Store booking for confirmation page
            redirectAttributes.addFlashAttribute("bookingConfirmed", booking);
            redirectAttributes.addFlashAttribute("remainingTickets", 
                event.getAvailableTickets());

            System.out.println("[OTP] Booking completed successfully");
            return "redirect:/confirmation";
        } else if ("OTP_EXPIRED".equals(result)) {
            // Save updated attempts to database
            bookingRepository.save(booking);
            session.setAttribute("otpMessage", "OTP has expired! Please request a new OTP.");
            return "redirect:/otp/verify";
        } else if ("MAX_ATTEMPTS_EXCEEDED".equals(result)) {
            // Save updated attempts to database
            bookingRepository.save(booking);
            session.setAttribute("otpMessage", "Maximum OTP attempts exceeded! Please request a new OTP.");
            return "redirect:/otp/verify";
        } else if ("OTP_MISMATCH".equals(result)) {
            int remainingAttempts = 5 - booking.getOtpAttempts();
            // Save updated attempts to database
            bookingRepository.save(booking);
            session.setAttribute("otpMessage", 
                "Invalid OTP! " + remainingAttempts + " attempts remaining.");
            return "redirect:/otp/verify";
        }

        model.addAttribute("event", event);
        model.addAttribute("error", "Booking failed. Please try again.");
        return "redirect:/otp/verify";
    }

    /**
     * Resend OTP
     */
    @PostMapping("/resend")
    public String resendOtp(HttpSession session, RedirectAttributes redirectAttributes) {
        // Get booking ID from session and retrieve from database
        Long bookingId = (Long) session.getAttribute("bookingId");

        if (bookingId == null) {
            return "redirect:/";
        }

        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null) {
            return "redirect:/";
        }

        // Resend OTP and save to database
        otpService.resendOtp(booking);
        bookingRepository.save(booking);

        session.setAttribute("otpMessage", "New OTP has been sent to your email!");

        return "redirect:/otp/verify";
    }

    /**
     * Cancel OTP verification (go back to booking)
     */
    @PostMapping("/cancel")
    public String cancelOtp(HttpSession session) {
        // Clear correct session attributes
        session.removeAttribute("bookingId");
        session.removeAttribute("otpMessage");
        return "redirect:/";
    }
}
