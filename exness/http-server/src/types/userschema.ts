import { z } from "zod";

export const credentialSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(20),
});

export const tradeSchema = z.object({
  asset: z.enum(["BTC", "ETH", "SOL"]),
  type: z.enum(["buy", "sell"]),
  margin: z.number().positive(),
  leverage: z.enum(["1", "5", "10", "20", "100"]).transform(Number),

  takeProfit: z.number().positive().optional(),
  stopLoss: z.number().positive().optional(),
});
