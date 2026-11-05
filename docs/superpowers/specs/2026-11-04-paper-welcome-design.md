# Paper welcome implementation

Approved in chat on 2026-11-04. Paper owns the visual reference; code is the implementation. No Paper master or draft is to be edited during this port.

## Intent and scope

Replace the existing three-slide tutorial with the two welcome masters selected by Hugh: astronaut/WELCOME/GO, followed by cat introduction/Try it!. Make the first visit inviting without changing the terminal. Preserve both original image files byte-for-byte, including lettering baked into the cat illustration.

Hugh reconfirmed: this is a replacement, not an additional welcome flow. Exactly two cards are shown; none of the old three slides follow the introduction.

## Approaches

- **Chosen:** adapt the existing vanilla TypeScript tutorial, focus management, storage, replay command and help completion. Use the masters' exported CSS values and existing theme tokens.
- Rebuild around a new component/dialog library: rejected; adds dependencies and replaces working behavior.
- Use system fonts alone: rejected; fast but the Didone appearance varies widely across platforms. Self-host a small Bodoni Moda WOFF2 with an immediate serif fallback instead.

## Visual contract

- Reference: `Master Welcome Card Side A` and `Master Welcome Card Side B` on Paper's Components page. Draft palette variants remain unapproved and out of scope.
- At normal size: 341px wide, 427px tall, 20px radius, 20px inset. First card uses the original astronaut photograph, white WELCOME heading, white GO pill, red close dot, and two small pager marks. Second uses the original cat image, My name is, existing uppercase command heading, exact Paper body copy, help preview and blue Try it! pill.
- Replace only the live Vogue heading with Bodoni Moda, bold, display optical size, locally hosted WOFF2. Keep lettering inside the images unchanged. Use font-display: swap and serif fallbacks; no runtime Google Fonts request. Heading must remain visible when the font fails.
- Match source spacing and composition, not fixed-height clipping. Adapt to 320px-wide screens, short landscape viewports and enlarged text. Use accessible 44px interaction areas around the smaller visible controls.
- Preserve the existing dark theme via existing tokens, with legible text and controls; astronaut image remains unchanged in either theme.

## Behavior

- GO advances to introduction. Try it! closes the tutorial and runs help, as the existing finish action does.
- Preserve Escape, focus containment and restoration, 30-day visit storage, dev-mode display and tutorial replay. Keep backward navigation available through the first pager control on the second card without adding a visible Back label absent from the design.
- Keep dialog labels meaningful on both cards. The cat image's alternative text includes Hugh Scott because the name is baked into the artwork. Decorative astronaut image needs no redundant announcement.
- No animated glow or additional effects absent from the reference. Honor reduced motion.

## Verification and non-goals

Run existing tests and build. Review rendered desktop, 320px mobile, short viewport, dark mode, reduced motion, blocked font, keyboard navigation, close/reopen, help completion and blocked storage. Independent agent and Codex reviews cover the scoped diff. No terminal, palette draft, unrelated comment, dependency, deployment, PR, commit or user-work cleanup changes.

## Delegation and budget

Parent owns UI decisions and final visual checks. Bounded agents handle original-asset/font acquisition and implementation, with separate review. Jev receives short generic task descriptions only; $4 is the absolute user-approved ceiling, with actual expected use far below $0.05. No Jev integration ships in the website.
