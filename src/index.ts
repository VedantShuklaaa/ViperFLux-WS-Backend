import { createServer } from "http";
import { Server } from "socket.io";
import { startBinanceStream } from "./exchanges/binance.js";
import type { MarketData } from "./interfaces.js";
import { startOKXStream } from "./exchanges/okx.js";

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

const handleBinanceMarketData = (data: MarketData) => {
    console.log("Binance data received:", data);
    io.emit('BinancePriceUpdates', data);
}
//Binance market Data
startBinanceStream(handleBinanceMarketData);


const handleOKXMarketData = (data: MarketData) => {
    console.log("OKX data received:", data);
    io.emit('OKXPriceUpdates', data);
}
//OKX market Data
startOKXStream(handleOKXMarketData);

const PORT = 3001;
httpServer.listen(PORT, () => {
    console.log(`server is currently running on PORT ${PORT}`);
});