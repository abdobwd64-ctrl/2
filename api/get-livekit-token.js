const { AccessToken } = require('livekit-server-sdk');

module.exports = async (req, res) => {
  // تفعيل CORS للسماح بالاتصال من موقعك
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { room, identity } = req.query;

  if (!room || !identity) {
    return res.status(400).json({ error: 'room and identity parameters are required' });
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;

  if (!apiKey || !apiSecret) {
    return res.status(500).json({ 
      error: 'LiveKit credentials are not configured on Vercel environment variables' 
    });
  }

  try {
    // إنشاء الـ Token بهوية المستخدم الفريدة
    const at = new AccessToken(apiKey, apiSecret, {
      identity: identity.trim(),
    });

    at.addGrant({
      roomJoin: true,
      room: room.trim(),
      canPublish: true,
      canPublishData: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();
    return res.status(200).json({ token });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
