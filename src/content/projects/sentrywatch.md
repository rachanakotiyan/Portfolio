---
title: SentryWatch
description: A full-stack external attack-surface monitoring platform that scans digital assets and turns findings into prioritized security alerts.
date: 2026-11-20
status: live
featured: true
role: Independent full-stack developer
stack:
  - React
  - Vite
  - JavaScript
  - Node.js
  - Express
  - PostgreSQL
  - Prisma
  - JWT
  - GitHub REST API
  - Have I Been Pwned API
  - XposedOrNot API
  - OSV.dev
url: https://sentry-watch-five.vercel.app
repo: https://github.com/rachanakotiyan/SentryWatch
tags:
  - Cybersecurity
  - Full Stack
  - Security Monitoring
  - API Integration
---

## The problem

Digital exposure is spread across compromised email addresses, password leaks, domain certificate issues, exposed repository secrets, and vulnerable dependencies. Checking these risks separately makes it difficult to maintain a clear view of an organization's external attack surface.

## What I built

Built SentryWatch as an independent full-stack project during the 120-hour Honeywell Future Skills Edge Cybersecurity Internship, powered by BharatCares.

The platform provides authenticated workspaces for registering assets, running scans, reviewing findings, and triaging alerts. It includes email-breach exposure checks, password checks using k-anonymity, TLS certificate inspection, GitHub repository secret detection, and npm/PyPI dependency advisory checks.

The React and Vite frontend communicates with an Express API. The repository uses PostgreSQL through Prisma, with an in-memory mode for local demonstrations. It also includes authentication, per-user asset isolation, severity-based risk scoring, scan history, and alert management.

## Challenges and outcomes

Integrating external security services required keeping API keys on the server and handling failures without presenting misleading results. I implemented input validation, rate limiting, CORS controls, SSRF protections for domain scans, k-anonymity for password checks, and secret redaction.

Demo findings are clearly labelled as sample data rather than verified live exposures.
