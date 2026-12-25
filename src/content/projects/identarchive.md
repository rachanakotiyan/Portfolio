---
title: IdentArchive
description: "A case-management platform for missing-person reports, police review, and public case tracking."
date: 2026-12-25
status: wip
featured: true
role: Full-stack developer
stack:
  - React
  - Vite
  - Node.js
  - Express
  - MySQL
  - JWT
repo: https://github.com/rachanakotiyan/IdentArchive
tags:
  - Web
  - Full Stack
  - DBMS
---

## The problem

Missing-person records are often split across stations, spreadsheets, and paper registers. Families have little visibility, and reports are difficult to compare across locations.

## What I built

IdentArchive provides separate workflows for individuals, police officers, and administrators.

Individuals can file reports and track them by reference number. The public can search published cases without viewing reporter contact details. Officers can assign reports, request information, approve or reject them, publish case updates, and review potential matches. Administrators manage users and view case statistics.

The React frontend uses React Router and Recharts. The Node.js and Express API uses JWT authentication, role-based access, Zod validation, and rate limiting. A normalized MySQL database records report history and potential matches.

## Key implementation detail

Report approval creates a case, links it to the report, and writes a history entry in one transaction with row locking. This prevents duplicate approval or partially saved case changes.
