# 🚀 Travel Sathi — Indian Transport Ticketing System
Travel Sathi is a full-stack web application that simulates a real-world transport ticket booking platform.  
It allows users to book Bus, Train, and Flight tickets through a complete booking workflow including authentication, trip planning, passenger management, payment simulation, and ticket generation.


## 📌 Project Overview
This project is designed to demonstrate end-to-end web development skills, covering:
- Frontend UI/UX design
- Application logic handling (backend-like functionality)
- Data management (database simulation)
- Real-world booking system workflow
The system provides a seamless user experience from login to ticket generation.


## ✨ Features
- 🔐 User Authentication (Login / Signup / Guest Mode)
- 🚌 Multi-Transport Booking (Bus, Train, Flight)
- 📍 Trip Planning (Source, Destination, Date, Passengers)
- 🎟️ Dynamic Ticket Generation (PNR, price, seat allocation)
- 👨‍👩‍👧 Passenger Details Management
- 💳 Payment Simulation (UPI, Cards, Netbanking, Wallet)
- 📄 Ticket Generation with PDF Download
- 🔳 QR Code Integration for Ticket Verification
- 🔁 Return Ticket Booking
- ❌ Booking Cancellation
- 🎨 Modern UI with Glassmorphism and Animations

## 🧠 System Workflow
User Authentication
↓
Vehicle Selection
↓
Trip Details Input
↓
Available Ticket Options
↓
Booking Confirmation
↓
Passenger Details Entry
↓
Payment Processing (Simulated)
↓
Final Ticket Generation
↓
PDF Download with QR Code

## 🛠️ Tech Stack

### Frontend
- HTML
- CSS (Glassmorphism + Animations)
- JavaScript (DOM manipulation, event handling)

### Libraries & Tools
- Lottie (Animations)
- htmlcanvas (UI to image conversion)
- jsPDF (PDF generation)
- QRCode.js (QR code generation)

### Backend Logic (Simulated)
- JavaScript-based state management
- Booking data handling using objects
- Dynamic ticket generation logic

### Database (Simulated)
- In-memory data storage using JavaScript objects
- Handles:
  - User data
  - Booking details
  - Passenger information

## ⚙️ Key Functionalities
### 1. User Management
- Supports login, signup, and guest access
- Stores user session data during runtime

### 2. Ticket Generation System
- Generates unique PNR numbers
- Randomized pricing logic
- Automatic seat allocation

### 3. Booking Management
- Stores complete booking details:
  - Route
  - Date
  - Passengers
  - Seats
  - Payment status

### 4. Payment Simulation
- Simulates multiple payment methods
- Updates booking status as "PAID"

### 5. PDF Ticket Generation
- Converts ticket UI into downloadable PDF
- Embeds QR code with booking details

## 🔮 Future Enhancements
- Real backend integration (Node.js / Express)
- Database integration (MongoDB / SQL)
- Secure authentication (JWT / OAuth)
- Real payment gateway (Razorpay / Stripe)
- Booking history and user dashboard


## ⭐ Conclusion
This project demonstrates:
- Full-stack development concepts
- Strong UI/UX design skills
- Real-world application flow implementation
- Problem-solving using JavaScript

It reflects the ability to build scalable and user-friendly web applications.