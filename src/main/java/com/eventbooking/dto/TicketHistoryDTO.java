package com.eventbooking.dto;

import com.eventbooking.model.Booking;
import java.util.List;

/**
 * DTO to separate current and past bookings for display
 */
public class TicketHistoryDTO {
    
    private List<Booking> currentTickets;  // Upcoming events
    private List<Booking> pastTickets;     // Past events
    
    public TicketHistoryDTO(List<Booking> currentTickets, List<Booking> pastTickets) {
        this.currentTickets = currentTickets;
        this.pastTickets = pastTickets;
    }
    
    public List<Booking> getCurrentTickets() {
        return currentTickets;
    }
    
    public void setCurrentTickets(List<Booking> currentTickets) {
        this.currentTickets = currentTickets;
    }
    
    public List<Booking> getPastTickets() {
        return pastTickets;
    }
    
    public void setPastTickets(List<Booking> pastTickets) {
        this.pastTickets = pastTickets;
    }
    
    public int getCurrentTicketCount() {
        return currentTickets != null ? currentTickets.size() : 0;
    }
    
    public int getPastTicketCount() {
        return pastTickets != null ? pastTickets.size() : 0;
    }
}
