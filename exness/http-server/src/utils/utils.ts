import type { CookieOptions } from "express";

export const  PRICE_SCALE=10000;
export const USD_DECIMALS=2;
export const USD_SCALE=100;



export function toDisplayPrice(intPrice:number):number{
    return intPrice/PRICE_SCALE;
}


export function toInternalPrice(price:number):number{
    return Math.round(price*PRICE_SCALE)
}


export function toDisplayUSD(intUSD:number):number{
    return intUSD/USD_SCALE
}

export function toInternalUSD(usd: number): number {
  return Math.round(usd * USD_SCALE);
}



//calculate pnl using interger math to avoid precision loss

export function calculatePnlCents({

    side,
    openPrice,
    closePrice,
    marginCents,
    leverage

}:{


    side:"buy"|"sell";
    openPrice:number;
    closePrice:number;
    marginCents:number;
    leverage:number;

}):number{

    const MONEY_SCALE=100n;
    const PRICE_SCALE=10000n;
    const CONVERSION_FACTOR=PRICE_SCALE/MONEY_SCALE


    const openP=BigInt(openPrice);
    const closeP=BigInt(closePrice)
    const margin=BigInt(marginCents);
    const lev=BigInt(leverage);

    const marginONPriceScale=margin*CONVERSION_FACTOR;
    const totalPositiveValue=marginONPriceScale*lev;


    let pnlOnPriceScale=((closeP-openP)*totalPositiveValue/openP);

    if(side==="sell"){
        pnlOnPriceScale=-pnlOnPriceScale;
    }

    const finalpnl=pnlOnPriceScale/CONVERSION_FACTOR
    return Number(finalpnl)

}



export function getCookieOptions():CookieOptions{

const isProd=process.env.NODE_ENV==="production";

return{

    maxAge:1000*60*60*24,
    httpOnly:true,
    secure:isProd,
    sameSite:isProd?"none":"lax",
    domain:isProd?".exness.elevenaiok.xyz":undefined,


};}