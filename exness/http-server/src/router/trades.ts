import { Router } from "express";
import { usermiddleware } from "../middleware";
import { CLOSEORDERS, ORDERS } from "../data";

export const tradesRouter = Router();

/* =====================================
   GET OPEN TRADES
===================================== */
tradesRouter.get("/open", usermiddleware, (req, res) => {
    //@ts-ignore
    const userId = req.userId;

    if (!ORDERS[userId]) {
        return res.status(200).json({
            trades: [],
        });
    }

    const formattedTrades = Object.entries(ORDERS[userId]).map(
        ([orderId, order]) => ({
            orderId,
            type: order.type,
            margin: order.margin,
            leverage: order.leverage,
            asset: order.asset,
            openPrice: order.openPrice,
            takeProfit: order.takeProfit,
            stopLoss: order.stopLoss,
            liquidationPrice: order.liquidationPrice,
        })
    );

    return res.status(200).json({
        trades: formattedTrades,
    });
});


/* =====================================
   GET CLOSED TRADES
===================================== */
tradesRouter.get("/", usermiddleware, (req, res) => {
    //@ts-ignore
    const userId = req.userId;

    if (!CLOSEORDERS[userId]) {
        return res.status(200).json({
            trades: [],
        });
    }

    const formattedTrades = Object.entries(CLOSEORDERS[userId]).map(
        ([orderId, order]) => ({
            orderId,
            type: order.type,
            margin: order.margin,
            leverage: order.leverage,
            asset: order.asset,
            openPrice: order.openPrice,
            closePrice: order.closePrice,
            pnl: order.pnl,
        })
    );

    return res.status(200).json({
        trades: formattedTrades,
    });
});


/* =====================================
   OPTIONAL ORDERS ROUTE (placeholder)
===================================== */
tradesRouter.post("/orders", usermiddleware, (req, res) => {
    const query = req.query;

    return res.status(200).json({
        message: "Orders endpoint working",
        query,
    });
});