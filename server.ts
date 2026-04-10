import "dotenv/config";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import express from "express";
import { cars } from "./src/schema";

const app = express();
const PORT = 8000;
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

const router = express.Router();

router.post("/cars", async (req, res) => {
  const { make, model, year, price } = req.body;

  if (!make || !model || !year || !price) {
    return res.status(400).json({
      error: "Please provide all the fields.",
    });
  }

  const [newCar] = await db.insert(cars).values({ make, model, year, price }).returning();
  res.status(201).json(newCar);
});

router.get("/cars", async (req, res) => {
  const allCars = await db.select().from(cars);

  res.json(allCars);
});

app.use(express.json());
app.use("/api/v1", router);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
