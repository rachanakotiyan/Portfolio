---
title: "L-Archive: Strategic Intelligence Hub"
description: "A Chicago crime-analytics dashboard that maps hotspots and compares forecast experiments against realistic baselines."
date: 2026-12-23
status: wip
featured: true
role: Data and full-stack developer
stack:
  - Python
  - pandas
  - scikit-learn
  - SQLite
  - Dash
  - Plotly
  - Flask
  - Docker
  - pytest
tags:
  - Data Science
  - Machine Learning
  - Dashboard
  - Python
---

## The problem

Crime dashboards often present inflated accuracy or invented patterns. This project needed to show useful patterns while clearly separating measured evidence from unsupported claims.

## What I built

- Downloaded and cleaned about 500,000 Chicago incident records into SQLite.
- Built 250 m crime hotspots, 77-community-area risk profiles, and emerging-activity detection.
- Added a Dash and Plotly interface with district patterns, model diagnostics, authentication, audit logs, and Docker support.
- Created 14 forecast experiments and compared them against a historical-average baseline.

## What I found

The best model improved on the baseline by only about 1%. The project therefore presents forecasting as experimental and focuses the dashboard on stable, measurable patterns.
