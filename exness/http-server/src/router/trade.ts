import { Router } from "express";
import { usermiddleware } from "../middleware";
import { CLOSEORDERS, ORDERS, PRICESTORE, USERS } from "../data";
import { tradeSchema } from "../types/userschema";
import { v4 as uuidv4 } from "uuid";
import { closeOrder } from "../utils/tradeUtils";

export const tradeRouter = Router();

/* =====================================================
   CREATE TRADE
===================================================== */
tradeRouter.post("/", usermiddleware, async (req, res) => {
    try {
        const parsed = tradeSchema.safeParse(req.body);

        if (!parsed.success) {
            return res.status(400).json({
                message: "Incorrect inputs",
            });
        }

        // STRICT TYPE: "BTC" | "ETH" | "SOL"
        const { asset, type, margin, leverage, takeProfit, stopLoss } =
            parsed.data;

        //@ts-ignore
        const userId = req.userId;
        const user = USERS[userId];

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const priceData = PRICESTORE[asset];

        if (!priceData) {
            return res.status(400).json({
                message: "Invalid asset",
            });
        }

        const openPrice =
            type === "buy" ? priceData.ask : priceData.bid;

        if (!openPrice) {
            return res.status(400).json({
                message: "Price unavailable",
            });
        }

        if (user.balance.usd_balance < margin) {
            return res.status(400).json({
                message: "Insufficient funds",
            });
        }

        // Deduct margin
        user.balance.usd_balance -= margin;

        const orderId = uuidv4();

        const liquidationPrice =
            type === "buy"
                ? Math.floor(openPrice * (1 - 1 / leverage))
                : Math.floor(openPrice * (1 + 1 / leverage));

        const order = {
            type,
            asset, // remains strict union type
            margin,
            leverage,
            openPrice,
            timestamp: Date.now(),
            takeProfit:
                takeProfit !== undefined
                    ? Math.round(takeProfit * 10000)
                    : undefined,
            stopLoss:
                stopLoss !== undefined
                    ? Math.round(stopLoss * 10000)
                    : undefined,
            liquidationPrice,
        };

        if (!ORDERS[userId]) {
            ORDERS[userId] = {};
        }

        ORDERS[userId][orderId] = order;

        return res.status(200).json({
            orderId,
        });

    } catch (e) {
        console.log("Error while trade creation", e);

        return res.status(500).json({
            message: "Server error during trade creation",
        });
    }
});

/* =====================================================
   CLOSE TRADE
===================================================== */
tradeRouter.post("/close", usermiddleware, (req, res) => {
    try {
        const { orderId } = req.body;

        //@ts-ignore
        const userId = req.userId;

        if (!ORDERS[userId] || !ORDERS[userId][orderId]) {
            return res.status(404).json({
                message: "Order not found",
            });
        }

        const pnl = closeOrder(userId, orderId, "manual");

        return res.status(200).json({
            message: "Position closed successfully",
            pnl,
        });

    } catch (e) {
        console.log("Error while closing trade", e);

        return res.status(500).json({
            message: "Something went wrong",
        });
    }
});