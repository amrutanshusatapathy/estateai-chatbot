# EstateAI Backend - Quick Start Guide

## ✅ Server Running!

Your EstateAI backend is now live on **http://localhost:3001**

---

## 🚀 Test the API

### 1. Check Health Status
```bash
curl http://localhost:3001/health
```

### 2. Get All Properties
```bash
curl http://localhost:3001/api/properties
```

### 3. Search Properties (Natural Language)
```bash
curl "http://localhost:3001/api/properties/search?query=3%20BHK%20under%2080%20lakhs%20in%20Chandigarh"
```

### 4. Calculate EMI
```bash
curl -X POST http://localhost:3001/api/emi/calculate \
  -H "Content-Type: application/json" \
  -d '{"principal":5000000, "annualRate":7.3, "tenureYears":20}'
```

### 5. Compare Bank Rates
```bash
curl -X POST http://localhost:3001/api/emi/compare-banks \
  -H "Content-Type: application/json" \
  -d '{"principal":5000000, "tenureYears":20}'
```

### 6. Get Neighborhood Info
```bash
curl "http://localhost:3001/api/neighborhood/Sector%2022,%20Chandigarh"
```

### 7. Get Neighborhood Score
```bash
curl "http://localhost:3001/api/neighborhood/Sector%2022,%20Chandigarh/score"
```

### 8. Verify RERA Registration
```bash
curl "http://localhost:3001/api/rera/verify/RERA%2FCH%2FP-123%2F456"
```

### 9. Schedule a Property Visit
```bash
curl -X POST http://localhost:3001/api/visits/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "propertyId": "prop_001",
    "visitorName": "John Doe",
    "visitorEmail": "john@example.com",
    "visitorPhone": "+91-9876543210",
    "preferredDate": "2024-06-15",
    "preferredTime": "14:00",
    "numberOfPeople": 2
  }'
```

### 10. Register User
```bash
curl -X POST http://localhost:3001/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91-9876543210",
    "password": "password123",
    "city": "Chandigarh"
  }'
```

---

## 📚 API Endpoints Summary

| Category | Endpoint | Method | Purpose |
|----------|----------|--------|---------|
| **Health** | `/health` | GET | Server status |
| **Properties** | `/api/properties` | GET | List all properties |
| | `/api/properties/search` | GET | Search with natural language |
| | `/api/properties/:id` | GET | Get property details |
| **EMI** | `/api/emi/calculate` | POST | Calculate EMI |
| | `/api/emi/compare-banks` | POST | Compare bank rates |
| | `/api/emi/affordability` | POST | Calculate affordability |
| **Neighborhood** | `/api/neighborhood/:location` | GET | Get neighborhood info |
| | `/api/neighborhood/:location/score` | GET | Get neighborhood score |
| **RERA** | `/api/rera/verify/:number` | GET | Verify RERA |
| | `/api/rera/developer/:name` | GET | Check developer |
| **Visits** | `/api/visits/schedule` | POST | Schedule visit |
| | `/api/visits` | GET | Get all visits |
| | `/api/visits/:id/confirm` | PUT | Confirm visit |
| **Users** | `/api/users/register` | POST | Register user |
| | `/api/users/login` | POST | Login user |
| | `/api/users/:id` | GET | Get profile |

---

## 🔧 Configuration

### .env Variables

```env
PORT=3001                          # Server port
NODE_ENV=development               # Environment

# Watson
WATSON_INTEGRATION_ID=             # From Watson deployment
WATSON_SERVICE_INSTANCE_ID=        # From Watson deployment
WATSON_REGION=us-south             # Watson region

# Banks
BANK_RATE_SBI=7.3                  # Annual interest rate
BANK_RATE_HDFC=7.2
BANK_RATE_ICICI=7.5
```

---

## 📖 Sample Responses

### Property Search Response
```json
{
  "success": true,
  "data": [
    {
      "id": "prop_001",
      "title": "Luxury 3 BHK Apartment",
      "price": 7800000,
      "location": "Sector 22, Chandigarh",
      "bedrooms": 3,
      "bathrooms": 2,
      "area": 1450,
      "rating": 4.8
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "pages": 1
  }
}
```

### EMI Response
```json
{
  "success": true,
  "data": {
    "emi": 38567,
    "monthlyEMI": "₹38,567",
    "totalPayment": 9257088,
    "totalInterest": 4257088,
    "principal": 5000000,
    "annualRate": 7.3,
    "tenureYears": 20,
    "months": 240
  }
}
```

