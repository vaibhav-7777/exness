import { CLUSTER_SLOT_STATES } from "redis";
import { CLOSEORDERS,ORDERS,PRICESTORE,USERS } from "../data";
import { calculatePnlCents } from "./utils";

export function closeOrder(
    userid:string,
    orderid:string,
    reason:"manual"|"take_profit"|"stop_loss"|"liquidation",
)

{


    const order =ORDERS[userid]![orderid];
    if(!order) return;
    const user=USERS[userid];
    if(!user)  return;
    const price=PRICESTORE[order.asset];
    const closePrice=order.type==="buy"?price?.bid:price?.ask;
    if(!closePrice)  return;
    const pnl=calculatePnlCents({
        side:order.type,
        openPrice:order.openPrice,
        closePrice:closePrice,
        marginCents:order.margin,
        leverage:order.leverage,

    });

    user.balance.usd_balance+=order.margin+pnl;
    if(!CLOSEORDERS[userid]){
        CLOSEORDERS[userid]={};
    }

    CLOSEORDERS[userid][orderid]={
        ...order,
        closePrice:closePrice,
        pnl:pnl,
        closeTimestamp:Date.now(),
        closeReason:reason,
    };

    console.log(
        `order ${orderid} for user ${userid} closed  due to ${reason}.PnL:${pnl}`,
    );


    delete ORDERS[userid]![orderid];
    return pnl;

}
