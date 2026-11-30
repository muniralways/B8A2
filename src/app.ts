
import express from "express"
import { errorHandler, notFound } from "./middleware/error.middleware.js";
import { authRoutes } from "./modules/auth/auth.route.js";


export const app = express()


app.disable('x-powered-by');
app.use(express.json());
app.use('/api/v1/auth', authRoutes)




app.use(notFound)
app.use(errorHandler)