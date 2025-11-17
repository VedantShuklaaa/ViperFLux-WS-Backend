import WebSocket from "ws";
import type { MarketData } from "../interfaces.js";
import { tickers } from "../interfaces.js";


export function startBinanceStream(onData: (data: MarketData) => void) {
    const streams = tickers.map(s => `${s}@trade`).join('/');
    const wsURL = `wss://stream.binance.com:9443/stream?streams=${streams}`;

    let reconnectAttempt = 0;
    const maxReconnectDelay = 30000;

    const connect = () => {
        const binanceSocket = new WebSocket(wsURL);

        binanceSocket.on('open', () => {
            console.log(`successfully connected to binance server!`);
            reconnectAttempt = 0;
        })

        try {
            binanceSocket.on('message', (data: WebSocket.Data) => {
                const message = data.toString();
                const parsed = JSON.parse(message);

                console.log(`Raw Binance message: ${parsed}`);

                if (parsed && parsed.data && parsed.stream) {
                    const price = parsed.data.p;
                    const symbol = parsed.data.s.toLowerCase();
                    const time = Date.now();

                    const marketData: MarketData = {
                        symbol,
                        price,
                        exchange: 'binance',
                        time
                    };

                    console.log('Emitting market data:', marketData); 
                    onData(marketData);

                }

            });
        } catch (err: unknown) {
            console.error(`binance message parse error: ${err}`);
        };

        binanceSocket.on('close', () => {
            console.warn(`disconnecting from the binance server!`);
            attemptReconnect();
        });

        binanceSocket.on('error', (err: unknown) => {
            console.error(`unexpected error: ${err}`);
            binanceSocket.close();
        });
    };

    const attemptReconnect = () => {
        reconnectAttempt++;
        const delay = Math.min(1000 * (2 ** reconnectAttempt), maxReconnectDelay);
        setTimeout(() => {
            connect();
        }, delay);
    }

    connect();
}



