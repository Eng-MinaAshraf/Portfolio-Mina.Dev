module.exports = async (req, res) => {
  const token = process.env.VERCEL_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;

  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (!token || !projectId) {
    // Return safe fallback/mock data if environment variables are not yet configured
    // This allows the admin panel UI to be tested immediately without breaking.
    return res.status(200).json({
      pageviews: 13420,
      visitors: 8902,
      cvDownloads: 342,
      demoClicks: 1105,
      status: 'mock_data',
      message: 'Configure VERCEL_TOKEN and VERCEL_PROJECT_ID in Vercel Dashboard to see real data.'
    });
  }

  try {
    // IMPORTANT: Vercel's Web Analytics API is currently in Beta / GraphQL mostly for dashboard,
    // but a common pattern is to use the Vercel REST API or custom events.
    // If you have a specific endpoint from Vercel, put it here.
    const response = await fetch(`https://api.vercel.com/v1/projects/${projectId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to fetch from Vercel API' });
    }

    const data = await response.json();
    
    // Example parsing (you would adapt this to the actual Vercel Analytics response structure)
    res.status(200).json({
      pageviews: data.pageviews || 0,
      visitors: data.visitors || 0,
      cvDownloads: data.cvDownloads || 0,
      demoClicks: data.demoClicks || 0,
      status: 'live'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
