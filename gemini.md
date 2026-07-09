# GEMINI.md

# Medical Shop Dashboard – Complete Build Instructions for Antigravity AI

## Project Overview

Build a modern, responsive, enterprise-grade Medical Shop Management Dashboard for a pharmacy that manages inventory, sales, prescriptions, suppliers, customers, analytics, compliance, and billing.

The application should be production-ready, scalable, secure, fast, and designed for daily pharmacy operations.

---

# Business Information

## Business Name

**Medical Shop**

## Business Type

Retail Pharmacy / Medical Store

## Business Description

The business sells prescription medicines, over-the-counter medicines, healthcare products, personal care items, and medical equipment to customers while maintaining inventory, supplier relationships, prescription compliance, and customer records.

---

# Products & Services

### Medicines

- Prescription Medicines
- OTC Medicines
- Ayurvedic Medicines
- Homeopathic Medicines

### Healthcare

- Vitamins
- Supplements
- Nutrition Drinks

### Medical Equipment

- BP Monitors
- Glucometers
- Nebulizers
- Oxygen Concentrators
- Thermometers

### First Aid

- Bandages
- Cotton
- Antiseptics
- Syringes

### Baby Care

- Baby Food
- Formula
- Diapers

### Personal Care

- Oral Care
- Skin Care
- Hygiene Products
- Sanitary Products

### Orthopedic Products

- Braces
- Supports
- Crutches

---

# Overall Dashboard Requirements

The dashboard should look like a premium SaaS application similar to Stripe, Notion, Linear, and Vercel Admin.

Requirements:

- Clean UI
- Responsive Design
- Mobile Friendly
- Dark Mode
- Light Mode
- Fast Loading
- Smooth Animations
- Accessible
- Modern Components
- Professional Medical Theme

---

# Brand Guidelines

## Primary Color

Emerald Green
#10B981

## Secondary

Blue
#2563EB

## Accent

Teal
#14B8A6

## Success

#22C55E

## Warning

#F59E0B

## Danger

#EF4444

## Background

#F8FAFC

Dark Mode Background

#0F172A

Cards

White

Border Radius

16px

Shadows

Soft Glassmorphism

Icons

Lucide Icons

Typography

Primary Font:
Inter

Fallback:
Poppins

---

# Dashboard Layout

Left Sidebar

Top Navbar

Main Dashboard

Right Notification Panel (optional)

Sticky Header

Collapsible Sidebar

---

# Sidebar Menu

Dashboard

Inventory

Medicines

Sales

Billing

POS

Customers

Prescriptions

Doctors

Suppliers

Purchase Orders

Payments

Reports

Analytics

Compliance

Notifications

Staff

Settings

Logout

---

# Dashboard Home

Show KPI Cards

- Today's Sales
- Monthly Revenue
- Total Customers
- Total Medicines
- Low Stock Items
- Expiring Medicines
- Pending Supplier Payments
- Today's Orders

Charts

Sales Trend

Weekly Revenue

Monthly Revenue

Inventory Distribution

Medicine Category Breakdown

Top Selling Medicines

Low Stock Chart

Recent Activities

Latest Sales

Recent Purchases

Recent Customers

Latest Prescriptions

Upcoming Expiry Alerts

Quick Actions

Create Invoice

New Customer

Add Medicine

Create Purchase Order

Upload Prescription

---

# Module 1

# Inventory Management

Features

Medicine Master

Medicine Name

Generic Name

Brand

Manufacturer

SKU

Barcode

QR Code

Batch Number

Expiry Date

Manufacturing Date

GST

Purchase Price

Selling Price

Current Stock

Minimum Stock

Maximum Stock

Rack Number

Category

Medicine Image

Stock Adjustment

Damage

Expired

Returned

Lost

Transferred

Inventory Alerts

Low Stock

Out of Stock

Near Expiry

Expired

Barcode Scanner Support

QR Scanner Support

Import

CSV

Excel

Export

PDF

Excel

CSV

---

# Module 2

# Sales & POS

Fast Medicine Search

Barcode Billing

Autocomplete Search

Prescription Validation

GST Calculation

Discounts

Coupons

Insurance

Cash Payment

UPI

Card

Wallet

Invoice Generation

Invoice Printing

Thermal Printer Support

Returns

Refunds

Exchange

Sales History

Today's Sales

Monthly Sales

---

# Module 3

# Purchase & Supplier Management

Supplier Database

Supplier Details

GST Number

Contact

Email

Address

Purchase Orders

Order Status

Goods Received

Invoice Matching

Supplier Payments

Outstanding Balance

Payment History

Purchase Reports

---

# Module 4

# Prescription Management

Prescription Upload

Image Upload

PDF Upload

OCR Ready

Doctor Information

Patient Information

Medicine Mapping

Prescription History

Refill Reminder

Schedule H Compliance

Schedule H1 Compliance

Schedule X Compliance

Prescription Expiry Tracking

