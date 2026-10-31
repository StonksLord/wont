# Wont design brief

Full product and design spec for Wont. See CLAUDE.md for the short version that applies to every task.

## Product

Wont is a gentle iOS habit tracker built around Pengy, a soft penguin mascot. The emotional goal is "small habits without guilt." It should feel comforting, clean, calm, and supportive — never like a gym tracker, corporate dashboard, crypto app, or generic AI-generated startup UI.

Brand personality: gentle, comforting, friendly, clean, soft, encouraging, non-judgemental, human, calm but still useful.

## Writing rules

- Natural human writing. Short, warm, practical. Simple sentences.
- No em dashes. No emojis. No AI-sounding phrases.
- No generic motivational filler or polished corporate copy.
- The app sounds like a kind friend, not a productivity coach.

Avoid copy like:
- "Unlock your full potential"
- "Crush your goals"
- "Transform your life"
- "Supercharge your productivity"
- "Embark on your journey"
- "Seamlessly track your progress"
- "Achieve greatness"

Use copy like:
- "Gentle habits. Real progress."
- "One step at a time."
- "Ready for a gentle day?"
- "Small steps count."
- "You're doing better than you think."
- "No pressure. Just try again tomorrow."
- "Pengy saved your progress."
- "Rest is part of progress."
- "Let's start small today."

## Visual style

Polished native iOS feel with soft illustrations. No purple gradients, dark cyber UI, neon colors, sparkles, overdesigned cards, harsh black text, heavy shadows, excessive blur, or generic "AI app" layouts.

Use:
- Warm off-white or cream backgrounds
- Soft blue-grey text
- Light blue UI surfaces
- Warm yellow as a small accent
- Soft rounded cards and buttons, light shadows
- Lots of breathing room, simple icons
- Gentle Pengy illustrations

Palette (canonical values live in `src/theme/colors.ts`):
- Background: #FAF8F3 or #FFFDF8
- Primary text: #4F5F7C
- Secondary text: #7C8AA5
- Soft blue: #B7C8E6
- Pale blue: #E8EEF8
- Button blue: #5F8DDB
- Button text: #FFFFFF
- Warm yellow accent: #F7C948
- Soft peach accent: #F7CFC4
- Card background: #FFFFFF
- Divider/border: #E8EAF0

Typography: rounded, friendly sans-serif (Nunito is what the app uses). Text should not be too tiny; prioritise readability and accessibility.

## General UI rules

- Rounded corners between 16 and 28 points.
- Soft card layouts, clear spacing, calm vertical layout.
- One primary action per screen. Keep screens clean and uncluttered.
- Use Pengy sparingly but meaningfully: welcome, onboarding, empty states, celebrations, streaks, encouragement. Not every screen should be cute.

## Pengy (mascot)

Round, soft, light blue-grey penguin with a white face and belly, small yellow beak and feet, tiny flipper wings, closed smiling crescent eyes. Plush-like, comforting, friendly.

Poses: waving (welcome), holding a heart (register), sitting beside a checklist (home), holding a star (streaks), sleeping or in a blanket (rest messages), gently confused (password reset or errors).

Pengy should never look aggressive, sarcastic, guilt-tripping, or hyper.

## Logo and icon

- Wordmark: lowercase "wont", rounded, soft, blue-grey. The "o" can become a progress ring or Pengy's face. Must work small.
- App icon: Pengy's face in a rounded square on soft blue with a subtle progress arc or checkmark. Avoid busy detail.

## Screens

### 1. Welcome / Splash
Layout: wont logo near top, large waving Pengy, main text, primary button, secondary text link.
Copy: Title "Gentle habits. Real progress." Body "Build routines with Pengy, one small step at a time." Button "Get Started". Link "I already have an account".

### 2. Login
Layout: back arrow, logo or small Pengy face, title, social login buttons, divider, email/password fields, forgot password link, login button, create account link.
Copy: Title "Welcome back". Subtitle "Pengy missed you." Buttons: "Continue with Apple", "Continue with Google", "Log in", "Forgot password?", "New to Wont? Create account".
Errors: "That login didn't work. Try again?" / "Please enter a valid email." / "Password is required."

