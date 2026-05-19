module.exports = (req, res, next) => {
  // Simulate VPN Verification
  // In a real scenario, this might check the IP against a list of allowed VPN IP ranges
  // Here we just check for a custom header 'x-vpn-secure' == 'true'
  const vpnHeader = req.headers['x-vpn-secure'];

  if (vpnHeader !== 'true') {
    return res.status(403).json({ 
      error: 'VPN Required', 
      message: 'Access denied. Please connect to the secure enterprise VPN to process transactions.' 
    });
  }

  next();
};
