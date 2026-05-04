# Watson Assistant Integration Guide

## Overview

This guide explains how to connect your IBM Watson Assistant chatbot to the EstateAI backend API.

---

## Step 1: Get Your Watson Credentials

1. Go to IBM Watson Assistant console
2. Navigate to your dialog/assistant
3. Click **Settings** → **API Details**
4. Copy these values:
   - **Integration ID**
   - **Service Instance ID**
   - **Region** (e.g., us-south)

---

## Step 2: Configure Backend

Update your `.env` file with Watson credentials:

```env
WATSON_INTEGRATION_ID=your-integration-id-here
WATSON_SERVICE_INSTANCE_ID=your-service-instance-id-here
WATSON_REGION=us-south
```

---

## Step 3: Set Up Webhook in Watson

### In Watson Assistant Console:

1. **Create Webhook:**
   - Go to **Manage** → **Webhooks**
   - Click **Create**

2. **Configure URL:**
   - **URL:** `http://localhost:3001/api/webhook/watson` (development)
   - For production: Use your deployed server URL
   - **Authentication:** None (for now)

3. **Set Headers (Optional):**
   ```
   Content-Type: application/json
   Authorization: Bearer your-api-token
   ```

4. **Save Webhook**

---

## Step 4: Using Webhook in Dialog

### In Your Dialog Node:

1. **Add an Action:**
   - In dialog node, select **Then assistant will respond**
   - Choose **Call a webhook**

2. **Configure Call:**
   - **Webhook name:** Select the webhook you created
   - **Method:** POST
   - **Timeout:** 30 seconds

3. **Send Parameters:**
   ```json
   {
     "input": {
       "text": "<? input.text ?>"
     },
     "context": {
       "user_id": "<? context.user_id ?>",
       "session_id": "<? context.session_id ?>"
     }
   }
   ```

4. **Use Response:**
   ```
   The business backend responded: 
   <? api_response.output.text ?>
   ```

---

## Step 5: Watson Intent Mapping

Map Watson intents to backend actions:

### Example Dialog Flow:

```
User: "Find me a 3 BHK in Chandigarh under 80 lakhs"
    ↓
Watson Intent: #search_property
    ↓
Webhook Call: POST /api/webhook/watson
    ↓
Backend: Parses query, searches database
    ↓
Backend Response: List of matching properties
    ↓
Watson: Formats and displays results to user
```

### Watson Dialog Node Configuration:

```yaml
Node: Search Properties
├── Trigger: #search_property
├── Actions:
│   └── Call webhook → /api/webhook/watson
└── Response:
    └── "I found {count} properties matching your criteria..."
```

---

## Step 6: Test the Integration

### Test via Watson Chat:

1. Open Watson chat widget
2. Type: `"Find 3 BHK in Chandigarh"`
3. Watson should call backend
4. Backend processes and returns results
5. Watson displays formatted response

### Test via cURL:

```bash
# Test backend webhook directly
curl -X POST http://localhost:3001/api/webhook/watson \
  -H "Content-Type: application/json" \
  -d '{
    "input": {"text": "Find 3 BHK in Chandigarh"},
    "context": {}
  }'
```

Expected response:
```json
{
  "success": true,
  "output": {
    "text": "I found 1 properties. Here are the top matches:\n📍 Luxury 3 BHK Apartment...",
    "context": {...}
  }
}
```

---

## Step 7: Advanced Features

### Custom Intent Handling

Update `routes/webhook.js` `routeToHandler()` function:

```javascript
function routeToHandler(query, context = {}) {
  // Your custom intent logic
  if (query.includes('emi') || query.includes('loan')) {
    return handleEMICalculation(query, context);
  }
  
  if (query.includes('schedule') || query.includes('visit')) {
    return handleVisitScheduling(query, context);
  }
  
  // ... more handlers
}
```

### Pass Context Between Calls

Save user context in Watson:

```javascript
// In Watson dialog:
{
  "context": {
    "user_id": "USER123",
    "preferences": {
      "city": "Chandigarh",
      "budget": "50-80 lakh"
    }
  }
}
```

Access in backend:

```javascript
function routeToHandler(query, context = {}) {
  const userPreferences = context.preferences || {};
  // Use preferences for smarter search
}
```

---

