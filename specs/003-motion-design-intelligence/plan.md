# Implementation plan
1. Pin Motion; copy only its browser bundle and license during the existing public build. Load asynchronously from same origin; keep the native animation fallback.
2. Replace only the existing dock selection visual accent with bounded Motion animation. No layout, transaction, navigation or image-processing changes.
3. Add the pinned UI/UX Pro Max upstream as a development-only Git submodule and provide an explicit local installer. Record guidance in AGENTS.md and Spec Kit feedback.
4. Document 21st.dev design references per module and prevent framework migration or redundant UI.
5. Add focused tests to the existing build; review preview build and actual browser/device evidence before merge. Roll back by discarding this branch or reverting its changes, without modifying business data.
