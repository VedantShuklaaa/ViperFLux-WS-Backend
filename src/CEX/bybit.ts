import WebSocket from "ws";
import type { MarketData } from "../interfaces.js";
import { tickers } from "../interfaces.js";

export function startBybitStream(onData: (data: MarketData) => void) {
    const wsURL = `wss://stream.bybit.com/v5/public/spot`;

    let reconnectAttempt = 0;
    const maxReconnectDelay = 30000;

    const connect = () => {
        const byBitSocket = new WebSocket(wsURL);

        byBitSocket.on('open', () => {
            console.log(`successfully connected to BYBIT server!`);
            reconnectAttempt = 0;

            const subscribeMsg = {
                op: "subscribe",
                args: tickers.map(instId =>
                    `tickers.${instId.toUpperCase()}`
                )
            };

            console.log('Sending BYBIT subscription:', JSON.stringify(subscribeMsg, null, 2));
            byBitSocket.send(JSON.stringify(subscribeMsg));
        })

        try {
            byBitSocket.on('message', (data: WebSocket.Data) => {
                const message = data.toString();
                const parsed = JSON.parse(message);

                if (parsed.op === 'subscribe' && parsed.success) {
                    console.log('Bybit subscription confirmed:', parsed);
                    return;
                }

                if (parsed.topic && parsed.data) {
                    const data = parsed.data;

                    if (data.symbol && data.lastPrice) {
                        const price = parseFloat(data.lastPrice);
                        const symbol = data.symbol.toLowerCase();
                        const time = parsed.ts || Date.now();

                        const marketData: MarketData = {
                            symbol,
                            price: price.toString(),
                            exchange: 'bybit',
                            time
                        };

                        console.log('Emitting Bybit market data:', marketData);
                        onData(marketData);
                    }
                }
            });
        } catch (err: unknown) {
            console.error(`BYBIT message parse error: ${err}`);
        };

        byBitSocket.on('close', () => {
            console.warn(`Disconnecting from BYBIT server!`)
            attemptReconnect();
        })

        byBitSocket.on('error', (err: unknown) => {
            console.error(`unexprected error: ${err}`);
            byBitSocket.close();
        })
    }

    const attemptReconnect = () => {
        reconnectAttempt++
        const delay = Math.min(1000 * (2 ** reconnectAttempt), maxReconnectDelay);

        setTimeout(() => {
            connect();
        }, delay);
    }

    connect();
}