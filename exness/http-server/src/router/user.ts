import { Router } from "express";
import { v5 as uuidv5 } from "uuid";
import jwt from "jsonwebtoken";
import { SECRET, USERS } from "../data";
import { credentialSchema } from "../types/userschema";
import { usermiddleware } from "../middleware";
import { getCookieOptions, toInternalUSD } from "../utils/utils";

export const userRouter = Router();

const UUID_NAMESPACE = "f0e1d2c3-b4a5-6789-9876-543210fedcba";

/* =====================================
   SIGNUP
===================================== */
userRouter.post("/signup", (req, res) => {
    try {
        const parsedUserInfo = credentialSchema.safeParse(req.body);

        if (!parsedUserInfo.success) {
            return res.status(400).json({
                message: "Invalid input",
            });
        }

        const { email, password } = parsedUserInfo.data;

        const uuid = uuidv5(email, UUID_NAMESPACE);

        if (USERS[uuid]) {
            return res.status(400).json({
                message: "User already exists",
            });
        }

        USERS[uuid] = {
            email,
            password,
            assets: {},
            balance: {
                usd_balance: toInternalUSD(5000), // initial $5000
            },
        };

        return res.status(201).json({
            userId: uuid,
        });

    } catch (err) {
        console.log("Signup error:", err);

        return res.status(500).json({
            message: "Error while signing up",
        });
    }
});


/* =====================================
   SIGNIN
===================================== */
userRouter.post("/signin", (req, res) => {
    try {
        const parsedData = credentialSchema.safeParse(req.body);

        if (!parsedData.success) {
            return res.status(400).json({
                message: "Incorrect credentials",
            });
        }

        const { email, password } = parsedData.data;

        const uuid = uuidv5(email, UUID_NAMESPACE);

        if (!USERS[uuid] || USERS[uuid].password !== password) {
            return res.status(403).json({
                message: "Incorrect credentials",
            });
        }

        // Create JWT
        const token = jwt.sign(
            { userId: uuid },
            SECRET,
            { expiresIn: "7d" }
        );

        // Send cookie
        res.cookie("authorization", token, getCookieOptions());

        return res.status(200).json({
            message: "Login successful",
            token,
        });

    } catch (err) {
        console.log("Signin error:", err);

        return res.status(500).json({
            message: "Error while signing in",
        });
    }
});


/* =====================================
   BALANCE
===================================== */
userRouter.get("/balance", usermiddleware, (req, res) => {
    //@ts-ignore
    const userId = req.userId;

    if (!USERS[userId]) {
        return res.status(404).json({
            message: "User not found",
        });
    }

    return res.status(200).json({
        usd_balance: USERS[userId].balance.usd_balance,
    });
});