import WebSocket from "ws";
import type { MarketData } from "../interfaces.js";
import { tickers } from "../interfaces.js";

export function startOKXStream(onData: (data: MarketData) => void) {
    const wsURL = `wss://ws.okx.com:8443/ws/v5/public`;

    let reconnectAttempt = 0;
    const maxReconnectDelay = 30000;

    const connect = () => {
        const OKXSocket = new WebSocket(wsURL);

        OKXSocket.on('open', () => {
            console.log(`successfully connected to OKX server!`);
            reconnectAttempt = 0;

            const subscribeMsg = {
                op: 'subscribe',
                args: tickers.map(instId => ({
                    channel: 'tickers',
                    instId: instId.toUpperCase().replace('USDT', '-USDT'),
                })),
            };
            
            console.log('Sending OKX subscription:', JSON.stringify(subscribeMsg, null, 2));
            OKXSocket.send(JSON.stringify(subscribeMsg));
        });

        try{
            OKXSocket.on('message', (data: WebSocket.Data) => {
                const message = data.toString();
                const parsed = JSON.parse(message);

                console.log('Raw OKX message:', JSON.stringify(parsed, null, 2));

                if(parsed && parsed.data && parsed.data.length > 0) {
                    const price = parsed.data[0].last;
                    const symbol = parsed.data[0].instId;
                    const time = Date.now()

                    const marketData: MarketData = {
                        symbol,
                        price,
                        exchange: 'okx',
                        time
                    };

                    console.log('Emitting OKX market data:', marketData); 
                    onData(marketData);
                }
            });   
        }catch(err: unknown) {
            console.error(`OKX message parse error: ${err}`)
        }

        OKXSocket.on('close', () => {
            console.warn(`Disconnecting from OKX server!`),
            attemptReconnect();
        })

        OKXSocket.on('error', (err: unknown) => {
            console.error(`unexpected error: ${err}`);
            OKXSocket.close();
        })      
    }

    const attemptReconnect = () => {
        reconnectAttempt++;
        const delay = Math.min(1000 * (2 ** reconnectAttempt), maxReconnectDelay);
        setTimeout(() => {
            connect();
        }, delay);
    }  

    connect();
}