import jwt from "jsonwebtoken";

export default function riderAuth(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Rider authentication is required." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "rider" || !payload.riderId) {
      return res.status(401).json({ message: "Invalid rider credentials." });
    }

    req.riderId = payload.riderId;
    return next();
  } catch {
    return res.status(401).json({ message: "Rider session is invalid or expired." });
  }
}
