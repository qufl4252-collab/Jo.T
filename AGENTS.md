# Droplet Class (물방울 교실) - Project Guidelines & Version History

This file lists the project design principles, features, and precise specifications for **Version 1.0.0 (Perfect Baseline)**. If the user requests to revert or roll back to "Version 1", ensure all codes adhere strictly to this baseline.

---

## 📌 Version 1.0.0 - Current Baseline State

### 1. Account & Admin Creation System
*   **Registration (`/api/auth/signup`)**:
    *   Any name prefixed with `admin_` (e.g., `admin_홍길동`) automatically grants the **admin** (teacher) role.
    *   The system strips the `admin_` prefix internally so that the user's display nickname / login name is clean (e.g., `홍길동` is created as role `admin`).
    *   A unique `login_id` is saved separately from the `nickname` (e.g., `login_id: "홍길동"`).
*   **Login (`/api/auth/login`)**:
    *   Supports seeking the user. It prioritizes looking up `login_id`, and safely falls back to `nickname` for older/migrated legacy users to prevent breakdown.
*   **Duplicate Safeguards**:
    *   No two users can register with the same `login_id` or stripped name, preventing nickname collisions in the classroom.

### 2. CSV/TXT Bulk Member Management
*   **Export (CSV Download)**:
    *   Admins can click "전체 학생 데이터 다운로드 (.csv)" which triggers an Excel-compatible UTF-8 BOM embedded download (`\uFEFF`).
    *   Includes keys: `id`, `login_id`, `nickname`, `points`, `role`, `pin_hash`, `character_id`, `droplet_color_*`, and full JSON-mapped `equipped_*` items.
*   **Import (CSV Upload & Synchronize)**:
    *   Admins can select a `.csv` or `.txt` template, parse rows client-side safely supporting quoted values, view a live count of pending additions, and click "최종 데이터 적용하기" to bulk overwrite/sync.
    *   **The Safety Valve**: In the backend `/api/admin/bulk-upload` route, the executing admin's account is preserved from being accidentally overwritten or deleted during the bulk import to ensure continuous admin access.

### 3. In-Game Balance & Decoration Economy
*   **Random Color Changes (`/api/customize/random-color`)**:
    *   The point price is permanently reduced to **20P** (originally 100P).
    *   This fosters realistic classroom utility, encouraging active participation and higher feature use.
    *   Subtracting points creates standard negative point logs associated with the transaction.

### 4. Classroom Interactive Game Systems (Bingo, RPS, Omok)
*   **Waterdroplet Bingo (`/api/rooms`)**:
    *   Supports 5x5 Standard and 4x4 Speed Bingo modes.
    *   Features real-time state synchronization, full auto-draw / custom board options, and dedicated teacher management dashboards.
*   **Rock-Paper-Scissors (RPS) (`/api/rps`)**:
    *   Allows students to bet 50P and play against classroom AI ("조용식_봇") or enter active multiplayer slots to duel live peers for a 100P reward.
*   **Real-Time 15x15 Gomoku/Omok (`/api/omok`)**:
    *   Live 15x15 interactive wood-themed woodboard play.
    *   Adheres to a 10P entry stake, earning 100P on a 5-in-a-row (오연성) victory.
    *   **Automated Cleaners**: Expired waiting rooms (10 minutes) and inactive matches (5 minutes without play) are automatically voided/refunded.
    *   **Integrity Functions**: Contains interactive location coordinate confirmations, peer-to-peer concessions (기권승/패), and direct Admin override delete & refund abilities.
    *   **Statistics Tracking**: Saves lifelong wins, losses, draws, total play counts, and rates.

---

## 🛠️ Code Architecture Constraints

*   **Database (`src/types/database.ts` & memory db)**:
    *   The `Student` interface contains `login_id?: string;`.
    *   During server startup or local data load, missing `login_id` fields are backfilled from `nickname` to guarantee backward compatibility.
*   **Icons & Style**:
    *   Always use lucide-react icons exclusively.
    *   Fully optimized for a clean, bright pastel theme supporting interactive micro-animations.
