# TOJI FIT AI — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Owner Isolation**: Every user document and subcollection under `/users/{userId}` can only be read, listed, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **Private Measurement Isolation**: Optional body measurements (`heightCm`, `weightKg`) live exclusively in `/users/{userId}/private/measurements` and never appear on `/users/{userId}`.
3. **Parent Master Gate**: Subcollection records (`workoutLogs`, `customWorkouts`, `dailyCheckIns`, `coachMessages`) require the parent `/users/{userId}` document to exist.
4. **Temporal & Identity Immutability**: `userId` and `createdAt` are immutable after creation; `createdAt` must equal `request.time` on create and `updatedAt` must equal `request.time` on updates.
5. **Bounded Payloads**: Every string and array field is strictly bounded in size, preventing storage exhaustion and shadow-field injection.

## 2. The Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Profile Read**: User B attempts `get` on `/users/userA`.
2. **Cross-User Private Measurement Read**: User B attempts `get` on `/users/userA/private/measurements`.
3. **Unverified Email Write**: User A with `email_verified: false` attempts to create `/users/userA`.
4. **Shadow Field Injection on Profile Create**: User A includes `"isAdmin": true` or `"role": "admin"` on `/users/userA`.
5. **Identity Spoofing on Workout Log**: User A writes `/users/userA/workoutLogs/log1` with `userId: "userB"`.
6. **Client Timestamp Forgery**: User A creates `/users/userA/workoutLogs/log1` with a backdated `createdAt`.
7. **Immutable Field Mutation**: User A updates `/users/userA` changing `createdAt` or `userId`.
8. **ID Poisoning**: User A writes to `/users/userA/workoutLogs/<200-char-invalid$id>`.
9. **Oversized String Exhaustion**: User A sends a 10,000-character `content` string to `/users/userA/coachMessages/msg1`.
10. **Unbounded Array Injection**: User A writes 25 items into `equipment` (limit 20) or 30 exercises into a `workoutLog` (limit 25).
11. **Invalid Enum / Value Poisoning**: User A updates `/users/userA/dailyCheckIns/2026-11-23` setting `fatigueLevel: 99` or `sleepHours: "eight"`.
12. **Orphaned Subcollection Write**: User A writes `/users/userA/workoutLogs/log1` when parent `/users/userA` does not exist.
