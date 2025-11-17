import { createServer } from "http";
import { Server } from "socket.io";
import { startBinanceStream } from "./CEX/binance.js";
import { startOKXStream } from "./CEX/okx.js";
import { startBybitStream } from "./CEX/bybit.js";
import { StartKrakenStream } from "./CEX/kraken.js";
import { StartKUCOINStream } from "./CEX/kucoin.js";
import { StartBitfinexStream } from "./CEX/bitfinex.js";
import type { MarketData } from "./interfaces.js";


const httpServer = createServer();

const io = new Server(httpServer, {
    cors: {
        origin: 'http://localhost:3000',
    },
});

io.on('connection', (socket) => {
    console.log(`client connected: ${socket.id}`);

    socket.on('disconnect', () => {
        console.log(`client disconnected: ${socket.id}`);
    });
});


//Binance market Data
const handleBinanceMarketData = (data: MarketData) => {
    console.log(`Binance data received: ${data}`);
    io.emit('BinancePriceUpdates', data);
}

startBinanceStream(handleBinanceMarketData);


//OKX market Data
const handleOKXMarketData = (data: MarketData) => {
    console.log(`OKX data received: ${data}`);
    io.emit('OKXPriceUpdates', data);
}

startOKXStream(handleOKXMarketData);


//BYBIT market Data
const handleBYBITMarketData = (data: MarketData) => {
    console.log(`BYBIT data recieved: ${data}`);
    io.emit('BYBITPriceUpdate', data);
}

startBybitStream(handleBYBITMarketData);


//KRAKEN market Data
const handleKRAKENMarketData = (data: MarketData) => {
    console.log(`KRAKEN data recieved: ${data}`);
    io.emit('KRAKENPriceUpdate', data);
}

StartKrakenStream(handleKRAKENMarketData);


//KUCOIN market Data
const handleKUCOINMarketData = (data: MarketData) => {
    console.log(`KUCOIN data recieved: ${data}`);
    io.emit('KUCOINPriceUpdate', data);
}

StartKUCOINStream(handleKUCOINMarketData);

//BITFILEX market Data
const handleBITFINEXMarketData = (data: MarketData) => {
    console.log(`BITFINEX data recieved: ${data}`);
    io.emit('BITFINEXPriceUpdate', data);
}

StartBitfinexStream(handleBITFINEXMarketData);

const PORT = 3001;
httpServer.listen(PORT, () => {
    console.log(`server is currently running on PORT ${PORT}`);
});