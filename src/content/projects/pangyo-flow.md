---
title: Pangyo Flow
description: "Lane-level forecasts for traffic speed, delay, and congestion."
date: 2026-12-25
status: live
featured: true
role: Full-stack and ML developer
stack:
  - Python
  - FastAPI
  - LightGBM
  - SQLite
  - SHAP
  - React
  - TypeScript
  - Recharts
url: https://pangyo-flow-smart-traffic-platform.vercel.app/
repo: https://github.com/rachanakotiyan/Pangyo-Flow-Smart-Traffic-Platform
tags:
  - Machine Learning
  - Full Stack
  - Time Series
---

## The problem

Traffic managers need short-term forecasts that are accurate and explainable, with confidence in the data and features used at prediction time.

## What I built

Pangyo Flow uses 14 days of simulated traffic data to predict lane-level speed, queue delay, congestion, and a 15-minute risk index 5 to 60 minutes ahead.

- A FastAPI backend generates the same lag features used during training and reads lane history from SQLite.
- A React and TypeScript dashboard shows forecasts, actual values, lane risk, SHAP explanations, and what-if scenarios.
- Models are tested by day and compared against "nothing changes" and time-of-day baselines.

## Outcome

The 15-minute speed model reduced error from 8.96 to 6.86 km/h against the "nothing changes" baseline. A shared feature-building module and tests also fixed an early feature-order bug that could silently distort predictions.
