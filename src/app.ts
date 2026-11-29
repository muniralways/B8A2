
import express from "express"
import { errorHandler, notFound } from "./middleware/error.middleware.js";


export const app = express()







app.use(notFound)
app.use(errorHandler)