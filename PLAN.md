# PLAN.md — Next.js (TypeScript) Frontend Chat UI (Gemini-style)

Goal: Build a Next.js (TypeScript) frontend that visually and behaviorally replicates the screenshot: a dark, modern chat UI with a left sidebar (user + chat history) and a main chat panel (header + message thread + input). No backend required initially; use mocked data + local state.

---

## 0) Tech Stack & Setup

### Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS (for fast pixel-level styling)
- `clsx` (optional) for conditional classes
- `lucide-react` (optional) for icons (settings, share, send, etc.)
- (Optional later) Zustand or Redux for global state; start with React state.

### Install deps
- Ensure Tailwind is installed/configured (create-next-app can do this).
- Add icons + utilities:
  - `npm i lucide-react clsx`

---

## 1) UX Targets (Match Screenshot)

### Layout
- Full-screen dark background.
- Two-column layout:
  - **Left Sidebar** fixed width (~280–320px)
  - **Main Chat Panel** fills remaining space

### Sidebar Elements (top → bottom)
1. **User card** (avatar circle + name “John Doe” + plan text “Pro Plan”)
2. **New Chat button** (full-width, rounded, plus icon)
3. **Chat history sections** with headings:
   - TODAY
   - YESTERDAY
   - PREVIOUS 7 DAYS
4. **Chat items**:
   - Selected item has a subtle highlight background + left indicator or stronger contrast
   - Non-selected items are dimmer
5. Bottom area:
   - **Settings** row item
   - **Log out** row item
   - **Upgrade to Pro** button pinned at bottom (full-width)

### Main Chat Panel Elements (top → bottom)
1. **Top header bar**:
   - Left: bot avatar + title “Gemini Pro” + status “Online” (green dot)
   - Right: small icons (e.g., theme, share) aligned top-right
2. **Message thread**:
   - User message bubble aligned right (bright blue bubble)
   - Assistant message bubble aligned left (dark bubble)
   - Assistant bubble supports:
     - headings (e.g., “Basic Syntax:”)
     - code block with dark background + monospace
     - bullet lists
3. **Composer** at bottom:
   - Rounded input container
   - Placeholder: “Message Gemini…”
   - Left icons: attachment, mic, sliders/tune (3 icons)
   - Right send button (blue rounded square with arrow)

### Visual Style
- Dark UI background: near-black/blue-gray.
- Rounded corners: large (e.g., 16–24px).
- Subtle borders: 1px with low opacity.
- Shadows: soft.
- Typography: clean; headings slightly bolder.
- Spacing: generous padding; message bubbles not too wide (max ~70% of panel width).

---

## 2) App Routes & File Structure

Use App Router.

Proposed structure:

- `app/`
  - `layout.tsx` (global layout, dark background)
  - `page.tsx` (chat shell page)
- `components/`
  - `chat/ChatShell.tsx` (2-column layout wrapper)
  - `chat/Sidebar.tsx`
  - `chat/SidebarUserCard.tsx`
  - `chat/SidebarSection.tsx`
  - `chat/ChatListItem.tsx`
  - `chat/ChatHeader.tsx`
  - `chat/MessageList.tsx`
  - `chat/MessageBubble.tsx`
  - `chat/Composer.tsx`
  - `ui/IconButton.tsx` (small reusable icon button)
- `lib/`
  - `mockData.ts` (mock chats + messages)
  - `types.ts` (Chat, Message, User types)
  - `utils.ts` (formatters e.g., time, grouping)
- `styles/` (optional if needed)
- `tailwind.config.*` (ensure dark theme support)

---

## 3) Data Model (Frontend-Only)

Define types:

### Chat
- `id: string`
- `title: string`
- `group: 'TODAY' | 'YESTERDAY' | 'PREVIOUS_7_DAYS'`
- `updatedAt: string`
- `messages: Message[]`

### Message
- `id: string`
- `role: 'user' | 'assistant'`
- `content: string`
- `format?: 'text' | 'markdown'` (render markdown-ish for assistant)
- `createdAt: string`

### UI State
- `selectedChatId`
- `composerText`
- `isOnline` (true)
- `sidebarCollapsed` (optional for responsive)
- `theme` (optional)

Start with a `mockData.ts` that contains:
- 1 selected chat in TODAY: “React useEffect Hook”
- Other items: “Code Refactoring”, “Creative Writing Ideas”, “Meeting Notes Q3”, “Project Alpha Research”
- A message thread matching screenshot: user question + assistant explanation with code block + bullets.

---

## 4) Component Specs (Pixel-Matching)

### 4.1 ChatShell
- `display: flex; height: 100vh`
- Left: `<Sidebar />` fixed width
- Right: `<main>` flex-1 column with header, messages, composer
- Ensure main area has padding similar to screenshot.

### 4.2 Sidebar
Sections:
- Header user card
- New chat button
- Scrollable chat list container:
  - Keep the bottom items pinned; only the list scrolls if needed.
