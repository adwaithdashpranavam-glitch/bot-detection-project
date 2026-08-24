const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON
app.use(express.json());

// ===== BOT DETECTION: User-Agent Validation =====
function isSuspiciousBot(req) {
  const ua = req.get('user-agent');
  
  // List of bot patterns to block
  const botPatterns = [
    /bot/i,
    /crawler/i,
    /scraper/i,
    /curl/i,
    /wget/i,
    /spider/i,
    /python/i,
    /java(?!script)/i,
  ];
  
  // If no user-agent header, likely a bot
  if (!ua) {
    return true;
  }
  
  // Check if user-agent matches bot patterns
  return botPatterns.some(pattern => pattern.test(ua));
}

// Middleware to check for bots
app.use((req, res, next) => {
  const isBotRequest = isSuspiciousBot(req);
  
  // Log the request for debugging
  console.log(`
📍 New Request:
   Method: ${req.method}
   Path: ${req.path}
   User-Agent: ${req.get('user-agent') || 'NONE (Likely Bot)'}
   Is Bot?: ${isBotRequest ? '🚫 YES' : '✅ NO'}
  `);
  
  if (isBotRequest) {
    return res.status(403).json({
      error: 'Access Denied',
      message: 'Bot or automated tool detected. Human access required.',
      details: {
        userAgent: req.get('user-agent') || 'NOT PROVIDED',
        timestamp: new Date().toISOString(),
      },
    });
  }
  
  next();
});

// ===== ROUTES =====

// Health check endpoint (no bot check needed for this demo)
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Protected endpoint - only humans allowed
app.get('/api/data', (req, res) => {
  res.json({
    success: true,
    message: 'You are a human! Here is your data.',
    data: {
      id: 1,
      title: 'Secret Data',
      content: 'This is protected content only for humans.',
    },
  });
});

// Another protected endpoint
app.post('/api/submit', (req, res) => {
  res.json({
    success: true,
    message: 'Form submitted successfully!',
    receivedData: req.body,
  });
});

// Test endpoint to show your user-agent
app.get('/api/check-useragent', (req, res) => {
  res.json({
    userAgent: req.get('user-agent'),
    isBotLikely: isSuspiciousBot(req),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist.',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Bot Detection Server Started! 🚀     ║
╠════════════════════════════════════════╣
║  Server: http://localhost:${PORT}           ║
║  Bot Detection: User-Agent Validation  ║
╚════════════════════════════════════════╝
  `);
});