## Example: Complete Property Search Flow

### 1. Watson Dialog Node

```yaml
Node: Search Property
├── Condition: @search OR #property_search
├── User Input:
│   └── "Find a {bedrooms} BHK in {city} under {budget}"
├── Webhook Call:
│   └── POST /api/webhook/watson
└── Response:
    └── "I found {{properties.length}} properties matching your criteria"
```

### 2. Backend Processing

```javascript
// routes/webhook.js
function handlePropertySearch(query, context) {
  // Extract parameters
  const bedrooms = extractNumber(query, 'bhk');
  const city = extractCity(query);
  const budget = extractPrice(query);
  
  // Search database
  const properties = db.searchProperties({
    bedrooms,
    city,
    maxPrice: budget
  });
  
  // Format response
  return {
    text: formatPropertyList(properties),
    action: 'property_search',
    data: { properties }
  };
}
```

### 3. Display to User

Watson formats the response and shows:
- Property titles
- Prices
- Locations
- "View Details" button

---

## Step 8: Deploy to Production

### Update URLs:

```bash
# Development
WATSON_WEBHOOK_URL=http://localhost:3001/api/webhook/watson

# Production
WATSON_WEBHOOK_URL=https://your-domain.com/api/webhook/watson
```

### Update Watson Settings:

1. Go to Watson console
2. Update webhook URL to production URL
3. Add authentication if needed
4. Test with production data

---

## Best Practices

✅ **Do:**
- Keep webhook timeout within 30 seconds
- Return meaningful error messages
- Log all webhook calls
- Validate user input
- Cache frequently accessed data

❌ **Don't:**
- Execute long-running operations in webhook
- Store sensitive data in context
- Return raw database errors
- Trust only user input without validation
- Hardcode credentials

---

## Troubleshooting

### Webhook Not Calling Backend

1. Check webhook URL is correct
2. Verify backend is running: `curl http://localhost:3001/health`
3. Check firewall rules
4. Review Watson logs: **Manage** → **Logs**

### Backend Error Responses

Check backend logs:

```bash
# Terminal where backend is running
# Look for error messages
```

### Test Endpoint First

```bash
curl -X POST http://localhost:3001/api/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

Response:
```json
{"success": true, "message": "Webhook is working correctly"}
```

---

## Watson Payload Example

### Incoming Request from Watson:

```json
{
  "input": {
    "text": "Find a 3 BHK apartment in Chandigarh under 80 lakhs",
    "message_type": "text"
  },
  "context": {
    "global": {
      "session_id": "sess123",
      "user_id": "user456"
    },
    "skills": {
      "main skill": {
        "user_defined": {
          "city": "Chandigarh",
          "budget": 8000000
        }
      }
    }
  }
}
```

### Expected Response:

```json
{
  "success": true,
  "output": {
    "text": "I found matching properties... [property details]",
    "context": {
      "global": {
        "session_id": "sess123"
      },
      "skills": {
        "main skill": {
          "user_defined": {
            "lastSearch": "3 BHK Chandigarh"
          }
        }
      }
    }
  }
}
```

---

## API Actions Supported

Backend can handle these Watson actions:

| Action | Endpoint | Input | Output |
|--------|----------|-------|--------|
| `search_properties` | `/api/webhook/watson/actions` | filters | properties array |
| `calculate_emi` | `/api/webhook/watson/actions` | principal, rate, years | EMI amount |
| `verify_rera` | `/api/webhook/watson/actions` | reraNumber | verification status |
| `get_neighborhood` | `/api/webhook/watson/actions` | location | neighborhood score |
| `schedule_visit` | `/api/webhook/watson/actions` | property, visitor details | booking confirmation |

---

## Example Watson Dialog JSON

```json
{
  "type": "event_handler",
  "event_name": "focus",
  "handler": "user_defined",
  "system_action": "call_webhook",
  "webhook": {
    "name": "EstateAI Backend",
    "body": {
      "input": {
        "text": "Find me a property"
      },
      "context": {}
    }
  }
}
```

---

## Support

- Watson Docs: https://cloud.ibm.com/docs/watson-assistant
- Backend Docs: See README.md
- Test webhook: POST `/api/webhook/test`

---

**Your EstateAI chatbot is now connected to the backend! 🤖🏡**