### 3. Register
Layout: back arrow, Pengy holding a heart, title, subtitle, name (optional) / email / password fields, create account button, terms copy, login link.
Copy: Title "Let's get you started". Subtitle "Create your account to begin your habit journey." Button "Create account". Footer "By creating an account, you agree to Wont's Terms and Privacy Policy." Link "Already have an account? Log in".

### 4. Home dashboard
Layout: greeting, small notification icon, progress card with Pengy, habit list preview, bottom tabs.
Copy: "Good morning, Sarah" / "Ready for a gentle day?" Progress card: "Today's progress", "3 / 5 habits", "Keep it going".

### 5. Today / Habits
Layout: date at top, small motivational card with Pengy, filter chips (All, To do, Done), habit list with check circles.
Copy: Title "Today", subtitle like "May 24, Friday", card text "Small steps, big difference."
Habit rows: icon left, name, small detail (time or target), circular completion button right. Examples: "Morning stretch / 5 min", "Drink water / 8 glasses", "Read for 10 minutes", "No sugar", "Gratitude note".

### 6. Habit detail
Layout: back arrow, edit link, large habit card with Pengy, title, duration/target, about section, frequency card, reminder card, primary action. (Streak card on hold with gamification.)
Copy: "Morning stretch" / "5 minutes" / About: "A short stretch to wake up your body and mind." / Frequency "Every day" / Reminder "8:00 AM" / Button "Mark as done".

### 7. Streak / Progress (on hold)
On hold: gamification is out of the app until the design is settled. Kept here for reference only; don't build it.
Layout: back arrow, Pengy holding a star, main streak text, weekly completion row, simple stats card.
Copy: "You're on a roll" / "12 day streak" / "Keep going, you're doing great." Stats: "Longest streak: 12 days".
Lost-streak fallback: "It's okay to miss a day" / "Small steps still count. You can start again today." / Button "Start again today".

### 8. Insights
Layout: title, time range selector, completion rate card, simple bar chart, best habit card, total completed card. Keep it simple, not a corporate dashboard.
Copy: "Insights" / "This week" / "68%" / "Up from last week" / Best habit "Drink water" / Total completed "19".

### 9. Calendar
Layout: month calendar with soft blue dots or rings for completion, selected day summary card, habit list for that date.
Copy: "Calendar" / "May 24, Friday" / "3 / 5 habits completed".

### 10. Reminders
Layout: toggles in clean cards, time picker row, gentle nudge settings.
Copy: "Reminders" / "Enable reminders" / "Daily reminder time" / "Gentle nudges: Get a kind reminder if you haven't checked in." / "Motivational messages: Receive encouraging messages throughout the day." / "Evening reflection: Remind me to reflect on my day."

### 11. Settings
Layout: simple list of rounded rows, icons left, chevron right, log out at bottom.
Rows: Account, Preferences, Reminders, Data & Privacy, Help & Support, About Wont. Button: "Log out".

### 12. Profile
Layout: Pengy or user avatar, name and email, stats cards, settings icon.
Copy: name, email, today card "3 of 5 done today" / "Small steps still count.", "Active habits: 5", "Member since: May 2025". (Streak stat on hold with gamification.)

## Navigation

Bottom tab bar: Home, Today, Add, Insights, Profile. The Add button can be slightly raised and circular, but tasteful, not loud.

## Components

Buttons:
- Primary: rounded, soft blue, full-width.
- Secondary: white with a light border.
- Text links: main blue.
- Examples: "Get Started", "Create account", "Log in", "Mark as done", "Save changes", "Send reset link", "Back to log in".

Input fields: rounded rectangles, light borders, soft icons if helpful, simple placeholders, no harsh outlines.

Cards: white or very pale blue, subtle shadows, thin borders, no gradient overuse. Light and tactile.

## Empty states

Gentle and useful:
- "No habits yet / Start with one small habit. Pengy will help you keep it gentle. / Add a habit"
- "Nothing due right now / You're all caught up."
- "No insights yet / Complete a few habits and your progress will appear here."

## Failure and missed habits

Never guilt the user. Never "You failed" or "You broke your streak." Use soft recovery language:
- "It's okay to miss a day."
- "You can start again today."
- "Small steps still count."
- "Rest is part of progress."