---

# Module 5

# Customer Management

Customer Profile

Purchase History

Medicine History

Prescription History

Loyalty Points

Membership

Reward System

Feedback

Complaints

WhatsApp Reminder

SMS Reminder

Email Reminder

Birthday Offers

Medicine Refill Reminder

---

# Module 6

# Reports & Analytics

Sales Report

Profit Report

Purchase Report

GST Report

Expiry Report

Dead Stock Report

Inventory Report

Supplier Report

Customer Report

Cash Flow

Revenue Trend

Medicine Performance

Category Performance

Best Selling Medicines

Slow Moving Medicines

Staff Sales

Cashier Performance

Download

PDF

Excel

CSV

---

# Module 7

# Alerts & Notifications

Low Stock

Expiry

Out of Stock

Supplier Due Payment

Customer Refill

Drug License Renewal

GST Renewal

System Notification Center

Real-Time Notifications

Push Notifications

Email Notifications

WhatsApp Notifications

SMS Notifications

---

# Module 8

# User Management

Roles

Admin

Pharmacist

Cashier

Store Manager

Permissions

Create

Read

Update

Delete

Attendance

Shift Management

Login History

Audit Logs

Activity Tracking

---

# Module 9

# Compliance

Drug License Tracking

GST Tracking

Schedule H Sales Register

Schedule H1 Register

Schedule X Register

Controlled Drug Logs

Expired Medicine Disposal

Return Records

Compliance Reports

---

# Module 10

# Optional Features

Home Delivery

Order Tracking

WhatsApp Ordering

Medicine Reservation

Insurance Claims

Diagnostic Lab Integration

Doctor Portal

Patient Portal

Multi Branch Support

Inventory Transfer

Warehouse Module

Vendor Portal

---

# Search Features

Global Search

Medicine Search

Invoice Search

Customer Search

Doctor Search

Supplier Search

Purchase Search

Prescription Search

Barcode Search

---

# Filters

Date

Supplier

Medicine

Category

Batch

Manufacturer

Customer

Doctor

Status

Payment

Branch

---

# Dashboard Widgets

Sales Chart

Revenue Chart

Profit Chart

Inventory Chart

Medicine Category Pie Chart

Expiry Timeline

Customer Growth

Supplier Summary

Top Products

Recent Activity Timeline

Notification Widget

Calendar Widget

---

# Settings

Business Profile

GST Information

Drug License

Invoice Settings

Tax Settings

POS Settings

Printer Settings

Notification Settings

WhatsApp Settings

Email Settings

SMS Settings

Theme Settings

Language

Backup & Restore

---

# Authentication

Login

Forgot Password

Reset Password

OTP Verification

Two-Factor Authentication

Role-Based Authentication

Session Management

---

# Security

JWT Authentication

Encrypted Passwords

Role-Based Access Control

Secure APIs

Audit Logs

Rate Limiting

Data Validation

HTTPS Ready

---

# Database Structure

Tables

Users

Roles

Medicines

Medicine Categories

Inventory

Inventory Transactions

Customers

Doctors

Prescriptions

Sales

Invoices

Invoice Items

Suppliers

Purchase Orders

Purchase Items

Payments

Notifications

Audit Logs

Attendance

Licenses

Compliance Records

Reports

Settings

Branches

---

# Recommended Tech Stack

Frontend

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Table
- React Hook Form
- Zod
- Recharts
- Framer Motion
- Lucide React

Backend

- NestJS
- TypeScript
- REST API
- Prisma ORM

Database

- PostgreSQL

Authentication

- JWT
- Refresh Tokens
- Role-Based Access Control

Storage

- AWS S3 or Cloudinary

Notifications

- WhatsApp API
- Email (SMTP)
- SMS Gateway

Payments

- Razorpay
- UPI Integration

Barcode

- Barcode Scanner Support
- QR Scanner Support

Deployment

Frontend

- Vercel

Backend

- Railway or Render

Database

- Supabase PostgreSQL or Neon PostgreSQL

Storage

- Cloudinary

Monitoring

- Sentry

Analytics

- PostHog

---

# UI/UX Expectations

- Premium enterprise dashboard
- Fast and smooth animations
- Professional pharmacy appearance
- Responsive across desktop, tablet, and mobile
- Accessible (WCAG compliant)
- Skeleton loaders
- Toast notifications
- Modal dialogs
- Reusable component architecture
- Optimistic UI updates
- Keyboard shortcuts for POS
- Lazy loading
- Real-time dashboard updates
- Offline-friendly POS support (where feasible)

---

# Final Goal

Build a complete, scalable, production-ready Medical Shop Management Dashboard that enables pharmacists and administrators to efficiently manage inventory, prescriptions, billing, compliance, suppliers, customers, and business analytics through a modern, secure, and intuitive interface. The application should follow best practices for performance, maintainability, security, and user experience, with clean architecture and modular code suitable for future expansion.