const jwt = require("jsonwebtoken");

const fetchUser = (req, res, next) =>
{
  const JWT_SECRET = 'msnaggenhfeh';
  const token = req.header("Authorization");

  if(!token)
     return res.status(400).json({msg : "Access denied. No token provided."})

  try {

    const data = jwt.verify(token, JWT_SECRET )

    // Attach user data to the request 
    req.user = data.user
    next()
    
  } catch (error) {
    
  }
}

module.exports = fetchUser