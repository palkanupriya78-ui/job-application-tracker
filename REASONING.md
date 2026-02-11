# Architectural Log

This document explains the reasoning and architectural decisions taken while implementing the four tasks.

---

## Task 1 – Middleware-Level Tenant Router

### Problem
The application needed to support multi-tenancy using subdomains (e.g., user1.app.local).  
At the same time, session validation had to run inside middleware without crashing the Edge runtime (bcrypt and mongoose are Node-only modules).

### Solution
- Implemented a middleware that extracts the tenant from the request host.
- Injected the tenant-id into request headers (`x-tenant-id`).
- Session validation was handled in an Edge-safe way, avoiding direct usage of Node-specific modules inside middleware.

### Why this approach?
- Prevents Edge runtime crashes.
- Enables clean tenant isolation.
- Keeps authentication logic separate from business logic.
- Improves scalability for multi-tenant architecture.

---

## Task 2 – Tag-Based Revalidation

### Problem
The Job List page was using `force-dynamic`, causing unnecessary full-page re-renders and poor performance.

### Solution
- Replaced `force-dynamic` with `"use cache"` and `cacheTag()`.
- Used `revalidateTag()` inside a Server Action when mutating job data.
- Scoped cache tags per user (e.g., `jobs:userId`) to avoid cross-user cache pollution.

### Why revalidateTag instead of revalidatePath?
- Only the Jobs cache is invalidated.
- The rest of the layout remains cached.
- Improves performance and reduces unnecessary renders.

---

## Task 3 – Suspense and Streaming

### Problem
The Stats sidebar was slow because it calculated totals directly from MongoDB and blocked the dashboard render.

### Solution
- Wrapped the entire Dashboard page inside a Suspense boundary to enable streaming.
- Allowed the main Job board to render immediately.
- Stats component streams in later.

### Why this Suspense boundary?
- Prevents entire page from waiting on slow data.
- Improves perceived performance.
- Provides better user experience.

---

## Task 4 – Audit Log Outlier Pattern

### Problem
Storing all logs inside the Job document would:
- Increase document size indefinitely.
- Risk hitting MongoDB's 16MB document limit.
- Slow down all queries on the Job collection.

### Solution
- Implemented an Outlier Pattern:
  - Full audit logs stored in a separate `jobauditlogs` collection.
  - Maintained only the latest 3 events inside `jobapplications.lastEvents`.
- Used `$push` with `$slice: -3` to enforce array size.

### Why this approach?
- Prevents document bloat.
- Keeps Job queries fast.
- Allows unlimited audit history.
- Supports scalable production architecture.

---

# Conclusion

The final architecture ensures:

- Multi-tenant safety
- Edge runtime compatibility
- Efficient cache invalidation
- Streaming UI performance
- Scalable audit logging

The system is designed with production scalability and performance in mind.
