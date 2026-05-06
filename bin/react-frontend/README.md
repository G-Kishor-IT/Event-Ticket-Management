# Event Ticket Management - React Frontend

## Overview
This is a React-based frontend for the Event Ticket Management system. It consumes the existing Spring Boot backend APIs without modifying any backend code.

## Project Structure
```
react-frontend/
├── src/
│   ├── pages/
│   │   ├── EventList.jsx      # List all events
│   │   ├── EventDetails.jsx   # Event details page
│   │   ├── Booking.jsx        # Booking form
│   │   ├── OTPVerification.jsx# OTP verification
│   │   ├── Confirmation.jsx   # Booking confirmation
│   │   ├── MyTickets.jsx      # User's bookings
│   │   ├── Login.jsx          # Login page
│   │   └── Register.jsx       # Registration page
│   ├── components/
│   │   └── Navbar.jsx         # Navigation bar
│   ├── services/
│   │   └── api.js             # API service
│   ├── App.jsx                # Main app with routing
│   └── main.jsx               # Entry point
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## Features
✅ Event listing with search/filter
✅ Event details page
✅ Booking form with validation
✅ OTP verification
✅ User authentication (Login/Register)
✅ My Tickets page
✅ Responsive design
✅ Session-based authentication
✅ Error handling

## Installation & Setup

### 1. Install Dependencies
```bash
cd react-frontend
npm install
```

### 2. Development Server
```bash
npm run dev
```
The app will run on `http://localhost:3000` and proxy API calls to `http://localhost:8080`.

### 3. Build for Production
```bash
npm run build
```
Output: `src/main/resources/static/react-dist/`

## API Integration

### Key Endpoints Used
All endpoints include `credentials: "include"` for session authentication:

```
GET    /api/events                 # List events
GET    /api/event/{id}             # Event details
POST   /api/book                   # Create booking
GET    /api/otp/verify             # Get OTP data
POST   /api/otp/verify             # Verify OTP
POST   /api/otp/resend             # Resend OTP
GET    /api/my-tickets             # Get user bookings
GET    /api/auth/user              # Current user
POST   /api/auth/register          # Register user
POST   /login                      # Login
POST   /logout                     # Logout
```

## Authentication
- Uses Spring Security session-based authentication
- All API calls include `credentials: "include"` 
- Session maintained across requests
- Protected routes checked in Navbar component

## Styling
- Reuses existing `/css/style.css` from Thymeleaf
- No additional CSS required
- Fully responsive design

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Deployment
1. Build the React app: `npm run build`
2. Output goes to `src/main/resources/static/react-dist/`
3. Serve the built files from Spring Boot static resources
4. Configure Spring Boot to serve React app:
   - Option 1: Add route to serve `index.html` for all non-API routes
   - Option 2: Use a separate web server (Nginx)

## Key Implementation Notes

### Session Authentication
```javascript
fetch(url, {
  credentials: 'include',  // Critical for session auth
  headers: { 'Content-Type': 'application/json' }
})
```

### Form Submission
- Booking forms submit JSON data to REST API
- Error responses handled gracefully
- Success redirects to next step

### Navigation Flow
```
/ (EventList)
  ↓
/event/:id (EventDetails)
  ↓
/booking/:id (Booking)
  ↓
/otp-verification (OTPVerification)
  ↓
/confirmation (Confirmation)
  ↓
/my-tickets (MyTickets)
```

## Troubleshooting

### CORS Issues
If you see CORS errors, ensure backend has:
```java
@CrossOrigin(origins = "*", allowCredentials = "true")
```

### Session Not Persisting
Ensure cookies are enabled in browser. Check Network tab in DevTools to verify JSESSIONID cookie is sent.

### API Calls Failing
1. Check backend is running on `http://localhost:8080`
2. Verify proxy settings in `vite.config.js`
3. Check browser console for detailed error messages

## Environment Variables
Create `.env` file if needed (optional):
```
VITE_API_URL=http://localhost:8080
```

## Notes
- This is a frontend-only migration
- All backend logic remains unchanged
- Thymeleaf templates are preserved as fallback
- React can run independently or alongside Thymeleaf