### Neighborhood Score
```json
{
  "success": true,
  "data": {
    "location": "Sector 22, Chandigarh",
    "overallScore": 4.6,
    "categoryScores": {
      "education": 5,
      "healthcare": 5,
      "shopping": 4,
      "transport": 4,
      "recreation": 4,
      "dining": 5
    },
    "recommendation": "Excellent neighborhood - highly recommended"
  }
}
```

---

## 🔐 Frontend Integration

### Example: Connect from Frontend

```javascript
// Property Search
const response = await fetch('http://localhost:3001/api/properties/search?query=3 BHK in Chandigarh', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' }
});
const data = await response.json();
console.log(data.data); // Array of matching properties

// EMI Calculator
const emiResponse = await fetch('http://localhost:3001/api/emi/calculate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    principal: 5000000,
    annualRate: 7.3,
    tenureYears: 20
  })
});
const emi = await emiResponse.json();
console.log(emi.data.monthlyEMI); // "₹38,567"

// Property Visit Booking
const visitResponse = await fetch('http://localhost:3001/api/visits/schedule', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    propertyId: 'prop_001',
    visitorName: 'John Doe',
    visitorEmail: 'john@example.com',
    visitorPhone: '+91-9876543210',
    preferredDate: '2024-06-15',
    preferredTime: '14:00'
  })
});
const visit = await visitResponse.json();
console.log(visit.data); // Scheduled visit details
```

---

## 🎯 Common Use Cases

### 1️⃣ User Searches for Property
```bash
# Frontend sends this
curl "http://localhost:3001/api/properties/search?query=2 BHK rent in Ludhiana"

# Backend returns matching properties
```

### 2️⃣ User Calculates Affordability
```bash
# User provides income
curl -X POST http://localhost:3001/api/emi/affordability \
  -d '{"monthlyIncome": 100000, "annualRate": 7.5, "tenureYears": 20}'

# Backend calculates max property price they can afford
```

### 3️⃣ User Checks Neighborhood
```bash
# User wants to know about a location
curl "http://localhost:3001/api/neighborhood/Aerocity,%20Mohali/score"

# Backend returns neighborhood scores and recommendations
```

### 4️⃣ User Verifies Property Legality
```bash
# User provides RERA number
curl "http://localhost:3001/api/rera/verify/RERA/CH/P-123/456"

# Backend confirms if property is legally registered
```

### 5️⃣ User Schedules Site Visit
```bash
# User books a property visit
curl -X POST http://localhost:3001/api/visits/schedule \
  -d '{"propertyId": "prop_001", "visitorName": "...", ...}'

# Backend confirms booking and sends confirmation email
```

---

## 🧪 Testing with Postman/Insomnia

1. Import the API endpoints into Postman
2. Create collection with folders for each category (Properties, EMI, RERA, etc.)
3. Add environment variable: `base_url = http://localhost:3001`
4. Use `{{base_url}}/api/...` in requests

---

## 📞 Watson Assistant Integration

### Connect Watson to Backend

1. **In Watson Assistant:**
   - Go to Settings → Webhooks
   - Add URL: `http://localhost:3001/api/webhook/watson`
   - Method: POST
   - Timeout: 30s

2. **In Dialog:**
   - Add action to call webhook
   - Watson will send user query to backend
   - Backend processes and returns response

3. **Test:**
   ```bash
   curl -X POST http://localhost:3001/api/webhook/watson \
     -H "Content-Type: application/json" \
     -d '{"input": {"text": "Find 3 BHK in Chandigarh"}}'
   ```

---

## 🐛 Troubleshooting

### Port 3001 Already in Use
```powershell
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### Module Not Found Error
```bash
npm install
```

### Watson Not Responding
- Check `.env` configuration
- Verify WATSON_INTEGRATION_ID is correct
- Test with `/webhook/test` endpoint

---

## 📊 Database & Storage

Currently using **in-memory storage** for demo:
- Properties are stored in memory
- Visit bookings are stored in memory
- User data is stored in memory

**For Production:**
- Connect to MongoDB or PostgreSQL
- Update `config/database.js` with database queries
- Implement proper user authentication with JWT

---

## 🚀 Next Steps

1. ✅ Backend is running (**DONE**)
2. 📱 Deploy frontend using the estateai.html file
3. 🔗 Connect frontend to backend via API calls
4. 🤖 Configure Watson Assistant to use webhooks
5. 🔐 Set up authentication and authorization
6. 📦 Deploy to production (Heroku, AWS, etc.)

---

## 📞 Support

- Full API docs: See `README.md`
- Test all endpoints: Start with `/health`
- Backend logs: Check terminal output

**Your Real Estate Chatbot Backend is Ready to Go! 🏡**