- Bottom pinned area: Settings, Logout, Upgrade button

Implementation details:
- Use `position: relative` and `flex flex-col h-full`.
- Chat list area: `flex-1 overflow-y-auto`.
- Bottom area: `mt-auto`.

### 4.3 ChatHeader
- Row with bot identity and status
- Right aligned icon buttons
- Add subtle divider/border at bottom

### 4.4 MessageList
- `flex-1 overflow-y-auto`
- Padding to match screenshot (ample left/right)
- Messages spaced with vertical gap
- Auto-scroll to bottom on new message (later)

### 4.5 MessageBubble
User bubble:
- Right aligned (`justify-end`)
- Background: vivid blue
- Rounded big, with padding
- Max width: `max-w-[70%]`

Assistant bubble:
- Left aligned
- Darker background with subtle border
- Supports markdown-like rendering:
  - Keep it simple initially:
    - Parse triple-backtick code blocks and render them in `<pre><code>`
    - Render basic lists and headings (optional: use `react-markdown` later)

### 4.6 Composer
- Bottom sticky-ish (but within column layout)
- Outer container with padding
- Input bar with:
  - Left icon row (3 icons)
  - Center input (textarea auto-grow up to ~5 lines)
  - Right send button
- Enter to send; Shift+Enter for newline

---

## 5) Styling Plan (Tailwind)

Create a consistent palette via Tailwind classes (no custom theme required, but OK to add CSS vars).

Core style tokens:
- App bg: `bg-slate-950` or `bg-[#0b1020]`
- Sidebar bg: slightly different shade `bg-[#0a0f1b]`
- Borders: `border-white/10`
- Text primary: `text-white`
- Text secondary: `text-white/60`
- Selected item: `bg-white/10`
- User bubble: `bg-blue-600` (or `bg-[#2f6cff]`)
- Assistant bubble: `bg-white/5 border border-white/10`
- Code block: `bg-black/30 border border-white/10 font-mono text-sm`

Use:
- `rounded-2xl` for big rounding
- `shadow-lg shadow-black/20` for subtle depth

---

## 6) Interaction Behavior (Frontend Only)

### Chat selection
- Clicking a chat item updates `selectedChatId`
- Main panel shows that chat’s messages

### New chat
- Creates a new chat with title “New Chat”
- Select it immediately
- Empty message list

### Sending a message
- Append user message to selected chat
- Append a mocked assistant response after 400–800ms (setTimeout)
- For demo: return a canned assistant markdown response like screenshot

### Sidebar bottom items
- Settings opens a placeholder modal or toast (“Coming soon”)
- Logout is a placeholder action

---

## 7) Responsive Behavior

- On desktop: show sidebar + main.
- On small screens:
  - Sidebar becomes a drawer (slide over) OR collapses to icon-only bar.
  - Add a hamburger icon in main header to open sidebar.

Implement minimal:
- `md:flex` for sidebar
- On mobile hide sidebar and show “open sidebar” icon.

---

## 8) Implementation Steps (Do In Order)

1. **Scaffold components** with static layout and hardcoded content to match screenshot.
2. Add Tailwind styling until it visually matches:
   - widths, padding, colors, rounded corners, borders
3. Add mock data + state:
   - list of chats grouped by section
   - selected chat highlighting
4. Implement message renderer:
   - basic formatting
   - code block rendering for assistant
5. Implement composer behavior:
   - textarea, icons, send button
   - Enter to send
6. Add “New Chat” behavior
7. Add mobile responsive toggle (optional but recommended)

---

## 9) Acceptance Checklist (Must Match Screenshot)

- [ ] Dark theme matches overall tone
- [ ] Sidebar has user block, “New Chat”, grouped history headings, bottom actions, “Upgrade to Pro”
- [ ] Selected chat row highlight matches
- [ ] Main header shows “Gemini Pro” + Online green dot + icons
- [ ] User bubble is right aligned and blue
- [ ] Assistant bubble is left aligned with formatted code block and bullet list
- [ ] Composer bar includes left icons + placeholder + blue send button
- [ ] Spacing/rounded corners look close to reference

---

## 10) Future Enhancements (Not Required Now)

- Real markdown rendering with `react-markdown` + `remark-gfm`
- Syntax highlighting with `shiki` or `react-syntax-highlighter`
- Persistence with LocalStorage (save chats)
- Real-time streaming UI (typing indicator, token streaming)
- Auth UI (user profile)
- API integration with Nest/LLM later

---

## 11) Mock Content (Seed Data Must Resemble Screenshot)

Create one primary chat in TODAY titled: “React useEffect Hook”
Messages:
1. user: “Can you explain how the useEffect hook works in React? Please provide a code example.”
2. assistant: explanation including:
   - intro paragraph about side effects
   - heading “Basic Syntax:”
   - code block showing `useEffect(() => { ... return () => ... }, [deps])`
   - bullet list explaining dependency array cases

This should be used to render the first view exactly like the screenshot.