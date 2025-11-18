# Multi-Service Booking Feature - Implementation Plan

## Overview
Enable customers to book multiple services in a single booking transaction, similar to an e-commerce cart system.

---

## Architecture Decision

### Database Design
**Option Selected: Booking Items Table (Normalized Approach)**

**Why?**
- Better data normalization
- Individual pricing and discounts per service
- Flexible for future features (partial cancellation, item-level status)
- Easier reporting and analytics
- Supports different providers for different services

### Database Schema Changes

1. **Create `booking_items` table:**
   ```sql
   CREATE TABLE booking_items (
     id INT PRIMARY KEY AUTO_INCREMENT,
     booking_id INT NOT NULL,
     service_id INT NOT NULL,
     service_price DECIMAL(10, 2) NOT NULL,
     coupon_id INT NULL,
     coupon_discount_amount DECIMAL(10, 2) DEFAULT 0.00,
     quantity INT DEFAULT 1,
     special_requirements TEXT NULL,
     status ENUM('pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
     FOREIGN KEY (service_id) REFERENCES services(id),
     FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL
   );
   ```

2. **Modify `bookings` table:**
   - Keep `service_id` for backward compatibility (nullable)
   - Add `total_amount` field (sum of all items)
   - Keep `coupon_id` for overall coupon (optional)
   - Keep `coupon_discount_amount` for overall discount

---

## User Flow

### 1. Service Selection
- Customer browses services
- Clicks "Add to Cart" instead of "Book Now"
- Cart icon shows item count
- Can view cart and manage items

### 2. Cart Management
- View all selected services
- Remove services
- Update quantities (if needed)
- Apply coupon (overall or per service)
- See total calculation

### 3. Booking Process
- Single booking form for all services
- One address for all services
- One preferred date/time (or allow different times per service)
- Payment method selection
- Terms acceptance

### 4. Booking Confirmation
- Single booking ID
- Multiple service items
- Combined invoice
- Status tracking per item

---

## Implementation Steps

### Phase 1: Database & Backend
1. Create `booking_items` table
2. Update Booking model to handle items
3. Update booking controller for multi-service creation
4. Update coupon validation for multiple services
5. Update booking queries to include items

### Phase 2: Frontend - Cart System
1. Create Cart context/store
2. Add "Add to Cart" button on service cards
3. Create Cart page/component
4. Cart management (add, remove, update)
5. Cart persistence (localStorage)

### Phase 3: Frontend - Booking Form
1. Update booking form for multiple services
2. Show all services in booking form
3. Apply coupon to all services
4. Calculate total amount
5. Handle payment for multiple services

### Phase 4: Invoice & Admin
1. Update invoice generation for multiple services
2. Update admin booking details page
3. Show all services in booking list
4. Handle item-level status updates

---

## Scenarios to Handle

### Positive Scenarios
✅ Customer adds 3 services to cart
✅ Customer applies coupon to all services
✅ Customer books all services with wallet payment
✅ Customer books all services with cash payment
✅ Customer books all services with dummy payment
✅ Admin views booking with multiple services
✅ Invoice shows all services with breakdown

### Negative Scenarios
❌ One service becomes unavailable while in cart
❌ Coupon expires while in cart
❌ Service price changes while in cart
❌ Insufficient wallet balance for total
❌ One service not available in customer location
❌ Cart empty when trying to book
❌ Invalid coupon for one of the services
❌ Maximum cart size limit

### Edge Cases
⚠️ Mixed payment methods (not supported - single payment for all)
⚠️ Different providers for different services
⚠️ Partial cancellation (future feature)
⚠️ Different booking times per service (future feature)
⚠️ Cart persistence across sessions

---

## Error Handling Strategy

1. **Service Availability:**
   - Check availability when adding to cart
   - Re-validate before booking
   - Show clear error if service unavailable

2. **Coupon Validation:**
   - Validate coupon for each service
   - Show which services coupon applies to
   - Handle partial coupon application

3. **Payment:**
   - Check wallet balance for total amount
   - Handle payment failures gracefully
   - Rollback on partial failure

4. **Location:**
   - Validate all services available in location
   - Show which services are unavailable
   - Allow removing unavailable services

---

## UI/UX Considerations

1. **Cart Icon:**
   - Badge showing item count
   - Accessible from all pages
   - Quick view on hover

2. **Cart Page:**
   - List all services
   - Show individual prices
   - Show total amount
   - Remove/edit options
   - Apply coupon section
   - "Proceed to Book" button

3. **Booking Form:**
   - Show all services in summary
   - Service charge breakdown
   - Coupon application
   - Total amount prominently displayed

4. **Responsive Design:**
   - Mobile-friendly cart
   - Touch-friendly buttons
   - Scrollable service list
   - Collapsible sections

---

## API Changes

### New Endpoints
- `POST /api/cart/add` - Add service to cart (frontend-only, localStorage)
- `GET /api/bookings/:id/items` - Get booking items

### Modified Endpoints
- `POST /api/bookings` - Accept array of services
- `GET /api/bookings/:id` - Include booking items
- `GET /api/bookings/my-bookings` - Include items in response

---

## Testing Checklist

- [ ] Add single service to cart
- [ ] Add multiple services to cart
- [ ] Remove service from cart
- [ ] Apply coupon to cart
- [ ] Book multiple services
- [ ] View invoice with multiple services
- [ ] Admin view booking with multiple services
- [ ] Handle service unavailability
- [ ] Handle coupon expiration
- [ ] Handle insufficient balance
- [ ] Mobile responsiveness
- [ ] Cart persistence

---

## Migration Strategy

1. Create `booking_items` table
2. Migrate existing bookings (create items for each booking)
3. Update backend to support both old and new format
4. Deploy frontend with cart functionality
5. Gradually migrate to new system

---

## Future Enhancements

- Different booking times per service
- Partial cancellation
- Save cart for later
- Share cart with others
- Scheduled bookings (different dates)
- Service bundles/packages

