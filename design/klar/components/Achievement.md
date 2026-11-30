# Achievement

**Exploratory pattern, not an approved requirement.** A medal row for milestones, unlocked or locked with progress.

**Boundary:** server-safe. **Consumer provides:** `title`, `description`, `icon`, `unlocked`, `progress` as `[done, total]`, and `labels` for the hidden locked/unlocked state and progress label.
