package com.eventbooking.service;

import com.eventbooking.model.Booking;
import com.eventbooking.model.Event;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
public class MailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    @Value("${app.mail.name}")
    private String mailName;

    /**
     * Send booking confirmation email
     */
    public void sendBookingConfirmation(Booking booking, Event event) {
        try {
            System.out.println("========================================");
            System.out.println("📧 PREPARING BOOKING CONFIRMATION EMAIL");
            System.out.println("========================================");
            System.out.println("From: " + fromEmail);
            System.out.println("To: " + booking.getEmail());
            System.out.println("Event: " + event.getName());
            System.out.println("========================================");
            
            SimpleMailMessage message = new SimpleMailMessage();
            
            message.setFrom(fromEmail + " (" + mailName + ")");
            message.setTo(booking.getEmail());
            message.setSubject("✅ Booking Confirmation - " + event.getName());
            
            // Format booking time
            String bookingTime = booking.getBookingTime().format(
                DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss")
            );
            
            // Build email body
            String emailBody = String.format(
                "Hello %s,\n\n" +
                "Thank you for booking your ticket with EventSphere!\n\n" +
                "====== BOOKING DETAILS ======\n" +
                "Booking ID: #EVT-%d\n" +
                "Event Name: %s\n" +
                "Department: %s\n" +
                "Date: %s\n" +
                "Time: %s\n" +
                "Venue: %s\n" +
                "Number of Tickets: %d\n" +
                "Ticket Price: ₹%.2f\n" +
                "Total Amount: ₹%.2f\n" +
                "Booking Time: %s\n" +
                "==============================\n\n" +
                "Please keep this email for your reference. You will need your Booking ID at the event entrance.\n\n" +
                "For any queries, please contact support@eventsphere.com\n\n" +
                "Best regards,\n" +
                "EventSphere Team",
                
                booking.getUserName(),
                booking.getId() + 1000,
                event.getName(),
                booking.getDepartment(),
                event.getDate(),
                event.getTime(),
                event.getVenue(),
                booking.getNumberOfTickets(),
                event.getTicketPrice(),
                booking.getTotalAmount(),
                bookingTime
            );
            
            message.setText(emailBody);
            
            System.out.println("📤 Sending booking confirmation email...");
            mailSender.send(message);
            
            System.out.println("✅ Booking confirmation email sent successfully to: " + booking.getEmail());
            System.out.println("========================================");
        } catch (Exception e) {
            System.err.println("❌ Error sending booking confirmation email: " + e.getMessage());
            e.printStackTrace();
            // Don't throw exception - booking should still complete even if email fails
        }
    }

    /**
     * Send OTP verification email
     */
    public void sendOtpEmail(String email, String otp, String userName) {
        try {
            // DEFENSIVE: Trim and validate email
            String safeEmail = email.trim();
            
            System.out.println("========================================");
            System.out.println("📧 PREPARING TO SEND OTP EMAIL");
            System.out.println("========================================");
            System.out.println("From: " + fromEmail);
            System.out.println("Safe To: " + safeEmail);
            System.out.println("OTP: " + otp);
            System.out.println("User: " + userName);
            System.out.println("========================================");
            
            SimpleMailMessage message = new SimpleMailMessage();
            
            message.setFrom(fromEmail + " (" + mailName + ")");
            message.setTo(safeEmail);
            message.setSubject("🔐 Your OTP Verification Code - EventSphere");
            
            String emailBody = String.format(
                "Hello %s,\n\n" +
                "Your One-Time Password (OTP) for booking verification is:\n\n" +
                "🔐 OTP: %s\n\n" +
                "This OTP is valid for 2 minutes. Do not share it with anyone.\n\n" +
                "If you didn't request this OTP, please ignore this email.\n\n" +
                "Best regards,\n" +
                "EventSphere Security Team",
                userName,
                otp
            );
            
            message.setText(emailBody);
            
            // Debug: Print mail sender info
            System.out.println("📤 Sending OTP email via Spring Mail...");
            System.out.println("MailSender class: " + mailSender.getClass().getName());
            mailSender.send(message);
            
            System.out.println("✅ OTP Email sent successfully to: " + email);
            System.out.println("========================================");
        } catch (Exception e) {
            System.err.println("❌ Error sending OTP email: " + e.getMessage());
            System.err.println("❌ Full stack trace:");
            e.printStackTrace();
            System.err.println("========================================");
            // Throw to ensure OTP failure is visible
            throw new RuntimeException("Failed to send OTP email - check console for details", e);
        }
    }
}
