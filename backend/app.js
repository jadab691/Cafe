import express from "express"
import cors from "cors"
import customerRoutes from "./routes/CustomerRoutes.js"
import foodRoutes from "./routes/FoodRoutes.js";
import riderRoutes from "./routes/RiderRoutes.js";
import orderRoutes from "./routes/OrderRoutes.js";
import adminRoutes from "./routes/AdminRoutes.js";


const app = express()




app.use(cors())
app.use(express.json())




app.get("/", (req, res) => {
    res.json({
        message: "The backend of messmanagement is running ......."
    })
})


//api (rest) 

app.use("/api/customers" , customerRoutes)
app.use("/api/foods", foodRoutes);
app.use("/api/riders", riderRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);


export default app; 