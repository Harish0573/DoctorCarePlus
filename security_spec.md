# DoctorCare+ Firestore Security Specification

## 1. Data Invariants
1. **User PII Isolation**: `/users/{userId}` stores email, phone, age, blood group, and allergies. Only the authenticated owner (`request.auth.uid == userId`) or a verified admin may read or write it. Collection `list` on `/users` is denied for non-admins.
2. **Verified Identity for Writes**: All client write operations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Referential Integrity**: Creating an appointment (`/appointments/{id}`) or review (`/reviews/{id}`) requires that the caller's user profile exists at `/users/$(request.auth.uid)`.
4. **Appointment Privacy & Scoped Queries**: `/appointments/{id}` documents are readable (`get` and `list`) strictly by the `patientUid`, the `doctorOwnerUid`, or a verified admin.
5. **Terminal State Locking**: Appointments in `completed` or `cancelled` status are locked against non-admin mutations.
6. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on both create and update. Ownership fields (`uid`, `ownerUid`, `patientUid`, `authorUid`) are immutable.
7. **Volumetric & Key Bounds**: Every string has explicit `.size()` bounds, every array has a maximum size and element type guard, and every write enforces `hasAll` / `hasOnly` or `affectedKeys().hasOnly(...)`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on User Create**: Writing `/users/victimUid` as `attackerUid` with `uid: "victimUid"`. -> `PERMISSION_DENIED`
2. **PII Blanket Read**: Reading `/users/otherUser` as a signed-in non-owner. -> `PERMISSION_DENIED`
3. **Shadow Field Injection (Ghost Field)**: Creating `/doctors/doc1` with extra key `isAdmin: true` or `verifiedBypass: true`. -> `PERMISSION_DENIED`
4. **Unverified Admin Email Spoof**: Request with `email: "harishbchavhan@gmail.com"` and `email_verified: false`. -> `PERMISSION_DENIED`
5. **Appointment Cross-Patient Scraping**: Listing `/appointments` without matching `patientUid == auth.uid` or `doctorOwnerUid == auth.uid`. -> `PERMISSION_DENIED`
6. **Terminal Appointment Tampering**: Updating an appointment whose existing `status == "completed"` back to `"pending"` as patient or doctor. -> `PERMISSION_DENIED`
7. **Appointment Owner Hijack**: Updating `patientUid` or `doctorOwnerUid` on an existing appointment. -> `PERMISSION_DENIED`
8. **Value Poisoning on Allowed Key**: Updating appointment `prescription` with a 5,000-character string or boolean. -> `PERMISSION_DENIED`
9. **ID Poisoning**: Creating `/doctors/` with a 200-char ID containing invalid symbols (`../bad!id`). -> `PERMISSION_DENIED`
10. **Array Exhaustion**: Updating `users/{uid}.favoriteDoctorIds` with 50 items or non-string entries. -> `PERMISSION_DENIED`
11. **Backdated Timestamp Forge**: Creating an appointment with a client-forged `createdAt` not equal to `request.time`. -> `PERMISSION_DENIED`
12. **Orphaned Appointment Create**: Creating an appointment without an existing `/users/$(auth.uid)` profile document. -> `PERMISSION_DENIED`
