# Procurement AI Platform

## Context
React web app for procurement teams. Chat-first interface where AI drives the experience—rendering forms, visuals, and workflows dynamically in the conversation. KPMG branded.

---

## Architecture

**Stack:** Next.js, React, Tailwind, Zustand, Lucide, Framer Motion

**Design:**
- KPMG Blue (#00338D) primary, Light Blue (#0091DA) accent, Purple (#470A68) highlight
- Elevated modern components (not basic shadcn—refined, corporate, beautiful)
- Smooth animations: fade-ins, slide-ups, micro-interactions in KPMG blue

**UI Paradigm:** Chat-first. Chat dynamically renders forms, visual flows, tables, document previews, and actions inline.

---

## Configuration

**Global** (`/config`): Compliance rules, reference data, policies, templates—applies to all agents.

**Per-Agent:** Each agent has its own config sub-panel:
- **Intake:** routing rules, approval stages, catalog items
- **Redliner:** aggressiveness, focus areas, clause library, risk thresholds
- **RFP:** section templates, evaluation presets, category mappings
- **Obligations:** alert thresholds, reminder schedules, default owners

---

## Features

### F1. Global Shell
Nav menu + persistent chat bar. Chat renders dynamic UI inline (forms, visuals, tables).

### F2. Dashboard `/`
Agent cards (Intake, Redliner, RFP, Obligations), intake requests table, drafts table, placeholder cards.

### F3. Global Config `/config`
Four tabs: Compliance, Data, Policies, Templates.

### F4. Intake Agent `/intake`
**End-user facing—guided, minimal, smart**

- Chat guides user; renders form fields inline as needed
- Smart routing: catalog items → straight through, others → prompts for requirements
- Collects only minimal info to proceed
- **After submit:** renders polished animated approval flow visual showing stages, current position, approvers

**Config:** routing rules, approval stages, catalog items

### F5. Contract Redliner `/contract-redliner`
- Upload → displays actual document with inline redlines (red strikes, green adds)
- Each redline has inline comment/tooltip with justification
- **Config sub-panel:** aggressiveness, focus areas (liability, IP, payment), risk tolerance

### F6. RFP Generator `/rfp-generator`
Chat-driven progressive form. Generates category-specific RFP with auto-included compliance.

**Config:** section templates, evaluation presets, category mappings

### F7. Obligations Agent `/obligations`
**Polished dedicated UI (masterful product design):**

- Primary: visual dashboard with cards/timeline, status indicators, filters, search
- **Sub-pane:** upload contracts, extract obligations, review parsed items
- **Insights panel:** actionable tips, quick actions (send reminder, mark complete)

**Config:** alert thresholds, reminder schedules, default owners

### F8. Analytics `/analytics`
Overview (volume, spend) + Obligations view (compliance rates, trends).

---

## Data Model

```
Global: compliance[], policies[], templates[], referenceData{}
Per-Agent: intakeConfig{}, redlinerConfig{}, rfpConfig{}, obligationsConfig{}
Transactional: intakeRequests[], draftContracts[], draftRFPs[], obligations[]
```

---

## Dependencies

```
F1 → all | F3 → F4,F5,F6,F7 | F2,F8 → need transactional data
```

---

## Acceptance Criteria

| Feature | Done |
|---------|------|
| F1 | Chat renders forms/visuals inline; persists across pages |
| F2 | Cards link; tables show data |
| F3 | Global + per-agent config works |
| F4 | Guided flow; smart routing; beautiful approval flow visual |
| F5 | Doc displays with inline redlines + justifications; config panel |
| F6 | Chat collects; category-specific + compliance output |
| F7 | Polished UI; upload sub-pane; insights with tips |
| F8 | Charts from real data |
| All | KPMG branded; smooth animations; elevated design |

---

## Constraints
- No backend (localStorage/JSON)
- Mock AI responses
- Intake = simpler end-user UI
- Chat-first: UI renders in conversation
