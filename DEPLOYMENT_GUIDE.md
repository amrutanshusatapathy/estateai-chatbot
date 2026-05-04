# EstateAI - Deployment Guide

## 🚀 Current Status

- **Backend API:** Running on `http://localhost:8000`
- **Frontend:** Ready in `/public/index.html`
- **Watson Webhook:** `https://demise-pang-quicksand.ngrok-free.dev/api/agent/process`

---

## Step 1: Get Watson Assistant Credentials

1. Go to [IBM Watson Assistant](https://cloud.ibm.com/services/assistant)
2. Create/Open your assistant
3. Go to **Integrations** → **Web Chat**
4. Copy these values:
   - `Integration ID`
   - `Service Instance ID`
   - `Region` (e.g., us-south, eu-de, etc.)

5. Update `public/index.html`:
   ```javascript
   const WATSON_INTEGRATION_ID = 'YOUR_ID_HERE';
   const WATSON_SERVICE_INSTANCE_ID = 'YOUR_SERVICE_INSTANCE_ID_HERE';
   const WATSON_REGION = 'us-south';
   ```

---

## Step 2: Configure Webhook in Watson

1. In Watson Assistant, go to **Integrations** → **Webhooks**
2. Add URL: `https://YOUR_DOMAIN.com/api/agent/process`
   - For local testing: `https://demise-pang-quicksand.ngrok-free.dev/api/agent/process`
3. Set **Method:** POST
4. Enable webhook in your dialog nodes

---

## Step 3: Update Backend Configuration

Edit `.env`:
```env
PORT=8000
NODE_ENV=production
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
WATSON_INTEGRATION_ID=your_integration_id
WATSON_SERVICE_INSTANCE_ID=your_service_instance_id
```

---

## Step 4: Deployment Options

### Option A: Deploy on Heroku (Free)

1. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
2. Login to Heroku:
   ```bash
   heroku login
   ```
3. Create app:
   ```bash
   heroku create estateai-backend
   ```
4. Set environment variables:
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set WATSON_INTEGRATION_ID=your_id
   ```
5. Deploy:
   ```bash
   git push heroku main
   ```
6. Get production URL:
   ```bash
   heroku open
   ```
   Your backend will be at: `https://estateai-backend.herokuapp.com`

### Option B: Deploy on Railway (Recommended)

1. Go to https://railway.app
2. Create new project
3. Deploy from GitHub
4. Set environment variables in dashboard
5. Get production URL instantly

### Option C: Deploy on Render

1. Go to https://render.com
2. Connect GitHub repo
3. Select Node.js
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables
7. Deploy

### Option D: Deploy Frontend on Vercel/Netlify

**Frontend Only:**
1. Push `/public` folder to GitHub
2. Go to Vercel.com or Netlify.com
3. Import repository
4. Set root directory: `/public`
5. Deploy (automatic on every push)

**Full Stack on AWS/Azure:**
1. Use Docker (see Dockerfile below)
2. Deploy to AWS EC2, Lambda, or Container Service
3. Use CDN (CloudFront, Azure CDN)

---

## Step 5: Use Production URLs

After deployment, update:

1. **Watson Webhook URL** → `https://yourdomain.com/api/agent/process`
2. **Frontend** → `https://yourfrontend.com`
3. **CORS Origins** → Add your frontend domain

---

## Step 6: Monitor & Logs

### Check logs on different platforms:

**Heroku:**
```bash
heroku logs --tail
```

**Railway:**
Dashboard → Logs tab

**Render:**
Dashboard → Logs

---

## Testing Deployment

```bash
# Test API health
curl https://yourdomain.com/health

# Test agent endpoint
curl -X POST https://yourdomain.com/api/agent/process \
  -H "Content-Type: application/json" \
  -d '{"query":"Find 2BHK in Delhi under 50L"}'

# Test Watson endpoint
curl https://yourdomain.com/api/webhook/test
```

---

## Production Checklist

- [ ] Watson credentials configured in frontend
- [ ] Backend webhook URL updated in Watson
- [ ] Environment variables set (.env configured)
- [ ] CORS origins whitelisted
- [ ] Database connections working
- [ ] Error logging configured
- [ ] SSL certificates installed
- [ ] Nginx reverse proxy configured (if needed)
- [ ] Monitoring & alerts set up
- [ ] Backup strategy in place

---

## Troubleshooting

**Watson Chat not showing:**
- Check credentials in `public/index.html`
- Open browser console (F12) for errors
- Verify CORS settings

**API 404 errors:**
- Verify endpoint URLs
- Check webhook URL in Watson

**Webhook not responding:**
- Test locally first: `localhost:8000/api/agent/process`
- Check ngrok/backend is running
- Verify response format matches Watson requirement

---

## Next Steps

1. Deploy backend
2. Deploy frontend
3. Test Watson integration
4. Set up monitoring
5. Configure custom domain (optional)

**Support:** Check backend logs and Watson chat logs for debugging.
