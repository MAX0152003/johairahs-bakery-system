# V186–V195 coordinated roadmap release
This is an incremental stabilization release, not a completed physical-device acceptance certification.
- V186: manual four-corner projective transform, rotation and zoom preview. Optional high-contrast document edge proposals are provided; pinch gestures remain future work.
- V187: local image-quality hints, optional clarity filter and original OCR cross-check. No guarantee of OCR accuracy or payment receipt.
- V188: cache coverage and storage-quota reporting, failed reader warmup retry and repeated media warmup. Cache hits do not prove decode quality.
- V189: catalog-wide cache coverage audit and retry. Existing immutable owner-locked image backup remains; unlocked approved sources now receive bounded, immutable cloud copies during eligible owner online sessions. The source URL and lock stay unchanged. Migration does not itself download images; actual coverage is measured separately.
- V190: bounded typo suggestions only when approved results are absent, numeric searches excluded; no automatic merge or price edits.
- V191: animation-frame batching for editor drag and rotation. Full startup profiling and catalog virtualization remain outstanding.
- V192: responsive editor, suggestion and health cards.
- V193: recorded low/out/untracked stock owner summary. Existing packaging conversion and restocking remain unchanged.
- V194: owner-only allowlisted catalog/stock JSON export and validation. This is not a full database backup or restore; no automatic restore is enabled.
- V195: unit and integration regression additions. Synthetic Chromium browser smoke is wired into CI; authenticated browser and physical-device acceptance remain required. Never release cash based on offline receipts.
