import jwt from "jsonwebtoken";

const isAuthenticated = async (req, res, next) => {
  try {
    const authHeader = req.headers?.authorization;
    let bearerToken = null;

    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
      const extracted = authHeader.slice(7).trim();
      if (extracted) {
        bearerToken = extracted;
      }
    }

    const token = req.cookies?.token || bearerToken;

    if (!token) {
      return res.status(401).json({
        message: "User not authenticated",
        success: false,
      });
    }

    const decode = jwt.verify(token, process.env.SECRET_KEY);
    if (!decode || !decode.userId) {
      return res.status(401).json({
        message: "Invalid token",
        success: false,
      });
    }

    req.id = decode.userId;
    return next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({
      message: "Invalid or expired token",
      success: false,
    });
  }
};

export default isAuthenticated;
