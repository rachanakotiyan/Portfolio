---
title: Financial Concierge AI
description: A conversational AI financial assistant that builds user profiles and provides contextual guidance, market insights, and service recommendations.
date: 2026-12-24
status: live
featured: true
role: Frontend development and backend integration
stack:
  - React
  - JavaScript
  - FastAPI
  - Python
  - Google Gemini API
  - MongoDB
  - Motor
  - Vercel
  - Render
url: https://financial-concierge-ai.vercel.app
repo: https://github.com/rachanakotiyan/Financial-Concierge-AI
tags:
  - Generative AI
  - Full Stack
  - Multi-Agent Systems
  - Finance
---

## The problem

Financial information and services can be difficult to navigate without guidance that reflects a person's goals, experience, and risk preferences.

## What I built

Developed as a team project, Financial Concierge AI combines a React chat interface with a FastAPI backend and Google Gemini. I contributed to the frontend experience, backend API integration, and frontend-backend connectivity.

The backend uses specialized agents for intent detection, user profiling, recommendation generation, and response synthesis. Conversation context is used to maintain a user's financial profile, including experience, risk tolerance, and areas of interest.

I also worked on deployment configuration for the frontend on Vercel, the API on Render, and MongoDB Atlas persistence.

## Challenges and outcomes

A key challenge was coordinating a multi-agent response pipeline with persistent user context while keeping frontend and asynchronous API communication reliable. I worked through deployment configuration, database connectivity, CORS, and Gemini model compatibility.

The application is deployed, but the live chat flow is still being stabilized after a Gemini model availability change.
