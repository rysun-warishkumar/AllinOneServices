# Provider Workflow - Complete Implementation Guide

## Overview
This document describes the complete provider workflow for managing bookings, including OTP verification, extra charges, bill generation, and service completion.

## Database Setup

### Step 1: Run the Migration Script
Before using the new features, run the database migration script:

```sql
-- Run this script in your MySQL database
source backend/database/create_extra_charges_table.sql
```

This will create:
- `booking_extra_charges` table for storing extra charges
- Additional fields in `bookings` table for bill and payment tracking

## Complete Workflow

### 1. Booking Assignment (Admin Side)
- Admin assigns a booking to a provider
- Status changes from `pending` to `assigned`
- OTP is automatically generated (dummy OTP: `123456`)
- Provider receives notification

### 2. OTP Verification (Provider Side)
**Status: `assigned` → `in_progress`**

When a provider receives a booking notification:
1. Provider sees the booking with status "Assigned"
2. Provider clicks "Verify OTP & Start Service" button
3. OTP verification modal appears
4. Provider enters the 6-digit OTP from customer (dummy OTP: `123456`)
5. Upon successful verification:
   - Status changes to `in_progress`
   - `started_at` timestamp is recorded
   - Provider can now add extra charges

### 3. Adding Extra Charges (Provider Side)
**Status: `in_progress`**

Once the service is in progress:
1. Provider sees "Extra Charges For" section
2. Provider can add multiple items:
   - **Service/Appliance Name**: Name of the extra service or appliance
   - **Price**: Amount in ₹ (Indian Rupees)
3. Click "Add Charge" to add each item
4. Provider can remove charges by clicking "Remove" button
5. Total extra charges are automatically calculated

### 4. Bill Generation (Provider Side)
**Status: `in_progress`**

After adding extra charges, provider can generate a bill:

#### USE CASE 1: Payment Already Made (Online/Dummy Payment)
- **Scenario**: Customer already paid for the service online
- **Bill Type**: Separate bill for extra charges only
- **Amount**: Only extra charges amount
- **Payment Options**:
  - QR Code
  - Payment Link
  - Cash

#### USE CASE 2: Cash at Service
- **Scenario**: Customer will pay at the service location
- **Bill Type**: Combined bill (service + extra charges)
- **Amount**: Service price + extra charges
- **Payment Options**:
  - QR Code
  - Payment Link
  - Cash

#### Bill Generation Steps:
1. Provider clicks one of the payment option buttons:
   - "Generate QR Code"
   - "Generate Payment Link"
   - "Cash Payment"
2. System generates the bill with appropriate amount
3. Bill details are displayed:
   - Service price (if applicable)
   - Extra charges breakdown
   - Total amount
   - Payment method
   - QR Code (if selected)
   - Payment Link (if selected)

### 5. Payment Confirmation (Provider Side)
**Status: `in_progress`**

After bill generation:
1. Customer makes payment using the selected method
2. Provider clicks "Mark Payment as Received" button
3. Payment status is updated
4. Provider can now mark service as completed

### 6. Service Completion (Provider Side)
**Status: `in_progress` → `completed`**

Provider can mark service as completed when:
- **No extra charges**: Can complete immediately
- **With extra charges**: Must generate bill and mark payment as received first

Steps:
1. Provider clicks "Mark as Completed" button
2. Status changes to `completed`
3. `completed_at` timestamp is recorded
4. Customer can now review the service

## API Endpoints

### Provider Endpoints

1. **Verify OTP**
   ```
   POST /api/bookings/:id/verify-otp
   Body: { "otp": "123456" }
   ```

2. **Add Extra Charge**
   ```
   POST /api/bookings/:id/extra-charges
   Body: { "item_name": "AC Repair", "price": 500 }
   ```

3. **Get Extra Charges**
   ```
   GET /api/bookings/:id/extra-charges
   ```

4. **Delete Extra Charge**
   ```
   DELETE /api/bookings/:id/extra-charges/:chargeId
   ```

5. **Generate Bill**
   ```
   POST /api/bookings/:id/generate-bill
   Body: { "payment_option": "qr_code" | "payment_link" | "cash" }
   ```

6. **Mark Payment Received**
   ```
   PATCH /api/bookings/:id/mark-payment-received
   ```

7. **Complete Service**
   ```
   PATCH /api/bookings/:id/complete
   ```

## Frontend Components

### ProviderDashboard.js
- **OTP Verification Modal**: Appears when booking status is `assigned`
- **Extra Charges Section**: Visible when status is `in_progress`
- **Bill Generation UI**: Shows after extra charges are added
- **Payment Confirmation**: Button to mark payment as received
- **Complete Service Button**: Appears when conditions are met

## Flow Diagram

```
[Booking Assigned]
       ↓
[Provider Verifies OTP] → Status: in_progress
       ↓
[Provider Adds Extra Charges] (Optional)
       ↓
[Provider Generates Bill] (If extra charges exist)
       ↓
[Customer Makes Payment]
       ↓
[Provider Marks Payment Received]
       ↓
[Provider Marks Service Completed] → Status: completed
```

## Important Notes

1. **OTP**: Currently using dummy OTP `123456` for testing
2. **QR Code**: Currently generates a dummy SVG QR code. In production, integrate with actual QR code generation library
3. **Payment Link**: Currently generates a dummy link. In production, integrate with payment gateway (RazorPay, PhonePe, etc.)
4. **Bill Amount Logic**:
   - If payment already made (online/dummy): Bill = Extra charges only
   - If cash payment: Bill = Service price + Extra charges
5. **Completion Rules**:
   - No extra charges: Can complete immediately
   - With extra charges: Must generate bill and receive payment first

## Testing Checklist

- [ ] Verify OTP with dummy OTP (123456)
- [ ] Add multiple extra charges
- [ ] Remove extra charges
- [ ] Generate bill with QR code option
- [ ] Generate bill with payment link option
- [ ] Generate bill with cash option
- [ ] Mark payment as received
- [ ] Complete service without extra charges
- [ ] Complete service with extra charges (after payment)
- [ ] Test both use cases (payment already made vs cash payment)

## Future Enhancements

1. **Real OTP System**: Integrate SMS/Email service for OTP delivery
2. **QR Code Generation**: Use libraries like `qrcode` for real QR codes
3. **Payment Gateway Integration**: Integrate RazorPay, PhonePe, or similar
4. **Bill PDF Generation**: Generate downloadable PDF bills
5. **Payment History**: Track all payment transactions
6. **Notifications**: Real-time notifications for providers

