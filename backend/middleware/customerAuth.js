import jwt from "jsonwebtoken";

export default function customerAuth(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Customer authentication is required." });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.customerId) {
      return res.status(401).json({ message: "Invalid customer credentials." });
    }
    req.customerId = payload.customerId;
    return next();
  } catch {
    return res.status(401).json({ message: "Customer session is invalid or expired." });
  }
}
