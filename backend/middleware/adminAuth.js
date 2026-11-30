import jwt from "jsonwebtoken";

export default function adminAuth(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Administrator authentication is required." });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "admin" || !payload.adminId) {
      return res.status(401).json({ message: "Invalid administrator credentials." });
    }
    req.adminId = payload.adminId;
    return next();
  } catch {
    return res.status(401).json({ message: "Administrator session is invalid or expired." });
  }
}
