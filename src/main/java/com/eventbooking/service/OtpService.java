package com.eventbooking.service;

import com.eventbooking.model.Booking;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@Service
public class OtpService {

    @Autowired
    private MailService mailService;

    private static final int OTP_LENGTH = 6;
    private static final int OTP_VALIDITY_MINUTES = 2;
    private static final int MAX_OTP_ATTEMPTS = 5;

    /**
     * Validate email address format
     * @param email email to validate
     * @return true if valid
     * @throws IllegalArgumentException if invalid
     */
    private void validateEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email cannot be null or empty");
        }
        
        String trimmedEmail = email.trim().toLowerCase();
        
        // Improved regex - accepts all valid emails (gmail, yahoo, etc.)
        String emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
        if (!trimmedEmail.matches(emailRegex)) {
            throw new IllegalArgumentException("Invalid email format: " + trimmedEmail + ". Must contain @ and valid domain (e.g. gmail.com)");
        }
        
        // Additional checks
        if (trimmedEmail.length() > 254) {
            throw new IllegalArgumentException("Email too long: " + trimmedEmail);
        }
        
        System.out.println("✅ Email validated: " + trimmedEmail);
    }

    /**
     * Generate a random 6-digit OTP
     */
    public String generateOtp() {
        Random random = new Random();
        int otpNumber = 100000 + random.nextInt(900000);
        return String.valueOf(otpNumber);
    }

    /**
     * Create and send OTP for booking
     */
    public void createAndSendOtp(Booking booking) {
        String otp = generateOtp();
        
        // Store OTP in booking
        booking.setOtp(otp);
        booking.setOtpGeneratedTime(LocalDateTime.now());
        booking.setOtpAttempts(0);
        booking.setOtpVerified(false);
        
        // VALIDATE EMAIL BEFORE SENDING
        validateEmail(booking.getEmail());
        
        // DEBUG: Print OTP to console for testing
        System.out.println("========================================");
        System.out.println("🔐 OTP GENERATED FOR TESTING");
        System.out.println("========================================");
        System.out.println("📧 Email: " + booking.getEmail());
        System.out.println("🔐 OTP: " + otp);
        System.out.println("⏰ Valid for: " + OTP_VALIDITY_MINUTES + " minutes");
        System.out.println("========================================");
        
        // Send OTP via email
        mailService.sendOtpEmail(booking.getEmail(), otp, booking.getUserName());
    }

    /**
     * Verify OTP entered by user
     */
    public String verifyOtp(Booking booking, String userEnteredOtp) {
        // Check if OTP has expired
        if (!isOtpValid(booking.getOtpGeneratedTime())) {
            return "OTP_EXPIRED";
        }

        // Check if max attempts exceeded
        if (booking.getOtpAttempts() >= MAX_OTP_ATTEMPTS) {
            return "MAX_ATTEMPTS_EXCEEDED";
        }

        // Increment attempts
        booking.setOtpAttempts(booking.getOtpAttempts() + 1);

        // DEBUG: Print verification attempt
        System.out.println("========================================");
        System.out.println("🔐 OTP VERIFICATION ATTEMPT");
        System.out.println("========================================");
        System.out.println("📧 Email: " + booking.getEmail());
        System.out.println("🔑 Entered OTP: " + userEnteredOtp);
        System.out.println("🎯 Expected OTP: " + booking.getOtp());
        System.out.println("Attempt #: " + booking.getOtpAttempts() + "/" + MAX_OTP_ATTEMPTS);
        
        // Check if OTP matches
        if (booking.getOtp().equals(userEnteredOtp.trim())) {
            booking.setOtpVerified(true);
            System.out.println("✅ RESULT: OTP VERIFIED SUCCESSFULLY!");
            System.out.println("========================================");
            return "OTP_VERIFIED";
        }

        System.out.println("❌ RESULT: OTP MISMATCH");
        System.out.println("========================================");
        return "OTP_MISMATCH";
    }

    /**
     * Check if OTP is still valid (within validity period)
     */
    private boolean isOtpValid(LocalDateTime otpGeneratedTime) {
        if (otpGeneratedTime == null) {
            return false;
        }
        LocalDateTime expiryTime = otpGeneratedTime.plusMinutes(OTP_VALIDITY_MINUTES);
        return LocalDateTime.now().isBefore(expiryTime);
    }

    /**
     * Public validation method for controllers
     */
    public void validateEmailForBooking(Booking booking) {
        validateEmail(booking.getEmail());
    }
    
    /**
     * Get OTP validity time in seconds
     */
    public long getOtpValiditySeconds(Booking booking) {
        if (booking.getOtpGeneratedTime() == null) {
            return 0;
        }
        LocalDateTime expiryTime = booking.getOtpGeneratedTime().plusMinutes(OTP_VALIDITY_MINUTES);
        return java.time.temporal.ChronoUnit.SECONDS.between(LocalDateTime.now(), expiryTime);
    }

    /**
     * Resend OTP to user
     */
    public void resendOtp(Booking booking) {
        String newOtp = generateOtp();
        booking.setOtp(newOtp);
        booking.setOtpGeneratedTime(LocalDateTime.now());
        booking.setOtpAttempts(0);
        
        // VALIDATE EMAIL BEFORE SENDING
        validateEmail(booking.getEmail());
        
        // DEBUG: Print resend OTP
        System.out.println("========================================");
        System.out.println("🔐 OTP RESENT FOR TESTING");
        System.out.println("========================================");
        System.out.println("📧 Email: " + booking.getEmail());
        System.out.println("🔐 New OTP: " + newOtp);
        System.out.println("========================================");
        
        mailService.sendOtpEmail(booking.getEmail(), newOtp, booking.getUserName());
        System.out.println("✅ OTP resent successfully");
    }
}
