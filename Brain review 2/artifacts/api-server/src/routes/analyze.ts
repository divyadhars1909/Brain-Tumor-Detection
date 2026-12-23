import { Router, type IRouter, type Response } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

const router: IRouter = Router();

const PYTHON_PORT = process.env["PYTHON_PORT"] || "5001";
const PYTHON_BASE = `http://127.0.0.1:${PYTHON_PORT}`;

const insightsProxy = createProxyMiddleware({
  target: PYTHON_BASE,
  changeOrigin: true,
  pathRewrite: () => "/py/insights",
  on: {
    error: (_err, _req, res) => {
      (res as Response).status(502).json({
        error: "proxy_error",
        message: "Python processing service unavailable. Please try again.",
      });
    },
  },
});

const analyzeProxy = createProxyMiddleware({
  target: PYTHON_BASE,
  changeOrigin: true,
  pathRewrite: () => "/py/analyze",
  on: {
    error: (_err, _req, res) => {
      (res as Response).status(502).json({
        error: "proxy_error",
        message: "Python processing service unavailable. Please try again.",
      });
    },
  },
});

router.use("/analyze", analyzeProxy);
router.use("/insights", insightsProxy);

export default router;
