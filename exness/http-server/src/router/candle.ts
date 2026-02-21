import { Router } from "express";
import { pgClient } from "../client";

export const candlerouter = Router();

candlerouter.get("/", async (req, res) => {
    try {
        console.log("I am here");

        const duration = req.query.ts as string;
        const asset = req.query.asset as string;
        const startTime = req.query.startTime as string;
        const endTime = req.query.endTime as string;

        let dbtable: string;

        switch (duration) {
            case "1m":
                dbtable = "candles_1m";
                break;
            case "1w":
                dbtable = "candles_1w";
                break;
            case "1d":
                dbtable = "candles_1d";
                break;
            default:
                return res.status(400).json({
                    message: "Invalid time duration",
                });
        }

        let symbol: string;

        switch (asset) {
            case "BTC":
                symbol = "BTCUSDT";
                break;
            case "ETH":
                symbol = "ETHUSDT";
                break;
            default:
                return res.status(400).json({
                    message: "Invalid asset",
                });
        }

        console.log(dbtable, symbol, startTime, endTime);

        // IMPORTANT: Add spaces properly in SQL
        const query = `
            SELECT * 
            FROM ${dbtable}
            WHERE symbol = $1
            AND bucket >= $2
            AND bucket <= $3
            ORDER BY bucket ASC
        `;

        const data = await pgClient.query(query, [
            symbol,
            new Date(Number(startTime) * 1000),
            new Date(Number(endTime) * 1000),
        ]);

        const candles = data.rows.map((row) => ({
            timestamp: Math.floor(new Date(row.bucket).getTime() / 1000),
            open: row.open,
            high: row.high,
            low: row.low,
            close: row.close,
            decimals: 4,
        }));

        return res.status(200).json({
            candles,
        });

    } catch (err) {
        console.error(
            "Error from endpoint /api/v1/trading/candles:",
            err
        );

        return res.status(500).json({
            message: "Internal server error",
        });
    }
});