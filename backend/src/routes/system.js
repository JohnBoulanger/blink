const express = require("express");
const system = require("../config/system");
const { jwtAuth } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const {
  resetCooldownSchema,
  negotiationWindowSchema,
  jobStartWindowSchema,
  availabilityTimeoutSchema,
} = require("../validators/systemSchemas");

const router = express.Router();

// only admins can see or change system settings
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Only administrators can use system settings" });
  }
  next();
};

// current values, in the same units the updates below accept
router
  .route("/")
  .get(jwtAuth, requireAdmin, (req, res) => {
    res.status(200).json({
      reset_cooldown: system.resetCooldown,
      negotiation_window: system.negotiationWindow,
      job_start_window: system.jobStartWindow,
      availability_timeout: system.availabilityTimeout,
    });
  })
  .all((req, res) => {
    res.status(405).json({ error: "Method Not Allowed" });
  });

// update reset cooldown
router
  .route("/reset-cooldown")
  .patch(jwtAuth, requireAdmin, validate(resetCooldownSchema), (req, res) => {
    const reset_cooldown = parseInt(req.body.reset_cooldown);
    if (isNaN(reset_cooldown) || reset_cooldown < 0) {
      return res.status(400).json({ error: "Bad Request" });
    }
    system.setResetCooldown(reset_cooldown);
    return res.status(200).json({
      reset_cooldown,
    });
  })
  .all((req, res) => {
    res.status(405).json({ error: "Method Not Allowed" });
  });

// update negotiation window
router
  .route("/negotiation-window")
  .patch(jwtAuth, requireAdmin, validate(negotiationWindowSchema), (req, res) => {
    const negotiation_window = parseInt(req.body.negotiation_window);
    if (isNaN(negotiation_window) || negotiation_window <= 0) {
      return res.status(400).json({ error: "Bad Request" });
    }
    system.setNegotiationWindow(negotiation_window);
    return res.status(200).json({
      negotiation_window,
    });
  })
  .all((req, res) => {
    res.status(405).json({ error: "Method Not Allowed" });
  });

// update job start window
router
  .route("/job-start-window")
  .patch(jwtAuth, requireAdmin, validate(jobStartWindowSchema), (req, res) => {
    const job_start_window = parseInt(req.body.job_start_window);
    if (isNaN(job_start_window) || job_start_window <= 0) {
      return res.status(400).json({ error: "Bad Request" });
    }
    system.setJobStartWindow(job_start_window);
    return res.status(200).json({
      job_start_window,
    });
  })
  .all((req, res) => {
    res.status(405).json({ error: "Method Not Allowed" });
  });

// update availability timeout
router
  .route("/availability-timeout")
  .patch(jwtAuth, requireAdmin, validate(availabilityTimeoutSchema), (req, res) => {
    const availability_timeout = parseInt(req.body.availability_timeout);
    if (isNaN(availability_timeout) || availability_timeout <= 0) {
      return res.status(400).json({ error: "Bad Request" });
    }
    system.setAvailabilityTimeout(availability_timeout);
    return res.status(200).json({
      availability_timeout,
    });
  })
  .all((req, res) => {
    res.status(405).json({ error: "Method Not Allowed" });
  });

module.exports = router;
