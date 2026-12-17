import express from "express";
import { response } from "../utils/response";
import userRouter from "../modules/user/user.route";
import categoryRouter from "../modules/category/category.route";
import uploadRouter from "../modules/upload/upload.route";

const router = express.Router();

router.get("/home", (req, res) => {
  return response.success(res, null, "Hello, CashierKu Backend is running!");
});

router.use("/auth", userRouter);
router.use("/categories", categoryRouter);
router.use("/uploads", uploadRouter)

export default router;