import { app } from "./app.js";

import "dotenv/config"


let stop = false

const server = app.listen(process.env.PORT, () => {
    console.log(`EnvetHive api is running on port ${process.env.PORT}`);

})


function shutdown(): void {
    if (stop) return
    stop = true


    server.close(async (error) => {
        try {
            if (error) throw error;
        } catch (error) {
            console.log(`Shutdown failed`, error);
            process.exitCode = 1

        }

    })
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown)




