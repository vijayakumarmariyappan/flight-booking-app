import { Router } from "express";
import destinations from "../data/destinations.js";

const router = Router();

router.get("/api/destinations/popular", (req, res) => {
  const sorted = [...destinations].sort((a, b) => b.bookingCount - a.bookingCount);
  const top5 = sorted.slice(0, 5).map(({ id, city, code, imageUrl, lowestPrice }) => ({
    id,
    city,
    code,
    imageUrl,
    lowestPrice,
  }));

  res.json({ count: top5.length, results: top5 });
});

export default router;
